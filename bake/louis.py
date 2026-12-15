"""Blender 4.5 batch build. Uses only data from MPFB and MakeHuman's CC0 pack."""
import json, re, zipfile
from pathlib import Path
from collections import defaultdict
import numpy as np
root=Path(__file__).resolve().parent.parent
cache=root/'.bake/louis'
pack=zipfile.ZipFile(cache/'pack.zip')
def read(name):return pack.read(name).decode('utf8',errors='replace')
def obj(data):
    groups=defaultdict(list)
    xyz=[];uv=[];g='default'
    for l in data.splitlines():
        p=l.split()
        if not p:continue
        if p[0]=='g':g=p[1]
        if p[0]=='v':xyz.append([float(a) for a in p[1:4]])
        if p[0]=='vt':uv.append([float(a) for a in p[1:3]])
        if p[0]=='f':groups[g].append([tuple(int(i)-1 for i in a.split('/')[:2]) for a in p[1:]])
    return np.array(xyz),np.array(uv),groups
v,uv,g=obj((cache/'base.obj').read_text())
def indices(faces):return sorted(set(i for f in faces for i,j in f))
def delta(name):
    if not (cache/(name+".target")).stat().st_size:return np.zeros_like(v)
    a=np.loadtxt(cache/(name+'.target'))
    d=np.zeros_like(v)
    d[a[:,0].astype(int)]=a[:,1:]
    return d
for age,fac in [('young',.62),('old',.38)]:
    v+=fac*delta('caucasian-male-'+age)
    for strength,w in [('average',.62),('max',.38)]:
        v+=fac*w*delta(f'universal-male-{age}-{strength}muscle-averageweight')
v+=.13*delta('mouth-corner-puller')
blend={'Blink':delta('eye-left-closure')+delta('eye-right-closure'),'Speech':delta('mouth-open'),'Smile':delta('mouth-corner-puller'),'Brow':delta('eyebrows-left-up')+delta('eyebrows-right-up')}
data=json.loads((cache/'rig.mixamo.json').read_text())['bones']
def coord(o):return v[o['vertex_indices'] if o['strategy']=='MEAN' else indices(g[o['cube_name']])].mean(0)
bones={k.split(':')[1]:(coord(b['head']),coord(b['tail']),b.get('parent','').split(':')[-1]) for k,b in data.items()}
weights=[{} for _ in v]
for bone,values in json.loads((cache/'weights.mixamo.json').read_text())['weights'].items():
    for i,w in values: weights[i][bone.split(':')[1]]=w
omit=set()
def fit(path,texture,head=False):
    name=path.split('/')[-1]
    path+='/'+name
    coords,t,groups=obj(read(path+'.obj'))
    lines,_,exclude=read(path+'.mhclo').partition('delete_verts')
    for a,b in re.findall(r'(\d+)(?:\s*-\s*(\d+))?',exclude):
        omit.update(range(int(a),int(b or a)+1))
    scale=np.ones(3);cl=[];ws=[];brow=[]
    for l in lines.splitlines():
        p=l.split()
        if not p:continue
        if p[0].endswith('_scale'):
            ix='xyz'.index(p[0][0])
            scale[ix]=abs(v[int(p[1]),ix]-v[int(p[2]),ix])/float(p[3])
        if not p[0].isdigit():continue
        if len(p)==1:
            ix=[int(p[0])];w=[1];offset=np.zeros(3)
        else:
            ix=list(map(int,p[:3]));w=list(map(float,p[3:6]));offset=np.array(p[6:9],float)*scale
        cl.append(w@v[ix]+offset)
        brow.append(w@blend['Brow'][ix])
        ww=defaultdict(float)
        for i,c in zip(ix,w):
            for key,n in weights[i].items():ww[key]+=n*c
        ws.append({'Head':1} if head else ww)
    assert len(cl)==len(coords),(name,len(cl),len(coords))
    tex=next(a for a in pack.namelist() if a.endswith('/'+texture+'.png'))
    return name,np.array(cl),t,sum(groups.values(),[]),ws,tex,({'Brow':np.array(brow)} if 'eyebrow' in name else {})
suit=fit('clothes/male_worksuit01','male_worksuit01_diffuse')
shoes=fit('clothes/shoes02','shoes02_diffuse')
eyes=fit('eyes/high-poly','brown_eye',True)
brows=fit('eyebrows/eyebrow001','eyebrow001',True)
hair=fit('hair/short01','short01_diffuse',True)
skin=('Louis',v,uv,[f for f in g['body'] if not all(i in omit for i,_ in f)],weights,'skins/middleage_caucasian_male/middleage_lightskinned_male_diffuse.png',blend)
pieces=[skin,suit,shoes,eyes,brows,hair]
floor=shoes[1][:,1].min()
scale=1.795/(v[indices(g['body']),1].max()-floor)
def world(p):return (p-[0,floor,0])*scale
if __name__=='__main__':
    for k,(a,b,p) in bones.items():
        if 'Right' not in k and 'Hand' not in k[4:]:print(k,world(a).round(4),world(b).round(4))
    for name,vs,t,faces,ws,tx,m in pieces:
        pts=world(vs[indices(faces)])
        print(name,len(pts),pts.min(0).round(4),pts.max(0).round(4),sum(not ws[i] for i in indices(faces)))
    for name,d in blend.items():print(name,d.min(0),d.max(0))



