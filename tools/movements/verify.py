"""Re-import every delivered GLB. Check evaluated mesh against source geometry."""
from pathlib import Path
import sys,json,struct,re,bpy,numpy as np
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
sys.dont_write_bytecode=True
from poses import *
from export import transform
out=root.parents[1]/'public'/'movements'
manifest=json.loads((out/'manifest.json').read_text())
names=None
rows=[l.split(' | ') for l in (root/'BRIEF.md').read_text('utf8').splitlines() if re.match('^[A-Z3].* \\| ',l)]
assert list(manifest)==[r[0] for r in rows] and len(rows)==35
assert manifest[rows[20][0]]==manifest[rows[21][0]]
for i,row in enumerate(rows,1):
    if i==22:continue
    item=manifest[row[0]]
    path=out.parent/item['glb']
    assert path.stem==re.sub('[^a-z0-9]+','-',row[0].lower()).strip('-')
    raw=path.read_bytes()
    assert len(raw)<300000
    doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
    joints=[doc['nodes'][n]['name'] for n in doc['skins'][0]['joints']]
    if names is None:names=joints
    assert joints==names
    assert doc['extensionsRequired']==['EXT_meshopt_compression']
    clip,=doc['animations']
    assert clip['name']=='rep'
    assert all(abs(doc['accessors'][s['input']]['max'][0]-2.4)<1e-5 for s in clip['samplers'])
    assert {'prime','skin','cloth'}<={m['name'] for m in doc['materials']}
    for k in ('start','finish'):
        webp=out.parent/item[k]
        assert webp.stat().st_size<70000 and webp.read_bytes()[8:12]==b'WEBP'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.fps=20
    assert bpy.ops.import_scene.gltf(filepath=str(path))=={'FINISHED'}
    obj=bpy.data.objects['Athlete and equipment']
    assert obj.find_armature() and bpy.data.actions['rep']
    parts=anatomy(row[1],row[3],i==8)
    if i in (11,12):parts['Hand.L']=anatomy('','',True)['Hand.L']
    solve(i,0,parts)
    errors=[]
    for j in (0,12,24,36,48):
        sc.frame_set(j)
        ev=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        vertices=np.empty(len(ev.data.vertices)*3,dtype=np.float32)
        ev.data.vertices.foreach_get('co',vertices)
        pos=vertices.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
        f=solve(i,.5-.5*cos(pi*j/24))
        expected=np.array([transform(f[k])@v for k,g in parts.items() for v in g.v])
        assert np.isfinite(pos).all()
        err=max(abs(pos.min(0)-expected.min(0)).max(),abs(pos.max(0)-expected.max(0)).max())
        errors.append(round(float(err),5))
        if j==0:first=pos
        if j==24:assert np.max(abs(pos-first))>.04
        if j==48:assert np.max(abs(pos-first))<.001
    print('VALIDATE',i,row[0],errors,flush=True)
    assert max(errors)<.003
print('PASS 34 GLBs / 35 names')
