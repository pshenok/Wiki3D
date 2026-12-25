import {exhibit} from '../lib/exhibit.js'
import {bar,box,group} from '../lib/forms.js'
import {brass,dark} from '../gears/parts.js'
import {arrow,red,blue,cyan,ivory} from '../lib/kinetics.js'
const {PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.81,5.48,.37,.43])
  const period=12
  w.interval=period/8
  const gauges=group(w.root)
  gauges.name='gauges'
  const groups=['light','half','dense'].map((id,i)=>w.detail(id,[0,0,0],i===1?[.32,0,0,8.3,5.05,0,0]:[(i-1)*2.63,0,0,3.86,4.69,0,0]))
  groups.forEach((g,i)=>{
    const x=(i-1)*2.63,f=(i+1)/4,h=2.36
    // A fixed scale lets readers compare water height with the marks on the block.
    box(gauges,dark,.086,2.15,.08,x-1.19,0,1.04)
    for(let n=-4;n<=4;n++){
      box(gauges,ivory,n%2?.1:.19,.031,.06,x-1.19,n*.21,1.11)
    }
    g.position.x=x
    g.userData.anchor=[0,h*(.5-f),.79]
    box(g,[brass,cyan,red][i],1.57,h,1.55,0,h*(.5-f),0).name='block'
    for(let j=1;j<=3;j++)box(g,ivory,1.59,.028,1.58,0,h*(j/4-f),0)
    for(const z of [-.96,.96])bar(g,blue,.072,[-1.31,0,z],[1.31,0,z]).name=z>0?'waterline':'back'
    for(const u of [-.928,.928])bar(g,blue,.05,[u,0,-.93],[u,0,.93])
    for(let j=0;j<4;j++)box(g,blue,2.595,.023,.052,0,0,-1.19-j*.179)
    const b=arrow(g,cyan,.427*(i+1),.053)
    b.position.set(.986,-1.64,1.04)
    const weight=arrow(g,red,.427*(i+1),.053)
    weight.position.set(.986,1.64,1.04)
    weight.rotation.z=PI
  })
  w.motion.push(t=>{
    // Show successive equilibrium levels. All three blocks keep their draft.
    const level=.42*Math.sin(2*PI*t/period)
    for(const g of groups)g.position.y=level
  })
  return w
}
