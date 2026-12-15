import * as T from 'three'
import {stepHeight} from './plan.js'
import {louis} from './louis.js'
import {actor,animate} from './characters.js'

const names=['루이 · 시설 관리인','미나 · 사진가','레옹 · 안내원']
const routes=[
 [[0,.61,12.12,4.62,12.12,-1.36],[1,1.52,4.9,1.52,-7.3,Math.PI]],
 [[0,-2.4,5.6,-2.4,-10,1.2]],
 [[0,.82,5.4,.82,-9,-.7]],
 [[0,1.2,12.35,5.87,12.35,-1.1]],
 [[1,3,9.4,-3.6,9.4,-1.05]],
 [[1,5.72,7.3,5.72,-7.5,-1.16]],
 [[1,-2.64,-10.29,3.16,-10.29,1.42]],
 [[2,3.25,-9.3,-3.25,-9.3,-.35]],
 [[2,-.43,6,5.4,6,-1.36]],
 [[2,-7.21,3.5,-7.21,-6.8,.86]],
 [[2,-1,1.87,-1,-6,.31]],
 [[0,6.62,5.2,6.62,-5.25,-1.39]],
 [[1,-6,4.63,-6,-9.4,1.3]],
 [[0,3,13.1,-3.36,13.1,-1.3]],
 [[1,1.55,12.19,5.5,12.19,-1.44]],
 [[2,2.3,1.73,2.3,-10,-.5]],
 [[2,-1.8,2.7,-1.8,-10.4,.1]]
]
const lines=[
 ['잠깐만요. 난간 옆 계단으로 내려가세요. 아직 물이 남아 있어요.','건너편 사다리를 타고 올라가면 펌프실로 갈 수 있어요.'],
 ['카메라에 물이 튀어서요. 잠깐 여기서 빛이 바뀌는 걸 보고 있었어요.','창문 쪽으로 몸을 낮춰 보세요. 물속에 아치가 하나 더 생겨요.'],
 ['오늘 마지막 상영은 이미 시작했어요. 조용히 들어오세요.','수상 극장에선 스크린 아래로도 영화가 흘러요.']
]
const advice=[
 null,'펌프 소리 너머로 물소리가 들리죠? 저쪽 샤워실에서 나는 소리예요.',
 '마지막으로 나간 사람이 물을 안 잠갔나 봐요.','튜브를 전부 건져 놨는데, 돌아오니 다시 떠 있더군요.',
 '저 미끄럼틀 있죠? 옛날 사진에도 같은 자리에 있더라고요.','여기선 천장을 보고 걸어요. 유리 사이로 빛이 새거든요.',
 '스테인드글라스는 물에 비칠 때 색이 더 짙어져요.','가운데 통로로 가시면 스크린이 잘 보여요.',
 '분수 옆에서 잠깐 쉬었다 가세요.','앞줄 대신 물가에 서 보세요. 화면이 두 개가 됩니다.',
 '필름 끝에 작은 흠집이 있어요. 그게 보이면 곧 처음으로 돌아갑니다.',
 '가장 높은 다이빙대는 오래전에 폐쇄했어요.','잎사귀 사이로 볕이 드는 순간을 기다리고 있어요.',
 '물 가장자리에 흰 거품이 모이면 곧 파도가 돌아와요.','네온이 물에 번질 때가 제가 제일 좋아하는 순간이에요.',
 '창가 자리가 비었어요. 오락실은 저쪽 문을 지나면 나옵니다.','기계들은 아직 돌아가요. 동전이 없어도 화면은 볼 수 있죠.'
]
const clamp=T.MathUtils.clamp
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function occupants(room){
 return routes[room.id].map(([id,x,z,tx,tz,heading])=>({
  id,x,z,y:stepHeight(room,x,z),heading,look:0,tilt:0,talk:false,greet:0,name:names[id],
  from:[x,z],to:[tx,tz],speed:0,travel:0,wait:id===1?.65:7.5,hello:0,approached:false,
  script:room.id===0?lines[id]:[advice[room.id],'다시 길을 찾으시려면 문 위의 표지를 따라가세요.']
 }))
}
export class People{
 constructor(mat,model,makeMaterial){
  this.group=new T.Scene();this.group.background=null
  this.rigs=names.map((_,i)=>i===0&&model?louis(model,mat,makeMaterial):actor(i,mat))
  this.enabled=true
  this.list=[]
 }
 enter(room){
  this.room=room;this.group.clear();this.list=occupants(room)
  this.time=0;this.chat=null
  for(const p of this.list)this.group.add(this.rigs[p.id].root)
 }
 blocked(x,z,y){
  return this.enabled&&this.list.some(p=>Math.abs(p.y-y)<1.23&&Math.hypot(x-p.x,z-p.z)<.63)
 }
 nearest(player){
  if(!this.enabled||player.climbing)return null
  let best=4.33,target=null
  for(let p of this.list){
   let dx=p.x-player.x,dz=p.z-player.z,r=Math.hypot(dx,dz)
   if(r>best||Math.abs(p.y+1.55-player.y)>1.31)continue
   if((-Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz)/Math.max(.01,r)<.61)continue
   if(player.blocks.some(([x,z,w,h])=>{
    for(let i=1;i<12;i++)if(Math.abs(player.x+dx*i/12-x)<w-.15&&Math.abs(player.z+dz*i/12-z)<h-.15)return true
    return false
   }))continue
   best=r;target=p
  }
  return target
 }
 interact(player){
  if(this.chat){
   if(++this.chat.index>=this.chat.person.script.length)this.chat=null
   else this.chat.since=this.time
   return true
  }
  let p=this.nearest(player)
  if(!p)return false
  this.chat={person:p,index:0,since:this.time}
  if(!p.hello)p.hello=1.72
  p.approached=true
  return true
 }
 update(dt,player,opts,engine){
  this.enabled=opts.people!==false
  this.group.visible=this.enabled
  if(!this.enabled){this.chat=null;return}
  this.time+=dt
  if(this.chat&&(this.time-this.chat.since>12||this.nearest(player)!==this.chat.person))this.chat=null
  for(let p of this.list){
   let rig=this.rigs[p.id],dx=player.x-p.x,dz=player.z-p.z,dist=Math.hypot(dx,dz)
   const talking=this.chat?.person===p
   const watching=opts.playing&&dist<2.72&&Math.abs(player.y-1.58-p.y)<1.18
   p.talk=talking&&this.time-this.chat.since<3.65
   if(watching&&!p.approached){p.hello=1.7;p.approached=true}
   if(dist>3.4&&!talking)p.approached=false
   p.hello=Math.max(0,p.hello-dt)
   p.greet=rig.update?Math.min(1,p.hello*1.86,(1.72-p.hello)*2):Math.min(1,p.hello*3,(1.72-p.hello)*3.2)
   let ax=p.to[0]-p.x,az=p.to[1]-p.z,d=Math.hypot(ax,az)
   if(opts.playing||p.id!==0||this.room.id!==0)p.wait=Math.max(0,p.wait-dt)
   const idleHere=this.room.id===0&&p.id===0&&!opts.playing
   let stop=talking||watching||dist<1.1
   let want=stop?Math.atan2(dx,dz):p.wait>0?p.heading:Math.atan2(ax,az)
   let turn=angle(want-p.heading)
   p.heading+=clamp(turn,-dt*2.92,dt*2.92)
   let look=idleHere&&dist>2.72?.19:stop||dist<4.6?clamp(angle(Math.atan2(dx,dz)-p.heading),-.96,.96):Math.sin(this.time*.87)*.34
   p.look+=(look-p.look)*(1-Math.exp(-dt*5))
   let tilt=stop?clamp(Math.atan2(p.y+(rig.update?1.675:1.65*rig.c.scale)-player.y,dist),-.39,.45):.092
   p.tilt+=(tilt-p.tilt)*(1-Math.exp(-dt*5))
   const desired=stop||p.wait>0||Math.abs(turn)>.22?0:Math.min(p.id===1?.87:1.02,Math.sqrt(4*d))
   p.speed+=clamp(desired-p.speed,-dt*3.6,dt*2.4)
   const delta=Math.min(d,dt*p.speed)
   let nextX=p.x+ax*delta/Math.max(.001,d),nextZ=p.z+az*delta/Math.max(.001,d)
   if(Math.hypot(nextX-player.x,nextZ-player.z)>.74&&delta>0){
    const step=.61*rig.c.scale,previous=Math.floor(p.travel/step)
    p.x=nextX;p.z=nextZ;p.travel+=delta
    if(Math.floor(p.travel/step)>previous){
     const wet=p.y<this.room.water||this.room.type==='shower'
     if(wet)engine.ripple(p.x,p.z)
     if(opts.playing&&opts.sound)engine.onFoot?.(wet,dist,(-dx*Math.cos(player.yaw)+dz*Math.sin(player.yaw))/Math.max(dist,.1))
    }
    if(d-delta<.002){
     const old=p.from;p.from=p.to;p.to=old;p.speed=0;p.wait=2.8
    }
   }else if(dt>0)p.speed=0
   if(rig.update)rig.update(p,this.time)
   else animate(rig,p,this.time+p.id*.81)
  }
 }
}
