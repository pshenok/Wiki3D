import {exhibit} from '../lib/exhibit.js'
import {box,path,bead} from '../lib/forms.js'
import {brass,dark} from '../gears/parts.js'
import {arrow,base,red,blue,cyan,ivory} from '../lib/kinetics.js'
const {PI,abs,max}=Math
// One flight takes four model seconds, with a constant downward acceleration.
export function flight(t){return {x:1.75*t-3.5,y:.795*t*(4-t),vy:1.59*(2-t)}}
export function create(){
  const w=exhibit([.19,1.29,0,9.76,7.14,.27,.27])
  const track=w.detail('path',[0,3.18,0],[0,1.68,0,8.34,4.51,.54,.32])
  const time=w.detail('spacing',[-2,-.37,0],[0,.11,0,8.5,3.2,.31,.56])
  const ball=w.detail('velocity',[0,0,0],[.23,1.34,0,9.68,7.14,.06,.13])
  base(time,0,-.49,0,7.93,1.24)
  for(let i=0;i<=16;i++){
    const {x,y}=flight(i/4)
    box(time,i%4?dark:brass,.067,.052,i%4?.37:.91,x,-.289,0)
    bead(track,i%4?cyan:ivory,i%4?.077:.121,x,y,0)
  }
  path(track,cyan,u=>{const {x,y}=flight(4*u);return [x,y,0]},.026)
  bead(ball,brass,.264,0,0,0,28)
  arrow(ball,blue,1).rotation.z=-PI/2
  const v=arrow(ball,red,1.35)
  w.motion.push(t=>{
    const {x,y,vy}=flight(t%4)
    ball.position.set(x,y,0)
    v.visible=abs(vy)>.018
    v.rotation.z=vy<0?PI:0
    v.scale.y=max(.001,abs(vy)/(1.75*1.35))
  })
  return w
}
