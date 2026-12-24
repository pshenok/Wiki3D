import {T,group,bead,mesh,metal} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {steel,dark,brass,cyl} from '../gears/parts.js'
import {random} from '../lib/weather.js'
import {rock,rim} from '../lib/survey.js'
const {PI,sin,cos,sqrt,abs}=Math
export function bulge(y){return .123-.284*abs(y)}
export function create(){
  const w=exhibit([0,0,0,5.88,5.21,.43,.42])
  const rockface=w.detail('shape',[-1.45,0,1.29],[0,0,0,5.84,5.31,-.63,.04])
  const blocks=w.detail('boulders',[1.29,-.24,1.67],[1,-.53,1.09,3.21,3.15,.86,.29])
  const site=w.detail('sample',[0,1.22,1.23],[0,1.21,1.22,2.73,2.73,.04,.85])
  rock(rockface,2,0x726968,(x,y,z)=>bulge(y)+.028*sin(15*x+2*y+9*z))
  const rng=random(74)
  for(let j=0;j<510;j++){
    const y=2*rng()-1,a=j*2.4,x=cos(a)*sqrt(1-y*y),z=sin(a)*sqrt(1-y*y),r=2*(1+bulge(y))
    if(y>.35&&z>.3&&x*x+(y-.707)**2+(z-.707)**2<.154)continue
    const b=mesh(blocks,metal([0x514951,0xa69994,0x756563][j%3]),new T.DodecahedronGeometry(.055+.232*rng()**4),r*x,r*y,r*z)
    b.rotation.set(a,x,z)
    b.scale.z=.64
  }
  const ring=group(site,null,0,1.307,1.307)
  ring.rotation.x=PI/4
  rim(ring,brass,0,0,0,.44,.44,.035)
  for(let j=0;j<39;j++)bead(ring,steel,.038,(rng()-.5)*.49,.015,(rng()-.5)*.49,8)
  const head=cyl(ring,dark,.228,.167,0,.3,0,32,'y')
  const arm=cyl(ring,steel,.051,.91,0,.83,0,20,'y')
  w.motion.push(t=>{
    head.position.y=.14+.25*(1+cos(1.33*t))
    arm.position.y=head.position.y+.52
  })
  return w
}
