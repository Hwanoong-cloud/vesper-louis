import {buildRoom} from '../src/mesh.js'
import {rooms,sun} from '../src/plan.js'
import {writeFileSync,readFileSync,mkdirSync,renameSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {availableParallelism} from 'node:os'
const samples=+(process.argv[2]||128),workers=Math.min(8,Math.max(1,availableParallelism()-2))
const {geometry:g}=buildRoom(rooms[0],()=>{})
const {position:p,tint:c,kind:m}=g.attributes
let tris=[]
for(let i=0;i<g.index.count;i+=3){
 let a=g.index.array[i]
 if(m.getX(a)===14)continue
 let points=[]
 for(let j=0;j<3;j++) {
  let b=g.index.array[i+j];points.push(p.getX(b),p.getY(b),p.getZ(b))
 }
 tris.push(...points,c.getX(a),c.getY(a),c.getZ(a))
}
let probes=[]
for(let z=0;z<32;z++)for(let y=0;y<14;y++)for(let x=0;x<20;x++)probes.push(x-9.5,y-1.5,z-15.5,0,0,0)
for(let face=0;face<6;face++)for(let y=0;y<96;y++)for(let x=0;x<64;x++){
 const u=(x+.5)/64,v=(y+.5)/96,X=u*20-10,Z=v*32-16
 probes.push(...[
 [X,Math.abs(X)<6&&Math.abs(Z)<11.5?-1.43:.09,Z,0,1,0],
 [-9.55,u*8.5,Z,1,0,0],[9.8,u*8.5,Z,-1,0,0],
 [X,v*12,-15.73,0,0,1],[X,v*12,15.73,0,0,-1],
 [(x<32?-5.96:5.96),-1.45+(u*2%1)*1.45,v*23-11.5,x<32?1:-1,0,0]
 ][face])
}
mkdirSync('.bake',{recursive:true});mkdirSync('public',{recursive:true})
const floats=a=>Buffer.from(new Float32Array(a).buffer),int=x=>Buffer.from(new Uint32Array([x]).buffer)
writeFileSync('.bake/hall',Buffer.concat([floats(sun),int(tris.length/12),floats(tris),int(probes.length/6),floats(probes)]))
console.log(tris.length/12,'triangles',probes.length/6,'samples sites',samples,'paths per site')
console.time('bake')
let files=await Promise.all(Array.from({length:workers},(_,i)=>new Promise((res,rej)=>{
 let file='.bake/map'+i
 let proc=spawn('.bake/light.exe',['.bake/hall',file,i,workers,samples,5],{windowsHide:true})
 proc.on('error',rej);proc.on('close',code=>code?rej(Error('bake '+code)):res(readFileSync(file)))
})))
let result=Buffer.alloc(probes.length/2)
for(let i=0;i<result.length/3;i++){
 let start=Math.floor(i/workers)*3
 if(files[i%workers].copy(result,i*3,start,start+3)!==3)throw Error('truncated')
}
console.timeEnd('bake')
console.log('average',result.reduce((n,x)=>n+x,0)/result.length)
writeFileSync('.bake/gi.bin',result)
renameSync('.bake/gi.bin','public/gi.bin')
