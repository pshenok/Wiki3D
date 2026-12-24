import {exhibit} from '../lib/exhibit.js'
import {group,box,cyl,bead,paint,steel,dark,brass,copper,tau} from '../gears/parts.js'

export function create(){
  const w=exhibit([.06,0,0,7.82,5.4,.65,.39])
  const f=w.detail('fixed',[-1.27,1.44,.94],[-1.45,.34,0,4.72,4.26,.85,.46])
  const s=w.detail('slide',[1,1.46,1],[1.51,.62,0,4.37,4.4,-.68,.47])
  const h=w.detail('handle',[2.12,0,.2],[2.33,0,0,4.7,4.7,.94,.16])
  const blue=paint(0x117ab1)
  cyl(f,dark,1.55,.31,-1.06,-1.57,0,48,'y')
  cyl(f,blue,1.23,.344,-1.06,-1.26,0,48,'y')
  for(const z of [-1,1])for(const x of [-2,-.12])cyl(f,steel,.151,.13,x,-1.37,z,6,'y')
  box(f,blue,2.8,1.66,1.68,-1.27,-.29,0)
  box(f,steel,1.29,.12,1.61,-2.02,.58,0)
  box(s,steel,3.08,.88,1.135,-.94,0,0)
  for(const [p,j] of [[f,-1],[s,1]]){
    box(p,blue,.91,1.903,1.64,j*.859,.56,0)
    box(p,blue,1.21,.687,2.85,j*.936,1.415,0)
    box(p,brass,.214,.507,2.85,j*.225,1.568,0)
    for(let i=-10;i<=10;i++)box(p,copper,.042,.49,.045,j*.117,1.568,.13*i)
  }
  const crank=group(h)
  cyl(crank,dark,.454,.776,1.656,0,0,36,'x')
  cyl(crank,steel,.362,.64,2.231,0,0,36,'x')
  cyl(crank,brass,.11,3.71,2.25,0,0,20,'y')
  for(const y of [-1.89,1.89])bead(crank,steel,.202,2.25,y,0)
  w.motion.push(t=>{
    const x=.62+.61*Math.sin(1.05*t)
    s.position.x=h.position.x=x
    crank.rotation.x=x*tau/.49
  })
  w.update(0)
  return w
}
