import {exhibit} from '../lib/exhibit.js'
import {tau,bead,cyl,bar,brass,light,steel,mesh,trim,paint} from '../gears/parts.js'
import {T,surface} from '../lib/forms.js'
const {sin,cos}=Math
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0.21,0,0,8.26,6.31,-0.38,0.35])
  const coils=w.detail('coils',[-1.63,-1.28,0.18],[-1.63,-1.28,0.18,4.47,4.47,0.33,0.32])
  const rotors=w.detail('rotors',[-0.15,0.76,0.56],[-0.15,0.76,0.56,3.75,3.75,0.33,0.32])
  const flare=w.detail('flare',[2.51,-0.55,0.14],[2.51,-0.55,0.14,4.91,4.91,-0.68,0.51])
  for(let i=0;i<3;i++)trim(coils,brass,2.06-i*.239,.103,-.59,0,-.19+i*.197,96)
  bend(coils,brass,.088,[[-2.53,.73,0],[-2.58,1.86,0],[-1.93,2.38,0],[-.71,2.42,0]])
  cyl(coils,steel,.207,.42,-.55,2.42,0,35,'x',.084)
  for(let i=0;i<4;i++){
    const y=1.19-i*.459
    cyl(rotors,brass,.239,.72,.31,y,.23)
    cyl(rotors,steel,.142,.092,.31,y,.619)
    bar(rotors,brass,.051,[.31,y,.67],[1.06,y,.672])
    oval(rotors,light,1.03,y,.68,.226,.123,.05)
    const x=-.43-i*.261
    bend(rotors,brass,.074,[[.31,y,.357],[x,y,.357],[x-.17,y-.14,.357],[x,-.72-i*.165,.357],[.3,-.74-i*.165,.36]])
  }
  bend(flare,brass,.201,[[-1.434,-1.92,-.11],[.07,-1.98,-.11],[1.24,-1.417,-.11],[1.74,-.642,-.11]])
  const m=paint(0xed9d31)
  m.side=T.DoubleSide
  surface(flare,m,(u,v)=>{
    const r=.213+.96*v**3
    return [1.74+1.17*v+r*cos(tau*u)*.8,-.65+1.56*v-r*cos(tau*u)*.6,-.11+r*sin(tau*u)]
  },68,24)
  trim(flare,brass,1.17,.052,2.91,.91,-.11).quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(.6,.8,0))
  return w
}
