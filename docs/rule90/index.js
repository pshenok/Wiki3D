import {exhibit} from '../lib/exhibit.js'
import {box,metal,ink,aqua,grape,casework,brass} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,9.05,5.32,.24,.28])
  w.interval=.53
  const seed=w.detail('seed',[0,1.96,.32],[0,1.47,0,3.8,2.61,.26,.41])
  const rule=w.detail('xor',[-.54,1.41,.29],[0,1.34,0,4.16,2.91,.12,.18])
  const history=w.detail('pattern',[1.89,-1.41,.16],[0,0,0,8.95,4.82,.04,.12])
  const purple=metal(grape),bright=ink(0x73fff7),cyan=metal(aqua),base=metal(0x183456)
  box(w.root,casework,8.71,4.69,.27,0,0,-.16)
  const rows=[]
  let prev=[1]
  for(let y=0;y<16;y++){
    const tiles=[]
    const group=y===0?seed:y<4?rule:history
    const cells=y===0?prev:Array.from({length:y*2+1},(_,x)=>(prev[x-2]||0)^(prev[x]||0))
    for(let x=0;x<cells.length;x++){
      const on=cells[x]
      const tile=box(group,base,.244,.244,.25,.27*(x-y),.27*(7.5-y),0)
      tiles.push({tile,on})
    }
    rows.push(tiles)
    prev=cells
  }
  w.motion.push(t=>{
    const step=Math.min(15,Math.floor(t/w.interval)%21)
    rows.forEach((row,i)=>row.forEach(({tile,on})=>{
      const active=i<=step&&on
      tile.material=!active?base:i===0?brass:i===step?bright:i<4?purple:cyan
      tile.scale.z=active?1.64:.34
      tile.position.z=tile.scale.z*.125
    }))
  })
  return w
}
