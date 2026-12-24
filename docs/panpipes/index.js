import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {mesh,paint,cyl,trim,dark,charcoal,brass,teal,copper} from '../gears/parts.js'
import {path} from '../lib/forms.js'

export function create(){
  const w=exhibit([0,.18,.4,6.46,5.7,.33,.43])
  const rims=w.detail('rims',[.215,2.6,0],[0,2.5,.1,3.5,2.7,.25,1.07])
  const pipes=w.detail('pipes',[-1.45,-.19,.21],[0,.2,.33,6.39,5.52,-.4,.19])
  const stops=w.detail('stops',[-1.03,-.97,.1],[-1.12,-1,.36,4.7,3.2,-.28,-1])
  const cane=[paint(0xeda050,.14),paint(0xffc773,.13),paint(0xe89334,.12)]
  const arc=x=>x*x*.1
  for(let i=0;i<14;i++){
    const x=(i-6.5)*.439,z=arc(x),h=5.32*Math.exp(-.088*i)
    const profile=[[.176,-h],[.21,-h],[.21,0],[.172,0],[.172,-h]]
    const geo=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),30)
    mesh(pipes,cane[i%3],geo,x,2.64,z)
    trim(rims,brass,.194,.026,x,2.64,z).rotation.x=Math.PI/2
    cyl(rims,charcoal,.175,.02,x,2.235,z,32,'y')
    cyl(stops,copper,.21,.122,x,2.64-h,z,30,'y')
    cyl(stops,dark,.165,.038,x,2.57-h,z,30,'y')
    for(const y of [1.57,1.98])cyl(pipes,brass,.215,.174,x,y,z,22,'y')
  }
  for(const y of [1.57,1.98])for(const d of [-1,1])
    path(pipes,teal,t=>{const x=6*t-3;return [x,y,arc(x)+d*.211]},.056)
  return w
}
