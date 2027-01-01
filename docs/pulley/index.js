// Two supporting runs. Distances are measured along the center of the rope.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,trim,annulus,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const ropeColor=paint(0xf6c37c,.08,.74),blue=paint(0x2468bd),red=paint(0xfe592f)
const ink=paint(0x172435,.46,.42),crate=paint(0xe59032,.09,.61)
const R=.921,Y=2.18,top=3.74,bottom=-.773
const arc=Math.PI*R
function sheave(parent,mat,fixed){
  const hub=group(parent)
  annulus(hub,dark,R-.192,R-.071,.343)
  for(const s of [-1,1]){
    annulus(hub,mat,R-.251,R+.033,.079,s*.156)
    trim(hub,steel,R-.028,.021,0,0,.201*s)
    trim(hub,light,R-.194,.017,0,0,.201*s)
  }
  circle(6,.451,(x,y,a,i)=>{
    box(hub,mat,.601,.163,.205,x,y,0).rotation.z=a
    cyl(hub,i?steel:brass,.049,.425,.828*Math.cos(a),.828*Math.sin(a),0,10)
  })
  cyl(hub,mat,.321,.446)
  cyl(hub,ink,.237,.471)
  const d=fixed?1:-1
  for(const s of [-1,1]){
    box(parent,steel,.229,1.329,.109,0,.63*d,.326*s)
    cyl(parent,steel,.236,.114,0,0,s*.326,24)
    box(parent,dark,.113,.92,.035,0,.729*d,.388*s)
  }
  cyl(parent,brass,.149,.925,0,0,0,6)
  cyl(parent,ink,.082,.945,0,0,0,6)
  box(parent,steel,.343,.172,.76,0,d*1.312,0)
  cyl(parent,dark,.101,.255,0,d*1.466,0,12,'y')
  return hub
}

function cargo(g){
  trim(g,steel,.177,.049,0,-1.71,0,24)
  for(const s of [-1,1])for(const side of [-1,1]){
    bar(g,ink,.032,[0,-1.81,0],[s*.83,-2.218,side*.497],8)
    cyl(g,steel,.076,.119,.832*s,-2.236,.488*side,10,'y')
  }
  box(g,crate,1.897,1.092,1.23,0,-2.81,0)
  for(let i=0;i<5;i++)box(g,brass,.317,.044,1.255,(i-2)*.358,-2.436+.027*(i%2),0)
  for(const s of [-1,1]){
    box(g,ink,.183,1.127,1.257,.627*s,-2.807,0)
    box(g,copper,1.972,.087,1.337,0,-2.81+.538*s,0)
    for(const d of [-1,1]){
      box(g,brass,.173,1.135,.054,s*.879,-2.81,d*.634)
      cyl(g,steel,.047,1.358,.629*s,-2.81+d*.39,0,8)
    }
  }
}

// Measure from the lowest crate position. One model unit is half the
// moving wheel's full travel. The grip travels four of these units.
const rate=.973,unit=.762
export const pullAt=t=>2*(1-Math.cos(rate*t))
// Each height occurs twice. Resume on the side of the cycle chosen
// by the most recent slider movement, including after a direction change.
export function pullTime(units,returning=false){
  const angle=Math.acos(1-units/2)
  return (returning?tau-angle:angle)/rate
}

const measuredPull=t=>Math.round(pullAt(t)*5)/5

// Arrows show the next motion. Bars measure distance from the start.
const lowering=(t,pull)=>pull===4||(pull>0&&t%(tau/rate)>Math.PI/rate)

// Visit whole units in both directions, including after a manual seek.
function nextStep(t){
  const pull=measuredPull(t)
  if(!lowering(t,pull))return pullTime(Math.floor(pull)+1)
  return pullTime(Math.ceil(pull)-1,true)
}

