import {exhibit} from '../lib/exhibit.js'
import {T,box,group,ink} from '../lib/forms.js'
import {brass,dark} from '../gears/parts.js'
import {arrow,red,cyan,ivory} from '../lib/kinetics.js'
const {PI}=Math
export function create(){
  const w=exhibit([0,0,0,8.81,5.48,-.06,.24])
  const period=12
  w.interval=period/8
  const gauges=group(w.root)
  gauges.name='gauges'
  // A single transparent volume keeps the level continuous across all
  // three examples. The front face sits behind the scales and force arrows.
  const floor=-2.36
  const water=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,opacity:.4,transparent:true,depthWrite:false})
  const tank=box(w.root,water,7.89,1,1.92,0,0,0)
  tank.name='water'
  water.userData.literalRGB=true
  const {position,normal}=tank.geometry.attributes
  const tint=new T.BufferAttribute(new Float32Array(position.count*3),3)
  for(let i=0;i<position.count;i++){
    const value=normal.getY(i)>0?1:position.getY(i)>0?.62:.09
    tint.setXYZ(i,.006,.46*value,.92*value)
  }
  tank.geometry.setAttribute('color',tint)
  box(w.root,dark,7.94,.08,1.98,0,floor-.04,0)
  const edge=ink(0x77edff)
  const groups=['light','half','dense'].map((id,i)=>w.detail(id,[0,0,0],i===1?[.32,0,0,8.3,5.05,0,0]:[(i-1)*2.63,0,0,3.86,4.69,0,0]))
  groups.forEach((g,i)=>{
    const x=(i-1)*2.63,f=(i+1)/4,h=2.36
    // A fixed scale lets readers compare water height with the marks on the block.
    box(gauges,dark,.17,2.15,.08,x-1.19,0,1.04)
    for(let n=-4;n<=4;n++){
      box(gauges,ivory,n%2?.1:.19,.031,.06,x-1.19,n*.21,1.11)
    }
    g.position.x=x
    g.userData.anchor=[0,h*(.5-f),.79]
    box(g,[brass,cyan,red][i],1.57,h,1.55,0,h*(.5-f),0).name='block'
    for(let j=1;j<=3;j++)box(g,ivory,1.59,.04,1.58,0,h*(j/4-f),0)
    box(g,edge,2.63,.055,.018,0,0,.96).name='waterline'
    const b=arrow(g,cyan,.427*(i+1),.053)
    b.position.set(1.02,-1.64,1.04)
    const weight=arrow(g,red,.427*(i+1),.053)
    weight.position.set(1.02,1.64,1.04)
    weight.rotation.z=PI
  })
  w.motion.push(t=>{
    // Show successive equilibrium levels. All three blocks keep their draft.
    const level=.42*Math.sin(2*PI*t/period)
    tank.scale.y=level-floor
    tank.position.y=(level+floor)/2
    for(const g of groups)g.position.y=level
  })
  return w
}
