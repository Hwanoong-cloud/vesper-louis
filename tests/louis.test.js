import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {People} from '../src/people.js'
import {rooms} from '../src/plan.js'

// Decode the actual export without a browser image decoder. Keep all skins, morphs and weights.
async function setup(){
 const glb=fs.readFileSync(new URL('../public/Louis.glb',import.meta.url))
 const stop=20+glb.readUInt32LE(12)
 const data=JSON.parse(glb.subarray(20,stop))
 assert.equal(data.skins.length,1)
 assert.equal(data.skins[0].joints.length,52)
 assert.ok(data.materials.find(m=>m.name==='male_worksuit01').normalTexture)
 data.materials=data.materials.map(({name})=>({name}))
 const json=Buffer.from(JSON.stringify(data))
 const end=20+Math.ceil(json.length/4)*4
 const next=Buffer.concat([glb.subarray(0,20),json,Buffer.alloc(end-20-json.length,32),glb.subarray(stop)])
 next.writeUInt32LE(next.length,8);next.writeUInt32LE(end-20,12)
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(next).buffer,'')
 scene.traverse(o=>{if(o.isSkinnedMesh)o.material.map=new T.Texture()})
 const people=new People(new T.MeshBasicMaterial(),scene,()=>new T.ShaderMaterial())
 people.enter(rooms[0])
 return {people,rig:people.rigs[0],p:people.list[0]}
}
test('Louis waves, speaks and resumes patrol on his imported rig',async()=>{
 const {people,rig,p}=await setup()
 const player={x:-.275,z:12.92,yaw:-.834,y:1.62,blocks:[]}
 const tick=n=>{for(let i=0;i<n;i++)people.update(1/60,player,{playing:true},{ripple(){}})}
 const at=id=>rig.bones[id].o.getWorldPosition(new T.Vector3())
 assert.equal(people.interact(player),true)
 const skin=rig.face.find(x=>x.morphTargetDictionary.Speech!==undefined)
 let prev=null,max=0,largest=0
 for(let i=0;i<135;i++){
  tick(1)
  const hand=at('RightHandMiddle3')
  if(prev)max=Math.max(max,hand.distanceTo(prev))
  prev=hand;largest=Math.max(largest,hand.y)
  if(i===37)assert.ok(skin.morphTargetInfluences[skin.morphTargetDictionary.Speech]>.05)
 }
 assert.ok(largest>1.64&&at('RightHand').y<1.05)
 assert.ok(max<.16,'hand step '+max)
 player.x=-5;tick(550)
 assert.ok(p.travel>1&&people.chat===null)
 assert.equal(skin.morphTargetInfluences[skin.morphTargetDictionary.Speech],0)
})
test('Louis plants the supporting foot across a complete gait cycle',async()=>{
 const {rig,p}=await setup()
 const feet=['RightFoot','LeftFoot']
 for(let i=0;i<=120;i++){
  const t=i/120
  rig.update({...p,x:0,y:0,z:t*1.22,speed:1.02,travel:t*1.22,heading:0},t*1.2)
  rig.root.updateMatrixWorld(true)
  const foot=rig.bones[feet[t<.5?0:1]].o.getWorldPosition(new T.Vector3())
  assert.ok(Math.abs(foot.y-.0896)<.01,'foot height '+foot.y)
  assert.ok(Math.abs(foot.z-(t<.5?.3157:.9257))<.008,'foot slip '+foot.z)
  for(const bone of Object.values(rig.bones))assert.ok(bone.o.matrixWorld.elements.every(Number.isFinite))
 }
})
