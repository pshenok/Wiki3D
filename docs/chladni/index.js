import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,brass,dark,teal,steel,mesh,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI,sin,cos,abs}=Math
const skin=paint(0xffe2aa,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,-0.479,0,8.25,7.27,0.36,0.765])
  const sheet=w.detail('sheet',[-0.04,0,1.74],[-0.04,0,1.74,5.22,5.22,0.37,0.57])
  const sand=w.detail('sand',[1.22,0.087,1.22],[1.22,0.087,1.22,5.81,5.81,0.04,1.39])
  const mount=w.detail('mount',[0,-1.15,0],[0,-1.15,0,4.191,4.191,0.65,0.17])
  // A schematic flexural mode has stationary diagonals and alternating lobes.
  const side=5.719,h=side/2
  const foil=mesh(sheet,teal,new T.BoxGeometry(side,.088,side,37,1,37))
  const model=foil.geometry,pos=model.attributes.position,rest=pos.array.slice()
  const displacement=(x,z,t)=>.548*(x*x-z*z)*sin(2.74*t)/(h*h)
  w.motion.push(t=>{
    for(let k=0;k<pos.count;k++){
      pos.setY(k,rest[3*k+1]+displacement(pos.getX(k),pos.getZ(k),t))
    }
    pos.needsUpdate=true
    model.computeVertexNormals()
    model.computeBoundingSphere()
  })
  for(const sign of [-1,1])for(let j=-48;j<=48;j++){
    if(abs(j)<3)continue
    const x=.0574*j
    for(let k=0;k<2;k++){
      const z=sign*x+.051*(k-.5)+.039*cos(2.55*j)
      const particle=bead(sand,k?brass:skin,.052,x,.089,z,8)
      w.motion.push(t=>particle.position.y=.094+displacement(x,z,t))
    }
  }
  cyl(mount,brass,.151,1.948,0,-.887,0,30,'y')
  cyl(mount,steel,.198,.186,0,.093,0,6,'y')
  cyl(mount,dark,1.96,.19,0,-1.838,0,42,'y')
  cyl(mount,steel,.59,.27,0,-1.683,0,40,'y')
  loop(mount,brass,1.798,-1.711)
  return w
}
