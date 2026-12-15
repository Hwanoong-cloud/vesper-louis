export const rooms = [
 // name, style, pool half-width, half-length, water level, accent
 ['Grand bassin','ruin',6,11.5,-1.34,0x519083],
 ['Les pompes','pumps',0,0,0,0x80543a],
 ['Les douches','shower',0,0,0,0x68a69d],
 ['Bassin du matin','sport',6.5,11.5,-.16,0x53b7c8],
 ['Les petits flots','play',5,8,-.38,0xe99057],
 ['Verrière','gallery',2.8,12,-.17,0xb1c48c],
 ['Bain des paons','glass',5.5,9,-.21,0x43949a],
 ['Cinémathèque','film',0,0,0,0x924e34],
 ['Foyer des sources','foyer',3.5,4,-.2,0x90836f],
 ['Théâtre flottant','stage',5.6,7,-.24,0xaa3939],
 ['Cabine de projection','booth',0,0,0,0x705a47],
 ['Haute voltige','dive',6,11,-.18,0x489ba8],
 ['Les orangers','garden',3.2,8,-.25,0x779650],
 ['Bains de marée','ocean',7.1,11.8,-.39,0x49969c],
 ['Le bain de minuit','night',5.7,11,-.18,0x35679b],
 ['Café Neptune','diner',0,0,0,0xcd4464],
 ['Les automates','arcade',0,0,0,0x743f9c]
].map(([name,type,w,l,water,color],id)=>({name,type,w,l,water,color,id,night:id>=14,deep:type==='ruin'?1.46:1.13}))
export const views=rooms.map((r,id)=>[r.name,id,id===0?-2.07:-2,id===0?14.98:14.05,id===0?-.025:-.09,id===0?-.063:-.07])
// Each perspective begins in a clear aisle and frames that room's main feature.
views[1].splice(2,4,1.4,9.4,.47,-.01)
views[2].splice(2,4,-1.92,10.88,.55,-.12)
views[5].splice(2,4,6.6,12.2,.45,.085)
views[6].splice(2,4,.12,-13.35,Math.PI+.014,-.055)
views[7].splice(2,4,0,10,0,.05)
views[8].splice(2,4,-3,8,-.24,.026)
views[9].splice(2,4,-3.3,8,-.17,.078)
views[10].splice(2,4,.44,5.5,-.031,.111)
views[11].splice(2,4,4.5,12,.25,.12)
views[12].splice(2,4,-6.6,9.3,-.52,.046)
views[15].splice(2,4,1.5,6,-.64,-.11)
views[16].splice(2,4,-2.63,7.1,.62,-.04)
views.splice(14,0,['Marée · La digue',13,8.21,1.9,1.28,-.17])
views.push(['Minuit · Au fil de l’eau',14,2,-6,2.9,-.06])
export const stepHeight=(r,x,z)=> {
 if(Math.abs(x)>=r.w||Math.abs(z)>=r.l)return 0
 if(Math.abs(x+2)<1.65&&z>r.l-3)return -r.deep*Math.ceil((r.l-z)/.375)/8
 return -r.deep
}
export const ladder=(r,side)=>[side*r.w,side*(['gallery','ocean'].includes(r.type)?6:r.l*.64)]
export const sun=[-1,.525,-1.23]
export function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
