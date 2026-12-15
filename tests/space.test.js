import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {rooms,views,ladder} from '../src/plan.js'
import {Walk} from '../src/walk.js'
import {dress} from '../src/dress.js'
import {buildRoom} from '../src/mesh.js'
let blocks=rooms.map(r=>{
 const {geometry:g,blocks}=buildRoom(r,dress)
 assert.ok(g.index.count>10000)
 assert.ok(g.attributes.position.array.every(Number.isFinite))
 return blocks
})
const player=()=>new Walk({enter:id=>blocks[id],ripple(){}},()=>{},()=>{})
test('lightmap and probe volume are present, spatially varying, and warm',()=>{
 const bytes=fs.readFileSync('public/gi.bin')
 assert.equal(bytes.length,(20*14*32+6*64*96)*3)
 let red=0,blue=0
 for(let i=0;i<bytes.length;i+=3){red+=bytes[i];blue+=bytes[i+2]}
 assert.ok(red>blue&&new Set(bytes).size>120)
})
test('every start is clear',()=>{
 assert.equal(views.length,19)
 for(let [id,v] of views.entries()){
  let p=player();p.start(id);assert.ok(p.can(p.x,p.z),v[0])
 }
})
test('steps allow a complete descent and return without passing through a railing',()=>{
 let p=player();p.start(0);p.keys.add('KeyW')
 for(let i=0;i<235;i++)p.update(1/60,.8)
 assert.equal(p.height(p.x,p.z),-p.room.deep)
 p.keys.clear();p.keys.add('KeyS')
 for(let i=0;i<235;i++)p.update(1/60,.8)
 assert.equal(p.height(p.x,p.z),0)
})
test('both portal directions preserve lateral position and facing',()=>{
 for(let r of rooms)for(let d of [-1,1]){
  if(!rooms[r.id-d])continue
  let p=player();p.enter(r.id,.12,d*19.98,0,0)
  p.keys.add(d===1?'KeyS':'KeyW');p.update(.02,1)
  assert.equal(p.room.id,r.id-d);assert.equal(p.x,.12);assert.equal(p.yaw,0);assert.ok(p.can(p.x,p.z))
 }
})
test('every ladder has accessible endpoints',()=>{
 let bad=[]
 for(let r of rooms.filter(r=>r.w))for(let sign of [-1,1]){
  let [x,z]=ladder(r,sign),p=player();p.enter(r.id,x-sign*.94,z,0,0)
  assert.ok(p.climb())
  for(let i=0;i<80;i++)p.update(1/60,1)
  if(!p.can(p.x,p.z))bad.push([r.type,sign])
  assert.equal(p.height(p.x,p.z),0)
  assert.ok(p.climb())
  for(let i=0;i<80;i++)p.update(1/60,1)
  assert.equal(p.height(p.x,p.z),-r.deep)
 }
 assert.deepEqual(bad,[])
})
test('all doorways connect to a walkable route across each hall',()=>{
 for(let r of rooms){
  const p=player();p.enter(r.id,0,15,0,0)
  const queue=[[0,150]],visited=new Set([150]);let reached=false
  for(let i=0;i<queue.length;i++){
   const [x,z]=queue[i];if(z<=-150&&Math.abs(x)<10){reached=true;break}
   p.x=x/10;p.z=z/10
   for(let [a,b] of [[x,z-2],[x-2,z],[x+2,z],[x,z+2]]){
    let key=a*500+b
    if(Math.abs(b)>150||visited.has(key)||!p.can(a/10,b/10))continue
    visited.add(key);queue.push([a,b])
   }
  }
  assert.ok(reached,r.name)
 }
})
