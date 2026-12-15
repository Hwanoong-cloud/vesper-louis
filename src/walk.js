import {rooms,views,stepHeight,ladder} from './plan.js'
export const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
export class Walk{
 constructor(engine,step,travel){this.engine=engine;this.step=step;this.travel=travel;this.keys=new Set();this.joy=[0,0];this.speed=0;this.stride=0}
 enter(id,x,z,yaw,pitch){
  this.room=rooms[id];this.blocks=this.engine.enter(id)
  Object.assign(this,{x,z,yaw,pitch,roll:0,stride:0,speed:0,climbing:null})
  this.y=this.height(x,z)+1.62;this.travel(id)
 }
 start(index){this.enter(...views[index].slice(1))}
 height(x,z){return stepHeight(this.room,x,z)}
 near(){
  let r=this.room
  if(!r.w)return 0
  for(let sign of [-1,1]){
   let [x,z]=ladder(r,sign)
   if(Math.hypot(this.x-x,this.z-z)<1.62)return sign
  }
  return 0
 }
 climb(){
  let s=this.near()
  if(!s||this.climbing)return false
  let [x,z]=ladder(this.room,s),inPool=Math.abs(this.x)<this.room.w
  this.climbing={x:this.x,z:this.z,y:this.y,tx:x+s*(inPool?.89:-.86),tz:z,ty:1.62-(inPool?0:this.room.deep),t:0}
  return true
 }
 can(x,z){
  if(this.engine.people?.blocked(x,z,this.height(x,z)))return false
  if(Math.abs(x)>9.01||Math.abs(z)>15.43&&Math.abs(x)>1.21)return false
  if(this.room.id===0&&z>15.51||this.room.id===rooms.length-1&&z< -15.51)return false
  for(let [u,v,w,d] of this.blocks)if(Math.abs(x-u)<w&&Math.abs(z-v)<d)return false
  if(Math.abs(this.height(x,z)-this.height(this.x,this.z))>.235)return false
  if(z>this.room.l-3.19&&z<this.room.l+.97&&this.room.w&&Math.abs(Math.abs(x+2)-1.58)<.165)return false
  return true
 }
 turn(dx,dy){this.yaw-=dx;this.pitch=limit(this.pitch-dy,-1.45,1.43)}
 update(dt,motion){
  const held=k=>+this.keys.has(k)
  this.turn((held('ArrowRight')-held('ArrowLeft'))*dt*1.77,(held('ArrowDown')-held('ArrowUp'))*dt*1.27)
  let c=this.climbing
  if(c){
   c.t=Math.min(1,c.t+dt*.92);let t=c.t**2*(3-2*c.t)
   this.x=c.x+(c.tx-c.x)*t;this.z=c.z+(c.tz-c.z)*t
   this.y=c.y+(c.ty-c.y)*t+Math.sin(t*Math.PI)*.38
   if(c.t===1){this.climbing=null;this.step(this.height(this.x,this.z)<0)}
   return
  }
  let a=held('KeyD')-held('KeyA')+this.joy[0],b=held('KeyW')-held('KeyS')-this.joy[1]
  let crouch=held('KeyC'),run=held('ShiftLeft')||held('ShiftRight')
  let dx=Math.cos(this.yaw)*a-Math.sin(this.yaw)*b,dz=-Math.cos(this.yaw)*b-Math.sin(this.yaw)*a
  let stride=(crouch?1.12:run?4.56:2.51)*dt/Math.max(1,Math.hypot(dx,dz))
  let x0=this.x,z0=this.z
  const steps=Math.max(1,Math.ceil(stride/.088))
  for(let i=0;i<steps;i++){
   if(this.can(this.x+dx*stride/steps,this.z))this.x+=dx*stride/steps
   if(this.can(this.x,this.z+dz*stride/steps))this.z+=dz*stride/steps
  }
  if(Math.abs(this.z)>20){
   let sign=Math.sign(this.z)
   this.enter(this.room.id-sign,this.x,this.z-sign*40,this.yaw,this.pitch);return
  }
  const distance=Math.hypot(this.x-x0,this.z-z0),h=this.height(this.x,this.z)
  this.speed+=(distance/Math.max(dt,.001)-this.speed)*(1-Math.exp(-10*dt))
  let s=this.stride;this.stride+=distance/(run?1.12:.82)
  if(Math.floor(s)!==Math.floor(this.stride)){
   let wet=h<this.room.water||this.room.type==='shower'
   this.step(wet)
   if(wet)this.engine.ripple(this.x,this.z)
  }
  let phase=this.stride*Math.PI,strength=motion*Math.min(this.speed/2,1.4)
  this.roll=Math.sin(phase)*strength*.015
  let target=h+(crouch?.84:1.62)+strength*.051*Math.sin(2*phase)
  if(h<this.room.water)target=Math.max(target,this.room.water+.23)
  this.y+=(target-this.y)*(1-Math.exp(-dt*15))
 }
}
