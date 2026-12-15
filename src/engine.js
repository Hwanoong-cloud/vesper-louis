import * as T from 'three'
import {People} from './people.js'
import {motes} from './dust.js'
import {sun, rooms} from './plan.js'
import {buildRoom,Kit} from './mesh.js'
import {dress} from './dress.js'
import {rough,orchard,mural,enamel} from './art.js'
import common from './common.glsl?raw'
import projection from './projection.glsl?raw'
import surface from './surface.glsl?raw'
import compose from './compose.glsl?raw'
import lens from './lens.glsl?raw'
const vertex=`
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
attribute vec3 tint;
attribute float kind;
varying vec3 P,N,C;varying float K;varying vec2 UV;
void main(){
 vec3 transformed=position,objectNormal=normal;
 #include <morphtarget_vertex>
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 P=(modelMatrix*vec4(transformed,1.)).xyz;
 N=mat3(modelMatrix)*objectNormal;
 #ifdef USE_SKINNING
 C=position;
 #else
 C=tint;
 #endif
 K=kind;UV=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const screen=`varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`
const V=(...args)=>new T.Vector3(...args)
const U=v=>({value:v})
function target(w=16,h=16,depth=false,mips=false){
 const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,generateMipmaps:mips,minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter,depthBuffer:depth})
 if(depth)rt.depthTexture=new T.DepthTexture(w,h)
 return rt
}
function giData(data){
 let len=20*14*32*3
 function rgba(bytes){let a=new Uint8Array(bytes.length/3*4);for(let i=0;i<bytes.length;i++)a[Math.floor(i/3)*4+i%3]=bytes[i];return a}
 let probes=new T.Data3DTexture(rgba(data.subarray(0,len)),20,14,32),map=new T.DataTexture(rgba(data.subarray(len)),64,96*6)
 for(let t of [probes,map]){t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true}
 return {volumeGI:U(probes),surfaceGI:U(map)}
}
export class Engine{
 constructor(canvas,data,model){
  this.canvas=canvas
  const gpu=this.gpu=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false})
  if(!gpu.extensions.has('EXT_color_buffer_float'))throw Error('16-bit WebGL render targets are unavailable.')
  gpu.debug.onShaderError=(gl,p,vs,fs)=>{throw Error(gl.getShaderInfoLog(vs)+gl.getShaderInfoLog(fs)+gl.getProgramInfoLog(p))}
  this.camera=new T.PerspectiveCamera(69,1,.036,90);this.mirrorCam=this.camera.clone()
  this.sunCam=new T.OrthographicCamera(-19,19,15,-15,.1,86)
  this.sunDir=V(...sun).normalize()
  this.sunCam.position.copy(this.sunDir).multiplyScalar(43).add(V(0,4,0))
  this.sunCam.lookAt(0,4,0);this.sunCam.updateMatrixWorld()
  this.liveShadow=target(1536,1536,true);this.shadow=target(3072,3072,true);this.depthMat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:'varying float K;void main(){if(abs(K-14.)<.1)discard;gl_FragColor=vec4(1.);}',side:T.DoubleSide})
  this.deck=target(16,16,true);this.air=target();this.frame=target(16,16,true);this.mirror=target(16,16,true);this.image=target(16,16,false,true)
  this.scene=new T.Scene();this.cache=new Map()
  this.u={
   portal:U(1),peopleMap:U(this.liveShadow.depthTexture),feet:U([V(),V()]),peopleCount:U(0),
   ...giData(data),sun:U(this.sunDir),eye:U(this.camera.position),dir:U(V()),bouncePos:U(V()),bounceColor:U(V()),
   shadowTex:U(this.shadow.depthTexture),sunVP:U(new T.Matrix4().multiplyMatrices(this.sunCam.projectionMatrix,this.sunCam.matrixWorldInverse)),
   noiseTex:U(rough()),trees:U(orchard()),clock:U(0),night:U(0),cinema:U(0),seaside:U(0),decay:U(1),gi:U(1),flash:U(0),stained:U(0),
   mirrorY:U(0),mirrorPass:U(0),pool:U(new T.Vector4()),pixel:U(new T.Vector2()),sunUV:U(new T.Vector2()),glare:U(0),
   deckTex:U(this.deck.texture),deckVP:U(new T.Matrix4()),mirrorVP:U(new T.Matrix4()),invVP:U(new T.Matrix4()),frame:U(this.frame.texture),depth:U(this.frame.depthTexture),mirror:U(this.mirror.texture),
   impacts:U(Array.from({length:6},()=>V(0,0,-100))),airTex:U(this.air.texture),shafts:U(1),reflects:U(1),imageTex:U(this.image.texture),lens:U(1),sharp:U(.76),exposure:U(0),hdr:U(0)
  }
  this.people=new People(this.material(null),model,(m,i)=>this.material(m,i))
  this.dust=motes(this.u);this.flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  this.pass=shader=>new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.u,vertexShader:screen,fragmentShader:shader,depthWrite:false,depthTest:false}))
  this.volume=this.pass(common+'\n#define AIR_PASS\n'+compose);this.composite=this.pass(common+compose);this.final=this.pass(lens)
  this.cast=new T.Raycaster();this.sunCheck=new T.Raycaster()
  this.elapsed=0;this.ev=0;this.glare=0;this.lastCheck=-1
 }
 material(t,label=0){
  return new T.ShaderMaterial({uniforms:{...this.u,painting:U(t),label:U(label)},side:T.DoubleSide,vertexShader:vertex,fragmentShader:common+projection+surface})
 }
 enter(id){
  const r=this.room=rooms[id],u=this.u
  u.decay.value=+(id===0||id===1)
  u.stained.value=+(r.type==='glass')
  u.cinema.value=+['stage','film','booth'].includes(r.type)
  u.night.value=r.night?1:u.cinema.value*.98
  u.seaside.value=+(r.type==='ocean')
  u.pool.value.set(r.w,r.l,r.water,r.deep);u.mirrorY.value=r.water
  u.impacts.value.forEach(v=>v.z=-100)
  this.scene.clear()
  if(!this.cache.has(id)){
   let {geometry,blocks,labels,floaters}=buildRoom(r,dress)
   const mat=this.material(mural(r)),solid=new T.Mesh(geometry,mat)
   const items=[solid],moving=[]
   for(let a of labels){
    let k=new Kit(r);k.plane(a.x,a.y,a.z,a.w,a.h,0xffffff,8,[0,a.rot,0])
    items.push(new T.Mesh(k.finish(),this.material(enamel(a),1)))
   }
   for(let [x,z,col,ball] of floaters){
    let k=new Kit(r)
    if(ball)k.ball(0,0,0,.34,.34,.34,col,11)
    else k.ring(0,0,0,.48,.136,col,11,[Math.PI*.5,0,0])
    let obj=new T.Mesh(k.finish(),mat);items.push(obj);moving.push({obj,x,z})
   }
   let k=new Kit(r)
   k.plane(-14,5,0,50,16,0xffffff,15,[0,Math.PI/2,0])
   const outside=new T.Mesh(k.finish(),mat)
   k.box(0,-.12,-20,4,.24,8,0xbab498,1);k.box(0,-.12,20,4,.24,8,0xbab498,1)
   for(let d of [-1,1]){
    for(let s of [-1,1])k.box(s*1.72,1.8,20*d,.15,3.6,8,0x607066,1)
    k.box(0,3.4,20*d,4,.3,8,0x8a7a62,4)
    k.box(0,1.7,23.9*d,4,3.6,.15,0x151715,2)
    for(let sign of [-1,1]){
     k.box(.8*sign,1.54,23.77*d,1.58,3.08,.074,0x64776d,3)
     k.box(.8*sign,1.82,23.7*d,1.28,.81,.07,0xe9c687,9)
     k.box(.8*sign,1.82,23.65*d,.029,.84,.063,0x2c291f,2)
     k.box(.42*sign,1.06,23.64*d,.65,.066,.065,0xd2b088,6)
    }
    for(let side of [-1,1]){
     k.box(side*1.54,1.55,20*d,.22,3.1,.24,0x45352c,2)
     for(let z of [17.64,19.12,20.88,22.36])k.box(side*1.605,1.03,z*d,.048,.055,1.36,0xceb079,6)
    }
    for(let a of [17.4,19.8,22.2])k.box(0,3.21,a*d,1.54,.035,.12,0xffb173,9)
   }
   items.push(new T.Mesh(k.finish(),mat))
   this.cache.set(id,{solid,items,moving,blocks,outside})
   if(this.cache.size>3){
    const oldest=this.cache.keys().next().value,old=this.cache.get(oldest)
    for(let mesh of [...old.items,old.outside]){mesh.geometry.dispose();mesh.material.uniforms.painting.value.dispose();mesh.material.dispose()}
    this.cache.delete(oldest)
   }
  }
  this.data=this.cache.get(id)
  this.scene.add(...this.data.items)
  // Floaters must not cast baked shadows at the origin.
  for(let {obj} of this.data.moving)obj.visible=false
  this.scene.overrideMaterial=this.depthMat;this.gpu.setRenderTarget(this.shadow);this.gpu.render(this.scene,this.sunCam);this.scene.overrideMaterial=null
  this.gpu.setRenderTarget(null);this.scene.add(this.data.outside,this.dust)
  for(let {obj} of this.data.moving)obj.visible=true
  this.people.enter(r);this.scene.add(this.people.group)
  this.lastCheck=-1
  return this.data.blocks
 }
 resize(quality,a=innerWidth,b=innerHeight,ratio=Math.min(devicePixelRatio,2.5)){
  let scale=[.58,.8,.93,1,1.32][quality]
  let factor=Math.min(scale*ratio,Math.sqrt([1.2,2.5,4.2,12,18][quality]*1e6/(a*b)))
  let w=Math.floor(a*factor),h=Math.floor(b*factor)
  this.camera.aspect=a/b;this.camera.updateProjectionMatrix()
  this.gpu.setSize(w,h,false);this.frame.setSize(w,h);this.air.setSize(Math.floor(w*.42),Math.floor(h*.42));this.image.setSize(w,h)
  const s=[.36,.51,.67,.78,1][quality];this.mirror.setSize(Math.floor(w*s),Math.floor(h*s));this.deck.setSize(Math.floor(w*s*.61),Math.floor(h*s*.61))
  this.u.pixel.value.set(1/w,1/h)
  return w+' × '+h
 }
 ripple(x,z){let a=this.u.impacts.value;let v=a.shift();a.push(v.set(x,z,this.elapsed))}
 draw(dt,opts,player){
  const {camera:cam,mirrorCam:mc,scene,gpu,u}=this
  this.elapsed+=dt;u.clock.value=this.elapsed
  u.portal.value=1-.75*T.MathUtils.smoothstep(Math.abs(player.z),18.9,19.99)
  cam.position.set(player.x,player.y,player.z);cam.rotation.set(player.pitch,player.yaw,player.roll,'YXZ')
  cam.updateMatrixWorld();cam.getWorldDirection(u.dir.value)
  for(let [i,item] of this.data.moving.entries()){
   let t=this.elapsed*.58+i
   item.obj.position.set(item.x+.22*Math.cos(t),this.room.water+.061*Math.sin(t*2.),item.z+.34*Math.sin(t))
   item.obj.rotation.z=.12*Math.sin(t)
  }
  for(let name of ['lens','gi','flash','shafts','reflects','sharp'])u[name].value=+opts[name]
  const dir=u.dir.value
  let point=cam.position.clone().add(this.sunDir).project(cam)
  u.sunUV.value.set(.5+.5*point.x,.5+.5*point.y)
  if(this.elapsed-this.lastCheck>.125||this.lastCheck<0){
   this.lastCheck=this.elapsed
   this.sunCheck.set(cam.position,this.sunDir)
   this.glare=this.sunCheck.intersectObject(this.data.solid).length?0:1
   if(opts.flash){
    this.cast.set(cam.position,dir)
    let hit=this.cast.intersectObject(this.data.solid)[0]
    u.bounceColor.value.set(0,0,0)
    if(hit){
     u.bouncePos.value.copy(hit.point).addScaledVector(dir,-.43)
     u.bounceColor.value.fromBufferAttribute(hit.object.geometry.attributes.tint,hit.face.a).multiplyScalar(7/(1+.13*hit.distance**2))
    }
   }
  }
  u.glare.value=Math.abs(cam.position.z)<15.5&&dir.dot(this.sunDir)>.35?this.glare*(1-u.night.value):0
  let adjust=-.42*Math.max(0,dir.dot(this.sunDir))**4
  this.ev+=(adjust-this.ev)*(1-Math.exp(-dt*(adjust<this.ev?4:.86)))
  u.exposure.value=+opts.exposure+this.ev
  this.people.update(dt,player,opts,this)
  u.peopleCount.value=this.people.enabled?this.people.list.length:0
  for(let i=0;i<u.peopleCount.value;i++){
   const p=this.people.list[i];u.feet.value[i].set(p.x,p.y,p.z)
  }
  if(this.people.enabled){
   this.people.group.overrideMaterial=this.depthMat
   gpu.setRenderTarget(this.liveShadow);gpu.render(this.people.group,this.sunCam)
   this.people.group.overrideMaterial=null
  }
  this.dust.visible=false
  if(opts.reflects&&this.room.w){
   u.mirrorY.value=this.room.water;
   mc.copy(cam);mc.position.y=2*this.room.water-cam.position.y
   mc.rotation.set(-player.pitch,player.yaw,-player.roll,'YXZ');mc.updateMatrixWorld()
   u.mirrorVP.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse)
   u.mirrorPass.value=1;gpu.setRenderTarget(this.mirror);gpu.setClearColor(this.room.night?0x101533:0xebe0cf);gpu.render(scene,mc);u.mirrorPass.value=0
  }
  if(opts.reflects&&cam.position.y>.035){
   u.mirrorY.value=0
   mc.copy(cam);mc.position.y=-cam.position.y;mc.rotation.set(-player.pitch,player.yaw,-player.roll,'YXZ');mc.updateMatrixWorld()
   u.deckVP.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse)
   u.mirrorPass.value=1;gpu.setRenderTarget(this.deck);gpu.setClearColor(this.room.night?0x101533:0xc2ccd2);gpu.render(scene,mc);u.mirrorPass.value=0
  }
  u.invVP.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse)
  this.dust.visible=true;gpu.setRenderTarget(this.frame);gpu.setClearColor(0x000000);gpu.render(scene,cam)
  if(opts.shafts){gpu.setRenderTarget(this.air);gpu.render(this.volume,this.flat)}
  gpu.setRenderTarget(this.image);gpu.render(this.composite,this.flat)
  gpu.setRenderTarget(null);gpu.render(this.final,this.flat)
 }
}
