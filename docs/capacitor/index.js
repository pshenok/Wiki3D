import {exhibit} from '../lib/exhibit.js'
import {bar,box,group,cyl,nickel} from '../lib/digital.js'
import {red,blue,white,amber,sign} from '../lib/electrical.js'
const {sin,PI}=Math
export function create(){
  const w=exhibit([0,0,0,7.4,5.64,.61,.29])
  const a=w.detail('plates',[-1.3,1.26,0],[-.31,0,0,5.7,5.18,.86,.25])
  const b=w.detail('gap',[0,-1.51,0],[0,-.34,0,5.75,4.2,.24,.36])
  const c=w.detail('field',[0,.71,0],[0,.23,0,4.15,3.51,.29,.14])
  const pair=[]
  for(const s of [-1,1]){
    const pad=group(a)
    pair.push(pad)
    box(pad,s<0?red:blue,.18,3.86,3.35)
    cyl(pad,nickel,.096,1.29,.698*s,0,0,24,'x')
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)for(const f of [-1,1]){
      const mark=group(pad,null,.11*f,j*1.1,i*.94)
      mark.rotation.y=f*PI/2
      sign(mark,0,0,0,s<0)
    }
  }
  for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    cyl(c,amber,.024,1.5,-.16,y,z,12,'x')
    cyl(c,amber,.105,.24,.682,y,z,16,'x',0)
  }
  bar(b,nickel,.036,[-1,-1.64,1.53],[1,-1.64,1.53])
  for(const s of [-1,1])box(b,white,.043,.297,.1,s,-1.64,1.53)
  w.motion.push(t=>{
    const r=1.23+.27*sin(1.35*t)
    pair[0].position.x=-r
    pair[1].position.x=r
    b.scale.x=r-.11
    c.scale.x=r-.16
  })
  return w
}