def export():
    import bpy

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.fps=60
    rig=bpy.data.armatures.new('Louis Mixamo')
    actor=bpy.data.objects.new('LouisRig',rig)
    scene.collection.objects.link(actor)
    bpy.context.view_layer.objects.active=actor
    bpy.ops.object.mode_set(mode='EDIT')
    def axes(p):return (p[0],-p[2],p[1])
    for k,(a,b,parent) in bones.items():
        joint=rig.edit_bones.new(k)
        joint.head=axes(world(a));joint.tail=axes(world(b))
        joint.roll=data['mixamorig:'+k]['roll']
    for k,(_,_,p) in bones.items():
        if p:rig.edit_bones[k].parent=rig.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    for name,pos,tex,faces,ws,texture,morphs in pieces:
        ids=indices(faces)
        table={i:j for j,i in enumerate(ids)}
        mesh=bpy.data.meshes.new(name)
        pts=world(pos[ids])
        mesh.from_pydata([axes(p) for p in pts],[],[[table[i] for i,_ in f] for f in faces])
        mesh.update()
        layer=mesh.uv_layers.new(name='UVMap')
        layer.data.foreach_set('uv',np.array([tex[t] for f in faces for _,t in f],dtype='f').flatten())
        for p in mesh.polygons:p.use_smooth=True
        garment=bpy.data.objects.new(name,mesh)
        scene.collection.objects.link(garment)
        garment.parent=actor
        mod=garment.modifiers.new('Driver','ARMATURE');mod.object=actor
        groups={k:garment.vertex_groups.new(name=k) for k in bones}
        for i,j in table.items():
            top=sorted([(w,k) for k,w in ws[i].items() if w>.001],reverse=True)[:4]
            for w,k in top:groups[k].add([j],w/sum(t for t,_ in top),'REPLACE')
        if morphs:
            garment.shape_key_add(name='Basis')
            for key,shift in morphs.items():
                morph=garment.shape_key_add(name=key,from_mix=False)
                morph.data.foreach_set('co',np.array([axes(p) for p in pts+scale*shift[ids]],dtype='f').flatten())
        tmp=cache/(name+'.png')
        tmp.write_bytes(pack.read(texture))
        img=bpy.data.images.load(str(tmp))
        transparent=name in ('eyebrow001','short01')
        limit={'Louis':2048,'male_worksuit01':2048,'shoes02':512,'high-poly':512,'short01':512,'eyebrow001':512}.get(name,512)
        ratio=min(1.,limit/max(img.size))
        if ratio<1:img.scale(*(round(a*ratio) for a in img.size))
        img.file_format='PNG' if transparent else 'JPEG'
        img.filepath_raw=str(tmp.with_suffix('.png' if transparent else '.jpg'))
        img.save()
        img.pack()
        mat=bpy.data.materials.new(name)
        mat.use_nodes=True
        nt=mat.node_tree
        texNode=nt.nodes.new('ShaderNodeTexImage');texNode.image=img
        bsdf=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
        nt.links.new(texNode.outputs['Color'],bsdf.inputs['Base Color'])
        if transparent:nt.links.new(texNode.outputs['Alpha'],bsdf.inputs['Alpha'])
        if name=='male_worksuit01':
            normalPath=cache/'workwear.png'
            normalPath.write_bytes(pack.read('clothes/male_worksuit01/male_worksuit01_normal.png'))
            normalTex=nt.nodes.new('ShaderNodeTexImage')
            normalTex.image=nm=bpy.data.images.load(str(normalPath))
            nm.colorspace_settings.name='Non-Color'
            nm.scale(1024,1024)
            nm.file_format='JPEG'
            nm.filepath_raw=str(cache/'workwear.jpg')
            nm.save();nm.pack()
            adjust=nt.nodes.new('ShaderNodeNormalMap')
            nt.links.new(normalTex.outputs['Color'],adjust.inputs['Color'])
            nt.links.new(adjust.outputs['Normal'],bsdf.inputs['Normal'])
        mesh.materials.append(mat)
    bpy.ops.wm.save_as_mainfile(filepath=str(cache/'Louis.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(root/'public/Louis.glb'),export_format='GLB',export_animations=False,export_morph_normal=False,export_def_bones=False,export_yup=True)
if __name__=='__main__':
    import sys
    if 'bpy' in sys.modules:export()
