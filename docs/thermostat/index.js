import {group,bar,bead,box,frosted,sky} from '../lib/forms.js'
import {brass,dark,steel} from '../gears/parts.js'
import {ivory,blue,red,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// Temperature relative to the lower switching point. Unit heater power
// and thermal capacity, two units of temperature between the contacts.
export function state(k,t){
  const loss=(k+1)/3,onTime=2/(1-loss),cycle=t%9
  const on=cycle<(k?6:3),power=on?1:0
  const temperature=on?(1-loss)*cycle:2-loss*(cycle-onTime)
  return {loss,power,temperature,on}
}
export function create(){
  const w=exhibit([0,0,0,8.38,4.41,.07,.16])
  w.interval=1.5
  const control=w.detail('switch',[-1.97,1.49,.16],[-1.75,.29,0,5.55,3.96,.04,.1])
  const mild=w.detail('mild',[-2.11,-1.41,.38],[-2.08,.02,0,4.72,4.14,.13,.14])
  const cold=w.detail('cold',[2.15,-1.42,.38],[0,0,0,8.36,4.36,.05,.13])
  for(const [k,p] of [mild,cold].entries()){
    const x=(k?1:-1)*2.076
    const g=group(p,null,x,0,0),device=group(control,null,x,0,0)
    box(g,dark,3.817,3.49,.16,0,0,-.653)
    box(g,steel,3.873,.143,1.58,0,-1.79,0)
    for(const d of [-1,1])box(g,steel,.112,3.49,1.19,d*1.848,0,-.12)
    box(g,steel,3.83,.119,.58,0,1.804,-.418)
    box(g,frosted(sky,.47),1.486,1.767,.12,.838,.105,-.478)
    for(const y of [-.78,.99])box(g,steel,1.553,.068,.14,.838,y,-.364)
    for(const dx of [-.737,0,.737])box(g,steel,.064,1.84,.14,.838+dx,.11,-.376)
    for(let j=0;j<=k;j++){
      const a=arrow(g,blue,1.092,.076)
      a.position.set(.836+(j-.5*k)*.644,-.437,.044)
      a.name='loss'
    }
    const post=group(device,null,-.961,0,0)
    box(post,ivory,.353,2.17,.15,0,0,-.26)
    const column=box(post,red,.144,1,.178,0,0,-.083)
    column.name='column'+k
    bead(post,red,.212,0,-.934,-.081)
    for(const y of [-.657,.869])bar(post,brass,.046,[-.343,y,.033],[.343,y,.033])
    for(const dx of [-.54,.54])bead(device,ivory,.107,dx,1.302,0)
    const arm=group(device,null,-.54,1.302,0)
    bar(arm,brass,.061,[0,0,0],[1.08,0,0])
    arm.name='switch'+k
    box(g,dark,2.971,.553,.456,0,-1.396,.162)
    const elements=Array.from({length:9},(_,i)=>box(g,red,.228,.37,.37,(i-4)*.319,-1.384,.271))
    elements[0].name='heater'+k
    w.motion.push(t=>{
      const s=state(k,t)
      arm.rotation.z=s.on?0:.327
      elements.forEach(m=>m.material=s.on?red:steel)
      column.scale.y=.277+s.temperature*.763
      column.position.y=-.934+column.scale.y/2
    })
  }
  w.update()
  return w
}
