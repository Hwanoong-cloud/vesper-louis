import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {People,occupants} from '../src/people.js'
import {buildRoom} from '../src/mesh.js'
import {dress} from '../src/dress.js'
import {rooms,views,stepHeight,ladder} from '../src/plan.js'
import {Walk} from '../src/walk.js'

function setup(){
 const people=new People(new T.MeshBasicMaterial())
 const engine={people,ripples:0,steps:0,enter(id){people.enter(rooms[id]);return []},ripple(){this.ripples++},onFoot(){this.steps++}}
 let player=new Walk(engine,()=>{},()=>{})
 player.start(0)
 const tick=(frames,opts={people:true,playing:true,sound:true})=>{
  for(let i=0;i<frames;i++)people.update(1/60,player,opts,engine)
 }
 return {engine,people,player,tick}
}

test('patrol routes clear architecture, starting points, stairs and ladders in every hall',()=>{
 for(const r of rooms){
  const {blocks,geometry}=buildRoom(r,dress)
  geometry.dispose()
  const list=occupants(r)
  assert.ok(list.length&&list.length<=2)
  for(let p of list){
   assert.ok(views.filter(v=>v[1]===r.id).every(v=>Math.hypot(p.x-v[2],p.z-v[3])>1))
   for(let j=0;j<=500;j++){
    const x=p.x+(p.to[0]-p.x)*j/500,z=p.z+(p.to[1]-p.z)*j/500
    assert.equal(stepHeight(r,x,z),p.y,r.name)
    assert.ok(!blocks.some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(z-v)<d),r.name)
    if(r.w){
     for(let side of [-1,1]){
      const [lx,lz]=ladder(r,side)
      assert.ok(Math.hypot(x-lx,z-lz)>1.35,r.name)
     }
     assert.ok(!(z>=r.l-3.4&&z<r.l+1.2&&Math.abs(Math.abs(x+2)-1.58)<.44),r.name)
    }
   }
  }
 }
})
test('visible caretaker, gesture, two lines, close, leave and disable',()=>{
 const {people,player,tick}=setup()
 tick(480,{people:true,playing:false})
 let p=people.list[0]
 assert.equal(p.x,.61)
 assert.equal(people.nearest(player),p)
 assert.equal(people.interact(player),true);tick(28)
 assert.ok(p.greet>.9&&p.talk)
 assert.equal(people.chat.index,0)
 people.interact(player);assert.equal(people.chat.index,1)
 people.interact(player);assert.equal(people.chat,null)
 assert.equal(player.can(p.x,p.z),false)
 people.interact(player);player.yaw=Math.PI;tick(1)
 assert.equal(people.chat,null)
 tick(1,{people:false,playing:true})
 assert.equal(people.group.visible,false)
 assert.equal(people.blocked(p.x,p.z,0),false)
 assert.equal(people.interact(player),false)
})
test('distance triggers a greeting, AI stops and resumes, room change clears interaction',()=>{
 const {people,player,tick}=setup()
 const p=people.list[0]
 player.x=.6;player.z=13.6;tick(45)
 assert.ok(p.greet>.5);assert.equal(p.speed,0)
 player.x=-5;tick(590)
 assert.ok(p.travel>1)
 player.x=p.x;player.z=p.z+1.6;tick(60)
 assert.equal(p.speed,0)
 people.interact(player);assert.ok(people.chat)
 player.start(7);assert.equal(people.chat,null);assert.equal(people.list[0].id,2)
})
test('moving shoes stay above the floor, shallow water responds, and pausing stops the simulation',()=>{
 const {people,engine,tick}=setup()
 let actor=people.list[1],rig=people.rigs[actor.id]
 for(let i=0;i<360;i++){
  tick(1)
  for(let leg of rig.legs){
   const pos=leg.ankle.localToWorld(new T.Vector3(0,-.092,0))
   assert.ok(pos.y>actor.y-.005&&pos.y<actor.y+.17)
  }
 }
 assert.ok(engine.ripples>=5&&engine.steps>=5)
 let t=people.time,dist=actor.travel
 people.update(0,{x:0,z:14,y:1.6,blocks:[]},{people:true},engine)
 assert.equal(people.time,t);assert.equal(actor.travel,dist)
})
