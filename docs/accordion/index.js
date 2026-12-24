import {exhibit} from '../lib/exhibit.js'
import {paint,cyl,box,light,charcoal,brass,copper} from '../gears/parts.js'

export function create(){
  const w=exhibit([0,0,0,8.1,5.16,.41,.283])
  const folds=w.detail('folds',[0,0,.87],[0,0,0,4.52,4.74,.591,.46])
  const keys=w.detail('keys',[-.35,.41,.92],[-2.6,0,.657,2.536,4.6,-.38,.427])
  const bass=w.detail('bass',[.34,-.42,.964],[2.71,0,.63,2.609,4.51,.674,.284])
  const ruby=paint(0xd8203c,.24),wine=paint(0x621a38,.194)
  const n=14
  for(let i=0;i<n;i++){
    const x=(i+.5)/n-.5
    box(folds,wine,.0715,3.827,1.633,x,0,0)
    box(folds,charcoal,.041,4,1.82,x,0,0)
    box(folds,copper,.009,4.037,1.85,x,0,0)
  }
  for(const [g,d] of [[keys,-1],[bass,1]]){
    box(g,ruby,1.574,4.11,1.752)
    for(const y of [-1.992,1.992])box(g,brass,1.58,.073,1.787,0,y,0)
    for(const x of [-.733,.733])box(g,brass,.052,4.135,1.786,x,0,0)
    for(let i=-7;i<=7;i++)box(g,charcoal,.464,.075,.042,-d*.387,i*.247,.892).rotation.z=.27*d
  }
  for(let i=0;i<17;i++){
    const y=1.76-i*.22
    box(keys,light,.838,.21,.142,-.254,y,.938)
    if(![2,6].includes(i%7)&&i!==16)box(keys,charcoal,.478,.131,.147,-.076,y-.107,1.074)
  }
  for(let i=0;i<4;i++)for(let j=0;j<14;j++)
    cyl(bass,light,.074,.121,.004+i*.206,1.461-j*.247+i*.09,.925,14)
  w.motion.push(t=>{
    const l=3.275+.839*Math.sin(1.344*t)
    folds.scale.x=l
    keys.position.x=-l/2-.786
    bass.position.x=l/2+.786
  })
  w.update(0)
  return w
}
