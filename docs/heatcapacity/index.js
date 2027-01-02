import {group,bar,bead,box,sky,frosted} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,red} from '../lib/kinetics.js'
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

const step=2
// Q in J, mass in kg, specific heat in J/(kg K). Each dial reads a rise.
export function state(k,t){
  const units=Math.floor(t/step)%5,energy=5000*units
  const mass=k===2?2:1,c=k===0?452:4186
  return {units,energy,mass,c,rise:energy/(mass*c)}
}

export function create(){
  const w=exhibit([0,.3,0,7.45,4.86,.07,.125])
  w.interval=step
  for(const [k,id] of ['iron','water','double'].entries()){
    const x=(k-1)*2.48
    const p=w.detail(id,[x,k===1?-1.63:2.39,.54],[k===2?1.25:-1.25,.3,0,5.01,4.84,.04,.115])
    const g=group(p,null,x,0,0)
    box(g,dark,2.18,.465,1.79,0,-1.5,0)
    const lights=Array.from({length:4},(_,i)=>{
      const m=bead(g,steel,.107,(i-1.5)*.403,-1.51,.902,14)
      m.name='energy'+i
      return m
    })
    cyl(g,steel,.953,.115,0,-1.205,0,42,'y')
    if(k===0)box(g,steel,1.08,.858,1.04,0,-.721,0)
    else{
      cyl(g,frosted(0xbbdfff,.136),.918,2.05,0,-.119,0,48,'y')
      trim(g,steel,.92,.044,0,.91,0).rotation.x=Math.PI/2
      const h=.888*state(k,0).mass
      const fill=cyl(g,frosted(sky,.56),.901,h,0,-1.147+h/2,0,48,'y')
      fill.name='water'
      for(let i=1;i<=4;i++)bar(g,ivory,.023,[.6,-1.147+.444*i,.717],[.74,-1.147+.444*i,.55],8)
    }
    bar(g,steel,.056,[0,-1.145,-.89],[0,1.935,-.89])
    bar(g,steel,.065,[0,1.935,-.89],[0,1.935,.28])
    const show=dial(g,0,1.935,.687,10)
    w.motion.push(t=>{
      const s=state(k,t)
      show(s.rise/50)
      lights.forEach((m,i)=>m.material=i<s.units?brass:steel)
    })
  }
  w.update()
  return w
}
