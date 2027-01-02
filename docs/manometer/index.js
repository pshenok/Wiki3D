import {bar,bead,box,frosted,sky,path} from '../lib/forms.js'
import {steel,brass,cyl,dark,trim} from '../gears/parts.js'
import {blue,cyan,ivory} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=2.45
export function state(t){
  const cm=2*Math.sin(Math.PI*t/(2*interval))
  return {left:-cm,right:cm,pressure:1000*9.80665*2*cm/100}
}
export function create(){
  const w=exhibit([-.26,.17,0,5.6,5.62,.1,.12])
  w.interval=interval
  const gas=w.detail('gas',[-2.32,2.68,.04],[-1.03,.92,0,3.63,4.22,.08,.11])
  const scale=w.detail('scale',[0,-1,0],[0,.14,0,3.24,3.12,.05,.08])
  const open=w.detail('open',[1.21,1.71,0],[.36,.44,0,2.91,3.5,-.17,.17])
  const outer=frosted(0xa6deff,.23),water=blue
  const r=1.21,y0=-1.054
  const bend=u=>[-r*Math.cos(Math.PI*u),y0-r*Math.sin(Math.PI*u),0]
  path(w.root,water,bend,.178,34)
  path(w.root,outer,bend,.237,34)
  const side=(p,sign)=>{
    const x=sign*r
    cyl(p,outer,.236,1.71-y0,x,(1.71+y0)/2,0,32,'y')
    for(const y of [1.71,y0])trim(p,steel,.232,.036,x,y,0).rotation.x=Math.PI/2
    const column=cyl(p,water,.178,1,x,0,0,28,'y')
    column.name='column'
    const ring=trim(p,brass,.221,.049,x,0,0)
    ring.rotation.x=Math.PI/2
    ring.name='level'
    const line=box(p,ivory,.83,.022,.031,sign*.619,0,0)
    return cm=>{
      ring.position.y=line.position.y=.175+.33*cm
      column.position.y=(ring.position.y+y0)/2
      column.scale.y=ring.position.y-y0
    }
  }
  const setLeft=side(gas,-1),setRight=side(open,1)
  const tube=u=>[-1.68+.47*Math.cos(u*Math.PI/2),1.71+.47*Math.sin(u*Math.PI/2),0]
  path(gas,outer,tube,.236,22)
  bar(gas,outer,.236,[-1.68,2.18,0],[-2.16,2.18,0])
  bead(gas,frosted(sky,.33),.59,-2.22,2.18,0,28)
  for(let i=0;i<7;i++)bead(gas,cyan,.069,-2.22+.314*Math.sin(i*2.4),2.18+(i-3)*.123,.111*Math.cos(i*3),10)
  box(scale,dark,.36,2.44,.14,0,.175,-.184)
  for(let i=-3;i<=3;i++)box(scale,ivory,i?.393:.589,.035,.054,0,.175+.33*i,.054)
  const bands=[]
  for(const s of [-1,1])for(let k=0;k<2;k++){
    const block=box(scale,brass,.207,.284,.102,0,.175+s*.33*(k+.5),-.042)
    block.name='reading'
    bands.push({block,k,s})
  }
  w.motion.push(t=>{
    const {left,right}=state(t)
    setLeft(left)
    setRight(right)
    for(const {block,k,s} of bands){
      const fraction=Math.max(0,Math.min(1,Math.abs(right)-k))
      block.visible=fraction>1e-6
      block.scale.y=Math.max(.001,fraction)
      block.position.y=.175+s*.33*(k+fraction/2)
    }
  })
  w.update()
  return w
}
