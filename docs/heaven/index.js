import {metal,box,bead,stone,ivory,warm,bronze,tile,round,ring,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.1,0,7.3,6.72,0.33,0.38])
  const terraces=w.detail('terraces',[0.97,0.35,2.46],[0.97,0.35,2.46,4.3,2.42,0.31,0.31])
  const hall=w.detail('hall',[0.43,1.37,1.49],[0.43,1.37,1.49,3.43,2.74,0.31,0.31])
  const eaves=w.detail('eaves',[0,3.49,0.95],[0,3.49,0.95,4.67,3.76,0.31,0.31])
  for(let i=0;i<3;i++){
    const r=3.39-i*.41,y=.332*i
    round(terraces,ivory,r,.328,0,y+.15,0)
    ring(terraces,stone,r-.07,y+.491,.031)
    onCircle(terraces,64,r-.07,g=>round(g,stone,.036,.228,0,y+.41,0,.036,8))
    for(let j=0;j<4;j++)box(terraces,stone,.72,.083*j+.081,.132,0,y+.041*(j+1),r+.349-.12*j)
  }
  const blue=metal(0x195998)
  round(hall,warm,1.472,1.21,0,1.563,0)
  onCircle(hall,20,1.475,g=>{
    round(g,warm,.064,1.21,0,1.574,0)
    box(g,bronze,.044,.7,.031,.226,1.43,-.01)
    box(g,tile,.35,.266,.044,.221,1.95,-.017).rotation.y=.157
  })
  for(let i=0;i<3;i++){
    const y=2.106+.788*i,r=2.09-.298*i
    round(eaves,tile,r,.088,0,y,0)
    round(eaves,blue,r,.27,0,y+.178,0,.74*r)
    round(eaves,blue,.74*r,.416,0,y+.517,0,i===2?.11:.588*r)
    ring(eaves,bronze,r,y+.035,.018)
    if(i<2)round(eaves,warm,.592*r,.207,0,y+.685,0)
  }
  round(eaves,bronze,.19,.381,0,4.472,0,.071)
  bead(eaves,bronze,.139,0,4.68,0)
  return w
}
