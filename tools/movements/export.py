"""Compact single-skin glTF writer using Blender's bundled meshoptimizer."""
import bpy,ctypes,struct,json,numpy as np
from pathlib import Path
from mathutils import Matrix
dll=ctypes.CDLL(str(Path(bpy.app.binary_path).parent/'blender.shared'/'bf_intern_meshopt_bridge.dll'))
dll.encodeIndexVersion(1)
dll.encodeVertexVersion(0)
def transform(trs):
    p,r,s=trs
    return Matrix.LocRotScale(p,r.to_quaternion(),s)
def save(path,objects,frames,colors,names):
    ext='EXT_meshopt_compression'
    data=bytearray()
    views=[];acc=[];channels=[];samplers=[]
    def add(rows,kind,dt='f',bounds=False,idx=False):
        arr=np.ascontiguousarray(rows,dtype=dt)
        stride=arr.nbytes//len(arr)
        a=dict(bufferView=len(views),componentType={'f':5126,'H':5123,'B':5121}[dt],count=len(arr),type=kind)
        if bounds:
            a.update(min=arr.reshape(len(arr),-1).min(0).tolist(),max=arr.reshape(len(arr),-1).max(0).tolist())
        v=dict(buffer=0,byteOffset=len(data),byteLength=arr.nbytes)
        if idx or stride%4==0 and len(arr)>32:
            out=ctypes.create_string_buffer(arr.nbytes*3+1024)
            if idx:
                src=arr.astype('uint32')
                size=dll.encodeIndexBuffer(out,len(out),ctypes.c_void_p(src.ctypes.data),len(arr))
            else:size=dll.encodeVertexBuffer(out,len(out),ctypes.c_void_p(arr.ctypes.data),len(arr),stride)
            assert size>0
            v.update(buffer=1,byteOffset=sum((b['byteLength']+3)//4*4 for b in views if b['buffer']==1),extensions={ext:dict(buffer=0,byteOffset=len(data),byteLength=size,byteStride=stride,count=len(arr),mode='TRIANGLES' if idx else 'ATTRIBUTES')})
            data.extend(out.raw[:size])
        else:data.extend(arr.tobytes())
        data.extend(bytes(-len(data)%4))
        views.append(v);acc.append(a)
        return len(acc)-1
    nodes=[dict(name='Volte',children=list(range(1,len(names)+2))),dict(name='Athlete and equipment',mesh=0,skin=0)]
    times=add(np.linspace(0,2.4,len(frames)),'SCALAR',bounds=True)
    inverse=[]
    for j,name in enumerate(names):
        trs=[f[name] for f in frames]
        inverse.append(list(sum((list(row) for row in transform(trs[0]).inverted().transposed()),[])))
        rot=[]
        for _,r,_ in trs:
            q=r.to_quaternion()
            if rot and q.dot(rot[-1])<0:q.negate()
            rot.append(q)
        node=dict(name=name)
        for attr,values in [('translation',[list(p) for p,_,_ in trs]),('rotation',[[q.x,q.y,q.z,q.w] for q in rot]),('scale',[list(s) for _,_,s in trs])]:
            node[attr]=values[0]
            if np.ptp(values,axis=0).max()<1e-6:continue
            channels.append(dict(sampler=len(samplers),target=dict(node=j+2,path=attr)))
            samplers.append(dict(input=times,output=add(values,'VEC'+str(len(values[0]))),interpolation='LINEAR'))
        nodes.append(node)
    skin=dict(joints=list(range(2,len(nodes))),inverseBindMatrices=add(inverse,'MAT4'),skeleton=0)
    mats=[];prims=[]
    groups={k:[] for k in colors}
    for name,obj in objects.items():
        mesh=obj.data
        mesh.calc_loop_triangles()
        mat=transform(frames[0][name])
        normal=mat.to_3x3().inverted().transposed()
        j=names.index(name)
        for face in mesh.loop_triangles:
            groups[list(colors)[face.material_index]].append((mesh,face,mat,normal,j))
    for key,faces in groups.items():
        if not faces:continue
        mats.append(dict(name=key,pbrMetallicRoughness=dict(baseColorFactor=[*colors[key],1],metallicFactor=.48 if key in ['chrome','steel','edge'] else 0,roughnessFactor=.56),emissiveFactor=[v*.095 for v in colors[key]] if key=='prime' else [0,0,0]))
        pos=[];norm=[];joints=[];indices=[];lut={}
        for mesh,face,mat,normal,j in faces:
            for k in face.vertices:
                if (j,k) not in lut:
                    lut[j,k]=len(pos)
                    vert=mesh.vertices[k]
                    pos.append(list(mat@vert.co))
                    norm.append(list((normal@vert.normal).normalized()))
                    joints.append([j,0,0,0])
                indices.append(lut[j,k])
        attr=dict(POSITION=add(np.round(pos,5),'VEC3',bounds=True),NORMAL=add(np.round(norm,5),'VEC3'),JOINTS_0=add(joints,'VEC4','B'),WEIGHTS_0=add([[1,0,0,0]]*len(pos),'VEC4'))
        prims.append(dict(attributes=attr,indices=add(indices,'SCALAR','H',idx=True),material=len(mats)-1))
    fallback=sum((b['byteLength']+3)//4*4 for b in views if b['buffer']==1)
    doc=dict(asset=dict(version='2.0',generator='Volte / Blender'),scene=0,scenes=[dict(nodes=[0])],nodes=nodes,skins=[skin],meshes=[dict(primitives=prims)],animations=[dict(name='rep',channels=channels,samplers=samplers)],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(data)),dict(byteLength=fallback,extensions={ext:dict(fallback=True)})],materials=mats,extensionsUsed=[ext],extensionsRequired=[ext])
    raw=json.dumps(doc,separators=(',',':')).encode()
    raw+=b' '*(-len(raw)%4)
    path.write_bytes(struct.pack('<4s4I',b'glTF',2,len(data)+len(raw)+28,len(raw),0x4E4F534A)+raw+struct.pack('<2I',len(data),0x004E4942)+data)
