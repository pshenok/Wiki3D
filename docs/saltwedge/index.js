import {box,path} from '../lib/forms.js'
import {brass,teal} from '../gears/parts.js'
import {cyan,ivory} from '../lib/kinetics.js'
import {bed,sea,track,mid} from '../lib/survey.js'
export const boundary=x=>-.31-1.44*((x+3.72)/7.44)**2
export function create(){
  const w=mid(.34,.4)
  const ocean=w.detail('salt',[-2.24,-1.13,1.08],[-1.33,-1.02,0,6.54,3.61,.13,.26])
  const river=w.detail('river',[2.14,.2,.94],[1.14,.22,0,7.82,4.52,.49,.27])
  const interfaceGroup=w.detail('boundary',[.13,-.69,1.53],[.1,-.57,0,8.74,3.74,.01,.23])
  box(ocean,bed,7.44,.38,3.34,0,-1.96,0)
  for(let j=0;j<62;j++){
    const x=-3.66+.12*j,y=boundary(x)
    box(ocean,teal,.12,1.77+y,3.33,x,(y-1.77)/2,0)
    box(river,sea,.12,.58-y,3.33,x,(.58+y)/2,0)
  }
  for(const z of [-1.46,1.78])track(w,river,cyan,u=>[3.66-7.32*u,.789,z],5,.31,.046)
  for(const z of [.4,1.1,1.79])track(w,ocean,brass,u=>[-3.61+5.69*u,-1.32-.21*u,z],4,.14,.035)
  for(let i=0;i<2;i++)path(interfaceGroup,ivory,u=>{
    const x=u*7.44-3.72
    return [x,boundary(x),1.702-i*3.404]
  },.078)
  return w
}
