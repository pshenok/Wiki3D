import {box,tau,path,metal,ink,aqua} from '../lib/forms.js'
import {cyl,brass,steel,copper,dark,charcoal} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,max}=Math
export function create(){
  const w=exhibit([0,-.37,0,9.61,4.73,.29,.26])
  const coil=w.detail('coil',[-2.78,.03,.34],[-2.55,.02,0,4.35,3.13,.18,.37])
  const block=w.detail('mass',[0,0,0],[0,0,0,6.6,3.66,.62,.26])
  const energy=w.detail('energy',[1,-1.53,.98],[0,-1.52,1,7.94,2.89,.14,.13])
  box(w.root,dark,8.6,1.25,1.78,0,-1.41,0)
  box(w.root,steel,8.59,.173,1.78,0,-.72,0)
  for(let j=-10;j<=10;j++)box(w.root,j===0?brass:charcoal,.032,.02,.323,.35*j,-.623,.715)
  box(coil,steel,.296,1.87,1.57,-4.13,.13,0)
  const helix=path(coil,copper,u=>[u,.376*cos(u*10*tau),.376*sin(u*10*tau)],.066,225)
  // Recalculate the x coordinates alone so the wire gauge is unchanged.
  const attr=helix.geometry.attributes.position,original=attr.array.slice()
  helix.position.x=-3.99
  box(block,metal(aqua),1.172,1.23,1.31,0,0,0)
  box(block,ink(0xffdb74),.065,1.18,.02,0,0,.66)
  for(let y of [-.44,.44])for(let x of [-.43,.43])cyl(block,brass,.069,.055,x,y,.663,12)
  const bars=[0xffbd42,0x29efd9].map((color,i)=>{
    box(energy,charcoal,7.47,.338,.11,0,-1.28-i*.474,.932)
    return box(energy,ink(color),1,.231,.07,0,-1.28-i*.474,1.016)
  })
  w.motion.push(t=>{
    const q=cos(1.76*t)
    block.position.x=q*2.18
    for(let i=0;i<attr.count;i++){
      const u=Math.floor(i/8)/225
      attr.setX(i,original[i*3]+u*(2.41+block.position.x))
    }
    attr.needsUpdate=true
    helix.geometry.computeBoundingSphere()
    bars.forEach((b,i)=>{
      b.scale.x=max(.0001,7.31*(i?1-q*q:q*q))
      b.position.x=b.scale.x/2-3.655
    })
  })
  return w
}
