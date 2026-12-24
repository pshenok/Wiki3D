import {exhibit} from '../lib/exhibit.js'
import {tau,cyl,bar,brass,charcoal,light,steel,mesh,trim,paint} from '../gears/parts.js'
import {T,surface} from '../lib/forms.js'
const {PI,sin,cos}=Math
const skin=paint(0xffe2aa,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0.12,0,5.23,7.6,-0.57,0.34])
  const neck=w.detail('neck',[-0.98,2.62,0],[-0.98,2.62,0,2.22,2.22,0.33,0.32])
  const keys=w.detail('keys',[-0.25,0.26,0.31],[-0.25,0.26,0.31,3.6,3.6,0.33,0.32])
  const bell=w.detail('bell',[1.04,-0.91,0.13],[1.04,-0.91,0.13,3.42,3.42,0.47,0.72])
  bend(neck,brass,.131,[[-.54,1.72,0],[-.64,2.58,0],[-1.1,2.89,0],[-1.74,2.82,0]])
  bar(neck,charcoal,.166,[-1.68,2.84,0],[-2.36,2.77,0])
  bar(neck,skin,.048,[-1.68,2.68,0],[-2.35,2.62,0])
  bar(neck,brass,.18,[-1.81,2.82,0],[-1.94,2.81,0])
  cyl(keys,brass,.34,3.99,-.54,-.21,0,40,'y',.146)
  for(let i=0;i<12;i++){
    const y=1.68-i*.319,z=.196+i*.017
    bar(keys,steel,.037,[-.89,y,.266],[-.54,y,z])
    cyl(keys,brass,.144,.105,-.54,y,z)
    cyl(keys,light,.112,.047,-.54,y,z+.065)
  }
  bar(keys,brass,.066,[-.89,-1.94,.266],[-.89,1.69,.266])
  bend(bell,brass,.337,[[-.54,-2.18,0],[-.26,-2.78,0],[.51,-2.88,0],[1.06,-2.43,0],[1.06,-1.94,0]])
  const wall=paint(0xe99521)
  wall.side=T.DoubleSide
  surface(bell,wall,(u,v)=>{
    const r=.34+.513*v**4
    return [1.06+r*cos(tau*u),-2+1.8*v,r*sin(tau*u)]
  })
  loop(bell,brass,.856,-.2,1.06,0,.078)
  bar(bell,steel,.068,[-.54,-1.18,0],[1.06,-1.18,0])
  return w
}
