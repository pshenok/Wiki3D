import {exhibit} from '../lib/exhibit.js'
import {tau,bead,cyl,bar,brass,dark,charcoal,mesh,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI,sin,cos}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0.56,0,5.27,7.39,0.41,0.36])
  const bowl=w.detail('bowl',[0,-1.44,0.46],[0,-1.44,0.46,3.74,3.74,0.33,0.32])
  const pipes=w.detail('pipes',[0,1.53,0.57],[0,1.53,0.57,5.45,5.45,0.33,0.32])
  const mouth=w.detail('mouth',[-1.77,-1.09,0],[-1.77,-1.09,0,2.83,2.83,0.33,0.32])
  oval(bowl,wood,0,-1.645,0,1.24,.78,1.24)
  loop(bowl,brass,1.187,-1.6)
  loop(bowl,amber,1.038,-1.242)
  bend(mouth,wood,.164,[[-.92,-1.61,0],[-1.79,-1.35,0],[-2.13,-.81,0],[-2.48,-.62,0]])
  bar(mouth,charcoal,.168,[-2.42,-.65,0],[-2.84,-.563,0])
  for(let j=0;j<17;j++){
    const a=j*tau/17,x=.838*cos(a),z=.838*sin(a)
    const h=3.629+1.242*cos(2*a+.15)+.28*cos(a)
    cyl(pipes,amber,.137,h,x,h*.5-1.44,z,20,'y')
    cyl(pipes,charcoal,.144,.889,x,-.883,z,20,'y')
    cyl(pipes,dark,.109,.017,x,h-1.433,z,22,'y')
    bar(pipes,brass,.051,[x*1.06,-.69,z*1.06],[x*1.18,-.69,z*1.18])
    for(const y of [h-1.58,-.434])loop(pipes,wood,.136,y,x,z,.019)
  }
  loop(pipes,brass,.984,.51)
  return w
}
