import {group,bar,bead,box,frosted,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red,blue,cyan,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

const fusion=333,boil=2256,heating=418.6,total=fusion+heating+boil
// Constant power. Each 18-second demonstration uses a fresh kilogram.
export function state(t){
  const q=total*(t%18)/18
  const ice=Math.max(0,1-q/fusion),steam=Math.max(0,(q-fusion-heating)/boil)
  const water=1-ice-steam
  const degrees=100*Math.max(0,Math.min(1,(q-fusion)/heating))
  return {q,ice,steam,water,degrees}
}
const chart=(q,T)=>[-3.37+3.85*q/total,-1.12+2.34*T/100,.14]
export function create(){
  const w=exhibit([0,.12,0,7.86,4.58,.05,.117])
  w.interval=1
  const melting=w.detail('melting',[-3.12,-1.28,.14],[0,.13,0,7.74,4.46,.045,.04])
  const warming=w.detail('warming',[2.33,2.17,.49],[-.02,.16,0,7.78,4.51,.04,.06])
  const boiling=w.detail('boiling',chart(2590,100),[.54,.14,0,6.78,4.38,.06,.05])
  box(warming,dark,4.66,3.54,.17,-1.495,.03,-.028)
  const origin=[-3.56,-1.419,.12]
  arrow(warming,steel,2.98,.034).position.set(...origin)
  const heat=arrow(melting,red,4.16,.034)
  heat.position.set(...origin)
  heat.rotation.z=-Math.PI/2
  bar(melting,ivory,.057,chart(0,0),chart(fusion,0))
  bar(warming,blue,.057,chart(fusion,0),chart(fusion+heating,100))
  bar(boiling,cyan,.057,chart(fusion+heating,100),chart(total,100))
  const point=bead(w.root,brass,.142,0,0,0)
  point.name='energy'
  const g=group(boiling,null,2.33,0,0)
  cyl(g,dark,1.135,.16,0,-1.795,0,44,'y')
  for(const r of [.62,.969])trim(g,red,r,.078,0,-1.62,0).rotation.x=Math.PI/2
  cyl(g,steel,1.1,.102,0,-1.49,0,48,'y')
  cyl(g,frosted(0xa6dcff,.117),1.065,2.35,0,-.26,0,48,'y')
  trim(g,steel,1.064,.044,0,.92,0).rotation.x=Math.PI/2
  const ice=cyl(melting,ivory,1.003,1,2.33,0,0,36,'y')
  const liquid=cyl(warming,frosted(sky,.61),1.04,1,2.33,0,0,40,'y')
  ice.name='ice'
  liquid.name='water'
  const show=dial(warming,2.33,1.766,.547,10)
  const bubbles=Array.from({length:14},()=>bead(g,ivory,.085,0,0,0,12))
  w.motion.push(t=>{
    const s=state(t)
    show(s.degrees/100)
    point.position.set(...chart(s.q,s.degrees))
    point.position.z=.215
    const level=1.84*s.water
    liquid.scale.y=Math.max(.0001,level)
    liquid.visible=s.water>0
    liquid.position.y=-1.44+level/2
    ice.visible=s.ice>0
    ice.scale.y=Math.max(.0001,1.84*s.ice)
    ice.position.y=-1.44+level+.92*s.ice
    bubbles.forEach((m,i)=>{
      const f=(t*.78+i*.32)%1
      m.visible=s.steam>0&&level>.035
      m.scale.setScalar(Math.min(1,level*2.9)*Math.sin(Math.PI*f))
      m.position.set(.76*Math.sin(2.39*i),-1.44+level*f,.58*Math.cos(2.39*i))
    })
  })
  w.update()
  return w
}