function articleDiagram(article,id,refresh){
  if(article.classList.contains('guided'))return
  const panel=document.createElement('section')
  panel.className='pulley-travel'
  if(id==='fixed')panel.classList.add('fixed-wheel')
  panel.innerHTML=`<div><em>Grip</em><i></i><b></b></div><div><em>Crate</em><i></i><b></b></div>
    <input type="range" min="0" max="4" step="0.2" aria-label="Pull the grip down in model units">
    <span></span>`
  article.querySelector('.latin').after(panel)
  const slider=panel.querySelector('input'),hint=panel.lastElementChild
  const labels=panel.querySelectorAll('em')
  const values=panel.querySelectorAll('b'),bars=panel.querySelectorAll('i')
  // Pause at the actual frame on contact. Snapping to the rounded
  // reading here would move the crate even before the thumb moves.
  let time=0,last,wasReturning
  const pause=()=>refresh(true,time)
  slider.onpointerdown=pause
  slider.onkeydown=e=>{
    if(['Home','End','PageUp','PageDown'].includes(e.key)||e.key.startsWith('Arrow'))pause()
  }
  slider.oninput=()=>{
    const value=slider.valueAsNumber
    const previous=measuredPull(time)
    if(value!==previous)time=pullTime(value,value<previous)
    pause()
  }
  return t=>{
    time=t
    const pull=measuredPull(t)
    const returning=lowering(t,pull)
    if(last===pull&&wasReturning===returning)return
    // At either turning point the grip and the crate are at rest.
    if(pull===0||pull===4){
      labels[0].textContent='Grip'
      labels[1].textContent='Crate'
    }else if(wasReturning!==returning||last===0||last===4){
      labels[0].textContent=returning?'Grip ↑':'Grip ↓'
      labels[1].textContent=returning?'Crate ↓':'Crate ↑'
    }
    wasReturning=returning
    last=pull
    slider.value=pull
    const lift=pull/2
    for(const [i,n] of [pull,lift].entries()){
      values[i].textContent=n.toFixed(1)
      bars[i].style.width=n*25+'%'
    }
    const units=n=>n+(n===1?' unit':' units')
    slider.setAttribute('aria-valuetext','Grip down '+units(pull)+', crate up '+units(lift)+
      (returning?'. Next the crate falls.':'. Next the crate rises.'))
    if(id==='fixed'){
      hint.textContent=pull===0?'Pull down. Which way does the other side go?':
        pull===4?'The wheel turned. Its axle stayed still.':
        returning?'Grip side up, other side down.':'Grip side down, other side up.'
      return
    }
    hint.textContent=pull===0?'Pull down 4 units. How far will the crate rise?':
      pull===4?'Crate up 2 units. Each strand shortened by 2.':
      returning?'Let the grip rise. The crate falls half as far.':
      'Each half shows how much one strand shortens.'
  }
}

