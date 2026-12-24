import {exhibit} from '../lib/exhibit.js'
import {cyl,bar,brass,charcoal,steel,box,mesh,trim,paint} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
function bend(g,m,r,pts){const a=pts.map(p=>new T.Vector3(...p));return mesh(g,m,new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,14))}
export function create(){
  const w=exhibit([0,0.03,0,4.44,8.36,0.29,0.18])
  const reed=w.detail('reed',[-1.14,1.36,0.02],[-1.14,1.36,0.02,2.86,2.86,0.33,0.32])
  const boot=w.detail('boot',[0,-2.54,0],[0,-2.54,0,3.17,3.17,0.33,0.32])
  const body=w.detail('body',[0.51,0.62,0.21],[0.51,0.62,0.21,4.78,4.78,0.33,0.32])
  cyl(boot,wood,.641,1.49,.112,-2.572,0,49,'y').scale.z=.644
  for(const y of [-1.99,-3.287])cyl(boot,steel,.672,.17,.112,y,0,49,'y').scale.z=.644
  cyl(body,wood,.286,5.393,.421,.845,0,34,'y',.267)
  cyl(body,wood,.263,2.695,-.219,-.551,0,34,'y',.169)
  cyl(body,amber,.263,.504,.421,3.325,0,32,'y',.39)
  loop(body,skin,.376,3.588,.421)
  cyl(body,charcoal,.311,.018,.421,3.577,0,38,'y')
  for(const [x,y,n] of [[.62,2,12],[-.22,.53,10]]){
    bar(body,steel,.035,[x+.147,y,.279],[x+.147,y-.33*n,.279])
    for(let i=0;i<n;i++){
      bar(body,steel,.031,[x-.08,y-.33*i,.276],[x+.16,y-.33*i,.276])
      cyl(body,steel,.123,.078,x-.084,y-.33*i,.299)
    }
  }
  bend(reed,steel,.069,[[-.22,.78,0],[-.38,1.33,0],[-.91,1.41,0],[-1.36,1.148,0]])
  bar(reed,brass,.082,[-1.36,1.148,0],[-1.587,1.16,0])
  for(const s of [-1,1])box(reed,skin,.469,.049,.193,-1.805,1.188+s*.024,0).rotation.z=-.09+s*.037
  return w
}
