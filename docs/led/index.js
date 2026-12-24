import {exhibit} from '../lib/exhibit.js'
import {T,box,metal,mesh,path,bead,cyl,brass,nickel,light} from '../lib/digital.js'
import {copper} from '../gears/parts.js'
import {teal,amber,sign} from '../lib/electrical.js'
const {sin,PI,abs}=Math
export function create(){
  const w=exhibit([0,.46,0,5.06,7.84,.29,.17])
  const pins=w.detail('polarity',[-.58,-2.01,0],[0,-1.28,0,3.53,4.53,.57,.23])
  const die=w.detail('chip',[.49,.84,0],[0,.97,0,2.68,2.74,-.14,.33])
  const lens=w.detail('lens',[-1.31,1.55,0],[0,1.62,0,4.97,5.45,.36,.33])
  for(const s of [-1,1])box(pins,nickel,.226,s<0?4.1:3.6,.178,.592*s,s<0?-1.12:-.87,0)
  sign(pins,-.94,-2.85,0,true)
  sign(pins,.94,-2.34,0,false)
  cyl(die,brass,.22,.491,.529,.671,0,28,'y',.49)
  box(die,amber,.42,.149,.426,.529,.987,0)
  path(die,copper,u=>[-.59+1.11*u,.903+u*.172+.58*sin(PI*u),0],.033)
  const resin=metal(0x19ae92)
  resin.side=T.DoubleSide
  mesh(lens,resin,new T.CylinderGeometry(1.46,1.46,1.76,60,1,true,PI*.344,PI*1.312),0,.609,0)
  mesh(lens,resin,new T.SphereGeometry(1.46,56,22,PI*.844,PI*1.312,0,PI/2),0,1.489,0)
  cyl(lens,teal,1.626,.232,0,-.286,0,60,'y')
  for(let i=-2;i<=2;i++){
    const ray=bead(lens,light,.061)
    w.motion.push(t=>{
      const h=((t*.786+abs(i)*.12)%1)*3.1
      ray.position.set(.529+h*(.24*i-.16),1.06+h,.12+h*.31)
    })
  }
  return w
}
