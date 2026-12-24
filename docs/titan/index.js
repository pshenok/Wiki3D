import {T,group,path,mesh,metal} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {ball,sand,bed,shale} from '../lib/survey.js'
import {globe} from '../jupiter/index.js'
const {PI,sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,5.75,5.84,.36,.62])
  const air=w.detail('haze',[-1.91,.22,.68],[0,0,0,5.81,5.48,-.67,.21])
  const lakes=w.detail('seas',[0,1.87,.51],[0,1.58,.37,3.52,3.53,.36,1.27])
  const dunes=w.detail('sand',[.52,.14,1.91],[.51,.16,1.6,3.3,2.61,.7,.21])
  globe(dunes,1.95,(x,y,z)=>[new T.Color(0xda9040).multiplyScalar(.88+.19*sin(13*x+sin(8*y)+6*z))],94)
  const haze=metal(0xf6bc57)
  haze.side=T.DoubleSide
  mesh(air,haze,new T.SphereGeometry(2.22,70,44,PI*.985,PI*1.008,.06,PI-.12))
  for(let i=-7;i<=7;i++)path(air,sand,u=>{
    const a=PI*(.61+1.008*u),r=2.27*cos(.18*i)
    return [-r*cos(a),2.27*sin(.18*i),r*sin(a)]
  },.024)
  for(const [x,z,a,b] of [[-.4,.75,.44,.28],[.39,.41,.42,.31],[.05,.94,.26,.19],[.73,.71,.15,.17],[-.72,.42,.2,.18]]){
    const g=group(lakes)
    const n=new T.Vector3(x,sqrt(1.95**2-x*x-z*z),z)
    g.position.copy(n)
    g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n.normalize())
    ball(g,metal(0x194461),0,0,0,a,.051,b)
  }
  for(let j=-6;j<=6;j++)path(dunes,j%2?bed:shale,u=>{
    const a=1.56*u-.61,y=.086*j+.093*sin(5*a),r=sqrt(3.84-y*y)
    return [r*sin(a),y,r*cos(a)]
  },.032)
  return w
}
