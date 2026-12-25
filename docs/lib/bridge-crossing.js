import {group,box,cyl,light,dark,brass} from '../gears/parts.js'

export const interval=.68
const ease=x=>(1-Math.cos(Math.PI*Math.min(1,Math.max(0,x))))/2

// All three bridges open over four steps, hold for four and close over four.
export function crossing(t,ferry){
  const time=t/interval,step=time%12
  ferry.position.z=(time%24<12?1:-1)*2.92*(1-2*ease((step-4)/4))
  return ease(step/4)-ease((step-8)/4)
}

export function makeFerry(parent,waterline,red,mast=1){
  // A double-ended ferry shuttles back and forth without turning around.
  const ferry=group(parent,null,0,waterline,0)
  ferry.name='ferry'
  box(ferry,dark,.93,.28,2,0,.1,0)
  box(ferry,light,.98,.09,2.02,0,.256,0)
  box(ferry,light,.71,.43,1.32,0,.49,0)
  box(ferry,dark,.73,.24,1.34,0,.77,0)
  box(ferry,brass,.86,.11,1.51,0,.94,0)
  cyl(ferry,light,.046,mast,0,1+mast/2,0,10,'y')
  cyl(ferry,red,.097,.16,0,1+mast,0,12,'y')
  return ferry
}
