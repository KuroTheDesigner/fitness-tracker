import sys,time,re,json,subprocess,os
from pathlib import Path
import bpy
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
sys.dont_write_bytecode=True
from poses import *
from export import save,transform,np
start=time.monotonic()
out=root.parents[1]/'public'/'movements'
work=root/'work'
for d in (out,work):d.mkdir(exist_ok=True,parents=True)
rows=[line.split(' | ') for line in (root/'BRIEF.md').read_text('utf8').splitlines() if re.match('^[A-Z3].* \\| ',line)]
assert len(rows)==35,len(rows)
def linear(h):
    return [((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(h)]
colors={k:linear(v) for k,v in dict(skin='b9c4c1',prime='3cf08f',assist='81d8ab',cloth='20282c',seam='394547',steel='2b3533',chrome='9eaeaf',edge='536362',pad='1c2428').items()}
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def link(name,data):
    o=bpy.data.objects.new(name,data)
    sc.collection.objects.link(o)
    return o
cam=link('Camera',bpy.data.cameras.new('Lens'))
sc.camera=cam
cam.data.angle=radians(35)
sc.render.engine='CYCLES'
sc.cycles.samples=int(os.getenv('SAMPLES','4'))
sc.cycles.use_denoising=True
sc.cycles.max_bounces=2
sc.render.resolution_x=sc.render.resolution_y=640
sc.render.resolution_percentage=100
sc.render.film_transparent=True
sc.render.image_settings.file_format='WEBP'
sc.render.image_settings.color_mode='RGBA'
sc.render.image_settings.quality=87
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.view_settings.look='None'
sc.world=bpy.data.worlds.new('Studio')
sc.world.color=(.24,.27,.29)
materials=[]
for name,c in colors.items():
    m=bpy.data.materials.new(name)
    if not m.use_nodes:m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*c,1)
    node.inputs['Roughness'].default_value=.56
    if name in ('steel','chrome','edge'):node.inputs['Metallic'].default_value=.48
    if name=='prime':
        node.inputs['Emission Color'].default_value=(*c,1)
        node.inputs['Emission Strength'].default_value=.095
    materials.append(m)
lights=[]
for power,size,offset in [(235,2.45,(-2,2.6,2.3)),(310,1.85,(1.5,1.9,-2.1)),(58,2.2,(2,.3,1.8))]:
    light=bpy.data.lights.new('Softbox','AREA')
    light.energy=power;light.shape='DISK';light.size=size
    lights.append((link('Light',light),V(*offset)))
angles=[(0,0),(43,9),(127,10),(63,8),(70,9),(39,24),(37,31),(51,21),(85,4),(43,21),(48,24),(124,17),(129,17),(115,15),(148,8),(116,11),(115,6),(98,5),(66,14),(38,11),(49,9),(26,11),(26,11),(37,10),(59,10),(53,9),(113,10),(65,11),(114,8),(128,5),(127,17),(68,16),(112,5),(72,15),(30,26),(65,29)]
neutral=(O,I,V(1,1,1))
names=sorted(set.union(*(set(solve(i,0)) for i in range(1,36))))
manifest={}
metrics={}
selection=os.getenv('ONLY','')
if selection and (out/'manifest.json').exists():manifest=json.loads((out/'manifest.json').read_text())
for i,row in enumerate(rows,1):
    name=row[0]
    if i==22:
        if rows[20][0] in manifest:manifest[name]=manifest[rows[20][0]]
        continue
    if selection and str(i) not in selection.split(','):continue
    print('BUILD',i,name,flush=True)
    slug=re.sub('[^a-z0-9]+','-',name.lower()).strip('-')
    parts=anatomy(row[1],row[3],i==8)
    if i in (11,12):parts['Hand.L']=anatomy('','',True)['Hand.L']
    solve(i,0,parts)
    objects={}
    triangles=0
    for key,geo in parts.items():
        if not geo.v:continue
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(geo.v,[],geo.f)
        for mat in materials:mesh.materials.append(mat)
        for f,c in zip(mesh.polygons,geo.m):
            f.material_index=list(colors).index(c)
            f.use_smooth=True
        mesh.update()
        objects[key]=link(key,mesh)
        if key in ('Head','Spine','Pelvis') or key.split('.')[0] in ('Thigh','Shin','Foot','UpperArm','Forearm','Hand'):triangles+=sum(len(f)-2 for f in geo.f)
    frames=[dict.fromkeys(names,neutral)|solve(i,.5-.5*cos(pi*j/24)) for j in range(49)]
    def angle(f,b,c):
        return round(180-(f[b][1]@Y).angle(f[c][1]@Y)*180/pi)
    def stats(f):
        return [angle(f,k+s,l+s) for k,l in [('UpperArm','Forearm'),('Thigh','Shin')] for s in ['.R','.L']]
    metrics[name]=[stats(frames[j]) for j in (0,24)]
    stretch={k:round(max(abs(f[k][2].y-1) for f in frames),2) for k in names if k.startswith(('Thigh','Shin','UpperArm','Forearm'))}
    print('CHECK',i,triangles,metrics[name],{k:v for k,v in stretch.items() if v>.055},flush=True)
    if os.getenv('CHECK'):
        for obj in objects.values():bpy.data.meshes.remove(obj.data,do_unlink=True)
        continue
    save(out/(slug+'.glb'),objects,frames,colors,names)
    az,el=angles[i]
    direction=Matrix.Rotation(radians(az),3,'Y')@tilt(-el)@Z
    rot=frame(unit(Y-direction*direction.y),Y.cross(direction))
    points=[]
    for f in frames[::12]:
        for key,obj in objects.items():
            tr=rot.transposed().to_4x4()@transform(f[key])
            points.extend([tr@p for p in parts[key].v])
    pts=np.array(points)
    center=(pts.min(0)+pts.max(0))/2
    dist=float((np.abs(pts[:,:2]-center[:2]).max(1)/(.91*np.tan(radians(17.5)))+pts[:,2]-center[2]).max())
    target=rot@Vector(center)
    cam.location=target+direction*dist
    cam.rotation_euler=rot.to_euler()
    for light,vec in lights:
        light.location=target+rot@vec
        light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler()
    base='movements/'+slug
    manifest[name]=dict(glb=base+'.glb',start=base+'-start.webp',finish=base+'-finish.webp',camera=dict(azimuth=az,elevation=el,distance=round(dist,5)),target=[round(v,5) for v in target])
    for label,f in [('start',frames[0]),('finish',frames[24])]:
        for k,obj in objects.items():obj.matrix_world=transform(f[k])
        sc.render.filepath=str(out/(slug+'-'+label+'.webp'))
        bpy.ops.render.render(write_still=True)
    for obj in objects.values():bpy.data.meshes.remove(obj.data,do_unlink=True)
if not selection:(work/'angles.json').write_text(json.dumps(metrics,indent=2))
if not os.getenv('CHECK'):
    (out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    if len(manifest)==35:exec((root/'sheet.py').read_text())
print('ELAPSED',round(time.monotonic()-start,1),flush=True)


