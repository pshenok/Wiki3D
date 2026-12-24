import {exhibit} from '../lib/exhibit.js'
import {V,metal,ink,bar,bead,path,sky,gold,coral,aqua} from '../lib/forms.js'
export function create(){
  const full=[0,0,0,8.52,6.05,.17,.19]
  const w=exhibit(full)
  const control=w.detail('control',[-2.4,2.52,-1.35],full)
  const first=w.detail('first',[0,0,0],full)
  const second=w.detail('second',[0,0,0],full)
  const curve=w.detail('point',[0,0,0],full)
  const p=[[-3.65,-1.9,.34],[-2.4,2.52,-1.35],[2.15,2.12,1.81],[3.65,-2,-.8]].map(V)
  function lerp(row,u){return row.slice(1).map((b,i)=>row[i].clone().lerp(b,u))}
  const sample=u=>lerp(lerp(lerp(p,u),u),u)[0].toArray()
  path(curve,ink(gold),sample,.06,100)
  const ball=bead(curve,ink(0xfff4bb),.197,0,0,0,27)
  for(let i=0;i<=20;i++)bead(curve,ink(0xffebb9),.069,...sample(i/20),12)
  function frame(g,n,c,r){
    const mat=metal(c),wire=ink(c),axis=V([0,1,0])
    const dots=Array.from({length:n},()=>bead(g,mat,r*4.8,0,0,0,21))
    const links=dots.slice(1).map(()=>bar(g,wire,r,[0,0,0],[0,1,0]))
    return row=>{
      dots.forEach((o,i)=>o.position.copy(row[i]))
      links.forEach((o,i)=>{
        const d=row[i+1].clone().sub(row[i])
        o.position.copy(row[i]).lerp(row[i+1],.5)
        o.scale.y=d.length()
        o.quaternion.setFromUnitVectors(axis,d.normalize())
      })
    }
  }
  frame(control,4,sky,.033)(p)
  const placeA=frame(first,3,aqua,.032),placeB=frame(second,2,coral,.037)
  w.motion.push(t=>{
    const u=.5-.5*Math.cos(.66*t),a=lerp(p,u),b=lerp(a,u)
    placeA(a);placeB(b)
    ball.position.fromArray(sample(u))
    first.userData.anchor=a[1].toArray()
    second.userData.anchor=b[1].toArray()
    curve.userData.anchor=ball.position.toArray()
  })
  w.update()
  return w
}