export function create(){
  const root=new T.Group()
  const fixed=group(root,[.439,.674,.196],R,Y)
  const moving=group(root,[-.732,-.42,.167],-R,bottom)
  const rope=group(root,[2*R,.002,.046]),load=group(root,[0,-2.86,.614],-R,bottom)
  const a=sheave(fixed,blue,true),b=sheave(moving,red,false)
  cargo(load)
  box(fixed,dark,5.077,.334,.297,-R,1.705,0)
  for(const s of [-1,1]){
    box(fixed,blue,5.16,.088,.84,-R,1.704+s*.163,0)
    box(fixed,dark,.543,.136,.644,-R+s*2.135,1.972,0)
    cyl(fixed,steel,.088,.323,-R+s*2.195,1.704,0,6)
  }
  cyl(fixed,steel,.174,.243,-3*R,1.477,0,10,'y')
  cyl(fixed,dark,.118,.276,-3*R,1.306,0,10,'y')
  const leg=[-2*R,0,2*R].map(x=>cyl(rope,ropeColor,.072,1,x,0,0,12,'y'))
  mesh(rope,ropeColor,new T.TorusGeometry(R,.072,10,44,Math.PI),R,Y,0)
  const bend=mesh(rope,ropeColor,new T.TorusGeometry(R,.072,10,44,Math.PI),-R,bottom,0)
  bend.rotation.z=Math.PI
  const handle=group(rope,null,2*R,0,0)
  cyl(handle,red,.113,.711,0,.13,0,12,'y')
  for(const s of [-1,1])cyl(handle,dark,.158,.107,0,.137+s*.367,0,16,'y')
  // Leave room for the top of the grip below the fixed wheel.
  const gripOrigin=-.52
  const L=top-2*bottom+2*arc+2*Y-gripOrigin
  const stripes=Array.from({length:17},(_,i)=>cyl(rope,i===8?red:ink,.077,.068,0,0,0,12,'y'))
  // The two sides of the blue wheel carry the same rope in opposite
  // directions. Keep the arrows beside the strands so the bands stay visible.
  const arrows=group(root)
  arrows.name='Fixed pulley rope directions'
  const cyan=paint(0x65efff,0,.6)
  for(const x of [-.33,2*R+.33]){
    const arrow=group(arrows,null,x,Y-.49,0)
    cyl(arrow,cyan,.045,.49,0,-.11,0,12,'y')
    cyl(arrow,cyan,.15,.26,0,.23,0,16,'y',0)
  }
  function update(t=0,id=''){
    const pull=measuredPull(t)
    arrows.visible=id==='fixed'&&pull>0&&pull<4
    if(arrows.visible){
      const returning=lowering(t,pull)
      arrows.children[0].rotation.z=returning?Math.PI:0
      arrows.children[1].rotation.z=returning?0:Math.PI
    }
    const shift=.077+unit*(pullAt(t)/2-1)
    const y=bottom+shift,end=gripOrigin-2*shift
    moving.position.y=load.position.y=bend.position.y=y
    handle.position.y=end
    b.rotation.z=shift/R
    a.rotation.z=-2*shift/R
    const spans=[[y,top],[y,Y],[end,Y]]
    leg.forEach((k,i)=>{
      const [low,high]=spans[i]
      k.position.y=(low+high)*.5
      k.scale.y=high-low
    })
    rope.userData.anchor=[2*R,end+.257,.084]
    // Each stripe has a fixed distance from the tied end, including bends.
    stripes.forEach((k,i)=>{
      let s=.583+(L-1.16)*i/(stripes.length-1)
      let x,h,angle=0
      if(s<top-y){x=-2*R;h=top-s}
      else if((s-=top-y)<arc){
        angle=s/R
        x=-R-R*Math.cos(angle);h=y-R*Math.sin(angle)
      }else if((s-=arc)<Y-y){x=0;h=y+s}
      else if((s-=Y-y)<arc){
        angle=-s/R
        x=R-R*Math.cos(angle);h=Y-R*Math.sin(angle)
      }else{x=2*R;h=Y-(s-arc)}
      k.position.set(x,h,0)
      k.rotation.z=angle
    })
  }
  function view(id,aspect=1){
    const y=bottom+.077
    if(id==='fixed')return {center:[R,Y+.313,0],span:3.84,yaw:.34,pitch:.235}
    if(id==='moving')return {center:[-R,y-.179,0],span:4.7,yaw:-.291,pitch:.103}
    // Follow the entire rope and the crate it lifts, including at rest.
    if(id==='rope')return {center:[.047,-.24,0],span:10.5*Math.min(1,Math.max(.64,aspect)),yaw:.09,pitch:.127}
    // Keep both ends of the experiment in frame, from the highest
    // grip to the lowest crate, so their opposite motion is visible.
    if(id==='load')return {center:[0,-1.82,0],span:6.85,yaw:.36,pitch:.18}
    return {center:[0,-.241,0],span:Math.max(5.975,10.625*Math.min(1,aspect)),yaw:.297,pitch:.136}
  }
  update()
  return {root,targets:{fixed,moving,rope,load},update,view,interval:Math.PI/(4*rate),nextStep,articleDiagram}
}
