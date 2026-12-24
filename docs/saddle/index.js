import {path,bar,bead} from '../lib/forms.js'
import {exhibit} from '../lib/exhibit.js'
import {brass} from '../gears/parts.js'
import {red,blue,cyan,ivory} from '../lib/kinetics.js'
const {sin}=Math
export const height=(x,z)=>.41*x*z
export function create(){
  const w=exhibit([0,0,0,6.56,6.79,.45,.41])
  const a=w.detail('first',[2,1.64,2],[0,0,0,6.46,6,.39,.55])
  const b=w.detail('second',[-2,1.64,-2],[0,0,0,6.46,6,-.62,.3])
  const cut=w.detail('sections',[0,0,0],[0,0,0,6.31,6,.89,.23])
  for(let j=0;j<=20;j++){
    const v=j/5-2
    bar(a,cyan,j%5?.024:.049,[-2,height(-2,v),v],[2,height(2,v),v])
    bar(b,blue,j%5?.024:.049,[v,height(v,-2),-2],[v,height(v,2),2])
  }
  bead(cut,ivory,.162,0,0,0)
  for(const k of [-1,1]){
    const f=u=>{const x=4*u-2;return [x,height(x,k*x),k*x]}
    path(cut,k>0?brass:red,f,.071)
    const ball=bead(cut,ivory,.136)
    w.motion.push(t=>ball.position.set(...f(.5+.49*sin(t))))
  }
  return w
}
