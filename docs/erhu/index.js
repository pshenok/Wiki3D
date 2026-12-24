import {exhibit} from '../lib/exhibit.js'
import {bead,cyl,bar,light,group,box,mesh,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {sin}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4)
function oval(g,m,x,y,z,a,b,c){const p=bead(g,m,1,x,y,z,32);p.scale.set(a,b,c);return p}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0,0,6.43,7.68,0.43,0.25])
  const peg=w.detail('peg',[0,2.37,0],[0,2.37,0,2.77,2.77,0.33,0.32])
  const bow=w.detail('bow',[0.98,-1.1,1.06],[0.98,-1.1,1.06,5.19,2.5,0.49,0.74])
  const boxbody=w.detail('boxbody',[0,-2.27,0.73],[0,-2.27,0.73,3.211,3.211,0.33,0.32])
  cyl(peg,wood,.126,6.27,0,.188,.1,28,'y')
  for(const y of [2.189,2.897]){
    cyl(peg,amber,.109,1.32,-.327,y,.108,22,'x')
    oval(peg,wood,-.86,y,.106,.265,.195,.181)
  }
  cyl(boxbody,wood,.853,1.664,0,-2.273,.24,6)
  cyl(boxbody,skin,.786,.053,0,-2.273,1.086,6)
  box(boxbody,amber,.45,.196,.383,0,-2.31,1.282)
  for(const s of [-1,1]){
    bar(peg,light,.015,[s*.115,1.79,.28],[s*.115,-2.31,1.46])
    bar(peg,light,.015,[s*.115,-2.31,1.46],[s*.115,-3.036,.951])
  }
  const stick=group(bow)
  bar(stick,skin,.044,[-2.42,-1.09,1.108],[2.42,-1.09,1.108])
  bend(stick,amber,.064,[[-2.42,-1.09,1.108],[-2.23,-.794,1.468],[0,-.774,1.534],[2.2,-.798,1.418],[2.42,-1.09,1.108]])
  w.motion.push(t=>stick.position.x=.39*sin(t))
  return w
}
