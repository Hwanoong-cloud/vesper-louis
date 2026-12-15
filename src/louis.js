import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {enamel} from './art.js'
import {Kit} from './mesh.js'

export async function loadLouis(url='./Louis.glb'){
 const embedded=document.getElementById('caretaker')
 const buffer=embedded?Uint8Array.from(atob(embedded.textContent),c=>c.charCodeAt(0)).buffer:
  await (await fetch(url)).arrayBuffer()
 return (await new GLTFLoader().parseAsync(buffer,'')).scene
}
const v=(...a)=>new T.Vector3(...a), q=()=>new T.Quaternion()
const turn=(x=0,y=0,z=0)=>q().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const {sin,cos,PI}=Math
function outfit(head,mat){
 // Dimensions in bind space. The face and accessories share the same head bone.
 const k=new Kit({id:0}),ink=0x152026,brass=0xc58b49
 for(let s of [-1,1]){
  k.add(new T.TorusGeometry(.026,.0021,8,44),[.034*s,1.678,.161],[1,.84,1],ink,23,[0,s*.21,0])
  k.path([[s*.059,1.681,.156],[s*.073,1.681,.146],[s*.085,1.683,.072],[s*.087,1.666,.052]],.00185,ink,23)
  k.box(s*.061,1.681,.156,.006,.003,.003,brass,23)
 }
 k.path([[-.009,1.681,.166],[0,1.685,.17],[.009,1.681,.166]],.0016,ink,23)
 const rings=[[1.687,.09,.114],[1.691,.097,.119],[1.7,.099,.12],[1.73,.1,.122],[1.736,.099,.12],[1.739,.095,.117],[1.741,.092,.114],[1.746,.097,.117],[1.771,.09,.108],[1.79,.076,.092],[1.812,.056,.067],[1.826,.026,.032],[1.83,.001,.001]]
 const pos=[],idx=[],uv=[],n=192
 for(let [j,[y,w,d]] of rings.entries())for(let i=0;i<n;i++){
  const a=2*PI*i/n,c=cos(a),r=1+.008*cos(64*a)
  pos.push(w*sin(a)*r,y+.034*c*(1-j/14),.052+d*c*r-.026*(j/13)**4)
  uv.push(i/n,j/13)
  if(j){let u=j*n+i,b=j*n+(i+1)%n;idx.push(u-n,b-n,u,u,b-n,b)}
 }
 const cap=new T.BufferGeometry()
 cap.setAttribute('position',new T.Float32BufferAttribute(pos,3));cap.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 cap.setIndex(idx);cap.computeVertexNormals()
 k.add(cap,[0,0,0],[1,1,1],0x203f49,21)
 k.box(0,1.743,.174,.034,.023,.003,0xb0733e,21)
 k.ring(0,1.743,.176,.007,.001,ink,21)
 k.line([-.011,1.743,.176],[.011,1.743,.176],.001,ink,21)
 const mesh=new T.Mesh(k.finish(),mat)
 mesh.applyMatrix4(head.matrixWorld.clone().invert());head.add(mesh)
}
export function louis(root,mat,makeMaterial){
 root.updateMatrixWorld(true)
 const bones={},face=[],gaze=new T.Vector2()
 const parts={'Louis':[22,2],male_worksuit01:[21,3],shoes02:[21,4],'high-poly':[24,5],eyebrow001:[24,6],short01:[24,6]}
 root.traverse(o=>{
  if(o.isBone){
   bones[o.name]={o,bind:o.getWorldQuaternion(q()),p:o.getWorldPosition(v()),world:q()}
  }
  if(!o.isSkinnedMesh)return
  o.frustumCulled=false
  const [kind,label]=parts[o.material.name],map=o.material.map
  map.anisotropy=4
  const clothNormal=o.material.normalMap
  o.material=makeMaterial(map,label)
  if(label===5)o.material.uniforms.gaze={value:gaze}
  if(label===3){
   o.material.defines={WORKWEAR:1}
   o.material.uniforms.clothNormal={value:clothNormal}
   o.material.uniforms.nameTape={value:typeof document==='undefined'?null:enamel({w:4,h:1,text:'L O U I S',bg:'#163236',fg:'#f3ddae'})}
  }
  const geo=o.geometry
  geo.setAttribute('kind',new T.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(kind),1))
  if(o.morphTargetInfluences)face.push(o)
 })
 outfit(bones.Head.o,mat)
 // The watch rides on the forearm, just above the wrist.
 const wrist=new Kit({id:0})
 const center=v(.466,1.151,.174),axis=v(.129,-.122,.182).normalize()
 wrist.add(new T.TorusGeometry(.033,.005,10,40),center.toArray(),[1,1,1],0x372920,21,q().setFromUnitVectors(v(0,0,1),axis))
 const normal=v(1,0,0).projectOnPlane(axis).normalize(),bezel=center.addScaledVector(normal,.037)
 const orient=q().setFromUnitVectors(v(0,1,0),normal)
 for(const [offset,radius,height,color] of [[0,.021,.008,0xb99563],[.004,.018,.002,0x132125]]){
  wrist.add(new T.CylinderGeometry(radius,radius,height,32),bezel.clone().addScaledVector(normal,offset).toArray(),[1,1,1],color,23,orient)
 }
 const hands=bezel.addScaledVector(normal,.0055)
 for(const angle of [.86,-1.09])wrist.line(hands.toArray(),hands.clone().addScaledVector(axis,.013*cos(angle)).addScaledVector(v().crossVectors(axis,normal),.013*sin(angle)).toArray(),.001,0xe2cea6,21)
 const watch=new T.Mesh(wrist.finish(),mat)
 watch.applyMatrix4(bones.LeftForeArm.o.matrixWorld.clone().invert());bones.LeftForeArm.o.add(watch)
 // Solve in model space so rotations are independent of the importer's bone roll.
 const pose=(name,rotation)=>{
  const b=bones[name],parent=bones[b.o.parent.name]
  b.world.copy(rotation).multiply(b.bind)
  b.o.quaternion.copy(b.world)
  if(parent)b.o.quaternion.premultiply(parent.world.clone().invert())
 }
 const limbs=['Right','Left'].map((side,i)=>{
  const p=k=>bones[side+k].p.clone()
  const direction=(a,b)=>p(b).sub(p(a)).normalize()
  return {s:2*i-1,side,hip:p('UpLeg'),ankle:p('Foot'),a:p('Leg').distanceTo(p('UpLeg')),b:p('Leg').distanceTo(p('Foot')),
   thigh:direction('UpLeg','Leg'),shin:direction('Leg','Foot'),arm:direction('Arm','ForeArm'),lower:direction('ForeArm','Hand'),
   hand:direction('Hand','HandMiddle1'),across:direction('HandPinky1','HandIndex1')}
 })
 const aim=(from,to)=>q().setFromUnitVectors(from,to.normalize())
 function orientHand(l,dir,across){
  dir.normalize()
  const rot=aim(l.hand,dir)
  const from=l.across.clone().applyQuaternion(rot).projectOnPlane(dir).normalize()
  const to=across.projectOnPlane(dir).normalize()
  return rot.premultiply(q().setFromAxisAngle(dir,Math.atan2(dir.dot(v().crossVectors(from,to)),from.dot(to))))
 }
 function update(p,t){
  root.position.set(p.x,p.y,p.z);root.rotation.y=p.heading
  const w=T.MathUtils.smoothstep(p.speed,0,.87),phase=p.travel/1.22,g=T.MathUtils.smoothstep(p.greet,0,1)
  const stride=sin(phase*PI*2),breath=sin(t*2.52),voice=p.talk?1:0
  const shift=v(.023*stride*w,-.009-w*(.048+.012*cos(phase*4*PI)),0)
  bones.Hips.o.position.copy(bones.Hips.p).add(shift)
  pose('Hips',q())
  const sway=.11*w*cos(2*PI*phase)+p.look*.21
  pose('Spine',turn(.014*w,sway*.26))
  pose('Spine1',turn(.014*w-.006*breath,sway*.61))
  const chest=turn(.028*w-.01*breath,sway,.006*sin(1.8*t)-.02*w*stride)
  pose('Spine2',chest)
  pose('Neck',turn(.41*p.tilt,sway*.6+.4*p.look))
  pose('Head',turn(p.tilt+.019*sin(t*2)+voice*.027*sin(t*9),p.look+.018*sin(t*.79),.015*sin(t*1.7)-.045*g))
  for(let l of limbs){
   const {side,s,a,b}=l
   const cycle=(phase+(s>0?.5:0))%1,swing=Math.max(0,cycle*2-1),lift=sin(PI*swing)
   const foot=l.ankle.clone()
   foot.x=s*(.128-.03*w)
   foot.z+=w*(cycle<.5?.305-cycle*1.22:-.305*cos(PI*swing))+.044*s*(1-w)
   foot.y+=.116*lift*w
   const line=foot.sub(l.hip).sub(shift),d=Math.min(a+b-.00001,line.length())
   const dir=line.normalize(),forward=v(0,0,1).projectOnPlane(dir).normalize()
   const u=(d*d+a*a-b*b)/(2*d)
   const upper=dir.clone().multiplyScalar(u).addScaledVector(forward,Math.sqrt(Math.max(0,a*a-u*u)))
   const lower=dir.clone().multiplyScalar(d).sub(upper)
   pose(side+'UpLeg',aim(l.thigh,upper));pose(side+'Leg',aim(l.shin,lower))
   pose(side+'Foot',turn(.2*lift*w,s*.04,0))
   const greet=s===-1?g:0,osc=cos(2*PI*cycle)*w
   pose(side+'Shoulder',chest)
   const swingArm=v(s*(.19+.018*breath),-1,-.15-.37*osc).normalize().lerp(v(s*.78,-.54,.34),greet).applyQuaternion(chest)
   const reach=v(s*.16,-1,.14-.39*osc).normalize()
   // Interpolate on a rotation arc. A chord between opposing directions
   // makes the wrist snap as the palm passes through the horizontal.
   const raiseArm=aim(reach,v(s*.12,.81,.57))
   reach.applyQuaternion(q().slerp(raiseArm,greet)).applyQuaternion(chest)
   const wave=sin(t*9+.8)*greet
   pose(side+'Arm',aim(l.arm,swingArm));pose(side+'ForeArm',aim(l.lower,reach))
   const palm=orientHand(l,v(s*-.075,-1,.23-.39*osc),v(0,0,1))
   if(greet>0){
    const wavePose=orientHand(l,v(s*(.13+wave*.45),1,.36),v(-s,.1,0))
    // Use the same signed arc for the entire raise and release.
    const middle=orientHand(l,v(s*.1,0,1),v(-s,.78,0))
    if(greet<.5)palm.slerp(middle,greet*2)
    else palm.copy(middle).slerp(wavePose,2*greet-1)
   }
   palm.premultiply(chest)
   pose(side+'Hand',palm)
   for(const [i,f] of ['Index','Middle','Ring','Pinky'].entries()){
    for(let j=1;j<=3;j++){
     const curl=(.26+i*.032)*(1-greet)*j
     pose(side+'Hand'+f+j,palm.clone().premultiply(turn(0,0,-s*curl+s*greet*(i-1.5)*.088)))
    }
   }
  }
  gaze.set(.0012*p.look+.00029*sin(4.7*t),-.0011*p.tilt+.00016*sin(2*t))
  const expression={Blink:Math.pow(Math.max(0,cos(1.63*t+2)),255),Speech:voice*(.06+.26*Math.abs(sin(t*11))*(.7+.3*sin(4.8*t))),Brow:.08+.54*g+.1*voice*sin(4*t),Smile:.12+g*.46}
  for(const mesh of face)for(const [k,i] of Object.entries(mesh.morphTargetDictionary))mesh.morphTargetInfluences[i]=expression[k]
 }
 return {root,c:{scale:1},update,bones,face}
}
