import {group,bar,bead,box,sky,frosted} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// NIST water vapor pressure, Antoine fit over 344 to 373 K, converted to kPa.
const saturation=c=>100*10**(5.08354-1663.125/(c+273.15-45.622))
const step=3,air=[101.325,saturation(90)]
export function state(t){
  const degrees=Math.floor(t/step)%2?80:90
  const pressure=saturation(degrees)
  return {degrees,pressure,boiling:air.map(p=>pressure>=p)}
}
export function create(){
  const w=exhibit([0,.16,0,7.38,3.9,.06,.18])
  w.interval=step
  const sea=w.detail('sea',[-2.36,-1.14,.46],[-1.6,.09,0,4.52,3.95,.11,.23])
  const limit=w.detail('limit',[0,1.63,.2],[0,.12,0,7.32,3.82,0,.13])
  const mountain=w.detail('mountain',[2.36,-1.14,.46],[1.6,.11,0,4.52,3.95,-.08,.19])
  const scale=p=>.026*p
  box(limit,dark,.72,3.09,.25,0,.165,0)
  const column=box(limit,cyan,.23,1,.09,0,0,.17)
  column.name='pressure'
  for(let i=0;i<=10;i++){
    const y=-1.19+scale(i*10)
    bar(limit,steel,.012,[-.3,y,.16],[-.185,y,.16],6)
  }
  for(const [i,p] of [sea,mountain].entries()){
    const g=group(p,null,i?2.19:-2.19,0,0)
    const accent=i?brass:ivory,y=-1.19+scale(air[i])
    const mark=bar(limit,accent,.044,[-.4,y,.25],[.4,y,.25])
    mark.name=i?'highland':'coast'
    bead(limit,accent,.085,i?.44:-.44,y,.25)
    cyl(g,dark,1.08,.17,0,-1.34,0,48,'y')
    for(const r of [.64,.93])trim(g,red,r,.065,0,-1.166,0).rotation.x=Math.PI/2
    cyl(g,steel,1.055,.109,0,-1.035,0,48,'y')
    cyl(g,frosted(0xbbdfff,.13),1.014,1.77,0,-.104,0,48,'y')
    cyl(g,frosted(sky,.42),.997,1.28,0,-.34,0,48,'y')
    trim(g,steel,1.02,.054,0,.79,0).rotation.x=Math.PI/2
    for(const d of [-1,1]){
      box(g,accent,.43,.14,.35,d*1.17,.56,0)
      box(g,dark,.16,.15,.35,d*1.44,.56,0)
    }
    const steam=Array.from({length:7},()=>bead(g,cyan,.046,0,0,0,10))
    const vapor=group(g)
    vapor.name='bubbles'
    const dots=Array.from({length:18},()=>bead(vapor,ivory,.11,0,0,0,12))
    w.motion.push(t=>{
      vapor.visible=state(t).boiling[i]
      dots.forEach((m,j)=>{
        const f=(.72*t+j*.317)%1,r=.29+.46*(j%4)/3
        m.position.set(r*Math.sin(2.4*j+.12*Math.sin(7*f)),-.94+1.26*f,r*Math.cos(2.4*j))
        m.scale.setScalar((.25+.75*Math.sqrt(f))*Math.min(1,(1-f)*10))
      })
      steam.forEach((m,j)=>{
        const f=(t*.58+j/7)%1
        m.position.set(.69*Math.cos(2.4*j)+.07*Math.sin(7*f),.31+f*1.35,.46*Math.sin(j))
        m.scale.setScalar(Math.sin(Math.PI*f))
      })
    })
  }
  w.motion.push(t=>{
    column.scale.y=scale(state(t).pressure)
    column.position.y=-1.19+column.scale.y/2
  })
  w.update()
  return w
}
