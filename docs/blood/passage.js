import {ink} from '../lib/forms.js'
import {redCell} from '../lib/red-cell.js'
const {PI,cos,sin,abs}=Math
const smooth=x=>{
  const u=Math.max(0,Math.min(1,x))
  return u*u*(3-2*u)
}
export const lumen=x=>.398+.26*smooth((abs(x)-.42)/.8)

// A schematic cutaway. The open front keeps the cell visible at the throat.
export function passage(parent,{group,sheet,batch,tube},membrane){
  const view=group(parent)
  view.name='capillary'
  view.visible=false
  const wall=group(view)
  const outline=(u,v,offset)=>{
    const x=4.4*(u-.5),r=lumen(x)+offset
    return [x,r*cos(PI*v),-r*sin(PI*v)]
  }
  sheet(wall,80,24,(u,v)=>outline(u,v,0),0x784153)
  sheet(wall,80,24,(u,v)=>outline(u,v,.093),0xc27776)
  for(const side of [0,1]){
    sheet(wall,80,1,(u,v)=>outline(u,side,.093*v),0xffb39b)
    sheet(wall,24,1,(u,v)=>outline(side,u,.093*v),0xee9481)
  }
  const direction=ink(0x8feafa)
  tube(wall,[[-.36,.73,0],[.15,.73,0]],.026,direction,2)
  tube(wall,[[.14,.73,0],[.36,.73,0]],u=>.095*(1-u),direction,2,12)
  batch(wall)
  const moving=sheet(view,48,40,(u,v)=>redCell(PI*v,2*PI*u),membrane,true)
  moving.name='flexible disc'
  const geo=moving.geometry,pos=geo.attributes.position,rest=pos.array.slice()
  // Equal-volume ellipsoid with the same rim radius. The weighted mean
  // of sin²(angle) over the disc thickness is 2/5 for the redCell profile.
  const rounded=Array.from({length:41},(_,i)=>.099*(1+3.11*2/5)*cos(PI*i/40))
  function update(active,phase){
    view.visible=active
    if(!active)return
    const x=1.5*Math.max(-1,Math.min(1,(phase+.5)%3-1.5))
    moving.position.x=x
    const f=smooth((1.5-abs(x))/.75)
    // Compress both radial axes and stretch along the flow to preserve volume.
    // The radial shear bends the disc into a cup. The polynomial approximates
    // the bend that keeps the original profile's membrane area constant.
    const scale=1-.26*f*f,bend=.408*f+.051*f**3
    for(let i=0;i<pos.count;i++){
      const y=rest[3*i],z=rest[3*i+1],h=rest[3*i+2]
      const shift=bend*(.42-((y*y+z*z)/(.49*.49))**2)
      const thickness=h+(rounded[i%41]-h)*f*f
      pos.setXYZ(i,thickness/(scale*scale)+shift,y*scale,z*scale)
    }
    pos.needsUpdate=true
    geo.computeVertexNormals()
  }
  return {view,update}
}
