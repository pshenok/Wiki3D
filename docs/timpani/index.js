import {exhibit} from '../lib/exhibit.js'
import {tau,bead,cyl,bar,copper,dark,charcoal,steel,box,mesh,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI,sin,cos}=Math
const skin=paint(0xffe2aa,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0,0,6.68,6.74,0.42,0.47])
  const head=w.detail('head',[0,1.55,0.6],[0,1.55,0.6,5.12,5.12,0.18,1.09])
  const bowl=w.detail('bowl',[0,0.44,1.51],[0,0.44,1.51,4.75,4.75,0.33,0.32])
  const pedal=w.detail('pedal',[0.88,-2.04,1.76],[0.88,-2.04,1.76,3.86,3.86,0.33,0.32])
  cyl(head,skin,2.23,.107,0,1.575,0,62,'y')
  loop(head,steel,2.236,1.56,0,0,.124)
  mesh(bowl,copper,new T.SphereGeometry(1,56,24,0,tau,PI/2,PI/2),0,1.237,0).scale.set(2.18,2.39,2.18)
  cyl(bowl,copper,2.18,.303,0,1.384,0,44,'y')
  for(let i=0;i<8;i++){
    const x=2.293*cos(tau*i/8),z=2.293*sin(tau*i/8)
    bar(head,steel,.064,[x,1.69,z],[x,.86,z])
    bead(head,dark,.112,x,1.7,z)
    bar(pedal,dark,.079,[x,1,z],[x*.76,-1.98,z*.76])
    bar(pedal,steel,.068,[x*.76,-1.98,z*.76],[0,-1.98,0])
  }
  loop(pedal,dark,1.74,-1.98,0,0,.126)
  bar(pedal,steel,.195,[0,-2,0],[.62,-1.98,1.94])
  const tread=box(pedal,charcoal,.84,.161,1.27,.623,-1.908,2.03)
  w.motion.push(t=>tread.rotation.x=.25+.16*sin(t))
  return w
}
