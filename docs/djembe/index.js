import {exhibit} from '../lib/exhibit.js'
import {tau,cyl,bar,charcoal,trim,paint} from '../gears/parts.js'
const {PI,sin,cos}=Math
const wood=paint(0x973c1c,.12,.4),amber=paint(0xce7732,.12,.4),skin=paint(0xffe2aa,.12,.4),red=paint(0xcf3441,.12,.4),green=paint(0x197f70,.12,.4)
function loop(g,m,r,y,x=0,z=0,d=.05){return trim(g,m,r,d,x,y,z).rotation.x=PI/2}
export function create(){
  const w=exhibit([0,0,0,5.17,7.42,0.28,0.32])
  const head=w.detail('head',[0,2.55,0.66],[0,2.55,0.66,4.27,4.27,0.38,0.91])
  const rope=w.detail('rope',[0,0.85,1.38],[0,0.85,1.38,4.23,4.23,0.33,0.32])
  const foot=w.detail('foot',[0,-1.67,0.49],[0,-1.67,0.49,3.86,3.86,0.33,0.32])
  cyl(head,skin,1.91,.161,0,2.492,0,56,'y')
  loop(head,red,1.898,2.33,0,0,.106)
  cyl(foot,amber,.852,2.665,0,1.073,0,54,'y',1.853)
  cyl(foot,wood,1.347,2.59,0,-1.557,0,54,'y',.819)
  cyl(foot,amber,.827,.47,0,-.071,0,54,'y')
  loop(foot,charcoal,1.333,-2.827,0,0,.132)
  for(let i=0;i<5;i++)loop(foot,i%2?green:amber,1.287-.031*i,-2.531+.139*i)
  loop(rope,red,.941,-.374,0,0,.102)
  for(let i=0;i<24;i++){
    const a=tau*i/24
    for(const s of [-1,1]){
      const b=a+s*PI/24
      bar(rope,skin,.036,[1.933*cos(a),2.31,1.933*sin(a)],[.968*cos(b),-.341,.968*sin(b)])
    }
  }
  return w
}
