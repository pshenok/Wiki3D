import {box,group} from '../lib/forms.js'
import {brass,cyl,steel,trim,dark} from '../gears/parts.js'
import {red,cyan,blue,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2
export function state(t){
  const q=t/interval%8
  const x=4-Math.abs(4-q), k=Math.floor(x)
  const fraction=x-k
  const shift=fraction*fraction*(3-2*fraction)
  return {right:Math.round(x),k,shift,ways:Array.from({length:5},(_,i)=>(5-i)*(i+1))}
}
export function create(){
  const w=exhibit([0,.17,0,6.63,5.22,.08,.175])
  w.interval=interval
  const left=w.detail('left',[-2.68,1.67,0],[-2,.92,0,3.24,2.62,.2,.23])
  const right=w.detail('right',[2.68,1.67,0],[2,.92,0,3.24,2.62,-.2,.23])
  const tiles=w.detail('ways',[-.04,-2.25,.29],[0,-1.28,0,5.65,2.32,.02,.12])
  for(const sign of [-1,1]){
    const p=sign<0?left:right
    const rack=group(p,null,sign*2.05,0,0)
    box(rack,dark,2.53,.23,1.18,0,.04,0)
    box(rack,sign<0?red:blue,2.39,.075,1.05,0,.185,0)
    for(const x of [-.63,.63]){
      cyl(rack,steel,.09,1.46,x,.95,0,18,'y')
      cyl(rack,ivory,.1,.052,x,1.68,0,18,'y')
    }
  }
  const packets=Array.from({length:4},(_,i)=>{
    const ring=trim(w.root,brass,.317,.139,0,0,0,28)
    ring.name='packet'+i
    return ring
  })
  const columns=state(0).ways.map((n,i)=>{
    const x=(i-2)*1.055
    box(tiles,dark,.93,.145,.69,x,-2.25,0)
    return Array.from({length:n},(_,j)=>box(tiles,cyan,.74,.138,.46,x,-2.065+j*.193,0))
  })
  w.motion.push((t,id)=>{
    tiles.visible=!id||id==='ways'
    left.visible=right.visible=id!=='ways'
    const {right:lit,k,shift}=state(t)
    columns.forEach((row,i)=>row.forEach(tile=>tile.material=i===lit?brass:cyan))
    packets.forEach((ring,i)=>{
      ring.visible=id!=='ways'
      const u=i<k?1:i>k?0:shift
      const peg=i%2?.63:-.63
      const start=i<2?.696:.391,end=1.087-start
      const lift=Math.min(1,3*u,3*(1-u))
      const across=Math.min(1,Math.max(0,3*u-1))
      ring.position.set(peg+2.05*(2*across-1),
        (1-lift)*(u<.5?start:end)+lift*(2.03+.27*Math.sin(Math.PI*across)),0)
      ring.rotation.x=Math.PI/2+.16*Math.sin(Math.PI*across)
    })
  })
  w.update()
  return w
}
