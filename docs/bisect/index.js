import {exhibit} from '../lib/exhibit.js'
import {box,group,metal,ink,brass,casework,graphite,numeral,aqua,sky,light} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,.47,0,9.71,4.81,.26,.29])
  w.interval=1.58
  const array=w.detail('order',[-2.9,0,0],[0,.23,0,9.77,4.52,.26,.4])
  const probe=w.detail('middle',[0,-.6,.79],[0,.27,0,9.91,4.54,.12,.14])
  const target=w.detail('target',[0,2.39,.05],[0,1.77,0,5.2,3.51,.49,.18])
  const values=[1,2,3,4,5,6,7,8,9],goal=9,states=[]
  let low=0,high=values.length-1
  while(low<=high){
    const mid=Math.floor((low+high)/2)
    states.push({low,mid,high})
    if(values[mid]===goal)break
    if(values[mid]<goal)low=mid+1
    else high=mid-1
  }
  const blue=metal(sky),cyan=metal(aqua),lit=ink(0xffffff),faint=ink(0x546981)
  box(target,brass,1.23,1.59,.66,0,2.13,0)
  numeral(target,0,2.13,.341,.74,lit,casework)(goal)
  box(array,casework,9.36,.33,1.57,0,-.97,0)
  const tiles=values.map((v,i)=>{
    const g=group(array,null,i-4,0,0)
    const tile=box(g,blue,.89,1.37,.97,0,0,0)
    const digits=numeral(g,0,0,.49,.62,lit,graphite)
    digits(v)
    const segments=g.children[1].children.filter(m=>m.material===lit)
    return {g,tile,segments}
  })
  box(probe,light,.94,.096,.237,0,-.62,.79)
  for(const x of [-.47,.47])box(probe,light,.058,.34,.237,x,-.498,.79)
  w.motion.push(t=>{
    const {low,mid,high}=states[Math.min(states.length-1,Math.floor(t/w.interval)%(states.length+1))]
    probe.position.x=mid-4
    tiles.forEach(({g,tile,segments},i)=>{
      const off=i<low||i>high
      tile.material=off?casework:i===mid?values[i]===goal?brass:cyan:blue
      g.position.y=off?-.108:i===mid?.257:0
      segments.forEach(m=>m.material=off?faint:lit)
    })
  })
  return w
}
