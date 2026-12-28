import * as T from '../lib/three.module.min.js'
import {group,cyl,bar,bead,paint,plate,steel,dark,charcoal,brass,teal} from '../gears/parts.js'

const chrome=paint(0xc4e1f3,.88,.128),gold=paint(0xffb948,.71,.17)
const cord=paint(0x96bee2,.4,.42)
const length=3.31, height=2.12, radius=.496
const amplitude=.76

// One quarter of a large-angle pendulum orbit. Integrate in natural time
// sqrt(L/g) and use symmetry to reverse the swing at each ideal impact.
const step=.002
function trajectory(){
  let angle=amplitude, speed=0
  const samples=[angle]
  while(angle>0){
    speed-=Math.sin(angle)*step*.5
    angle+=speed*step
    speed-=Math.sin(angle)*step*.5
    samples.push(angle)
  }
  const last=samples.length-1
  const quarter=last+samples[last]/(samples[last-1]-samples[last])
  // Playback uses 1.7 natural time units per second.
  const interval=step*quarter/1.7/2
  function angleAt(t){
    const phase=(t/(2*interval))%4
    const x=Math.min(Math.abs(phase-2),Math.abs(phase-4),phase)*quarter
    const n=Math.floor(x)
    const value=samples[n]+(x-n)*(samples[n+1]-samples[n])
    return (phase<1||phase>=3)?-value:value
  }
  return {angleAt,interval}
}

// Potential energy is proportional to height above the lowest point.
// Each lifted ball follows the same arc, so mass and count cancel in the
// fraction. Treat impact as instantaneous, with no compression interval.
export function potentialShare(angle){
  return (1-Math.cos(angle))/(1-Math.cos(amplitude))
}

function deck(parent,m,w,d,h,y,r){
  const s=new T.Shape()
  const x=w/2,z=d/2
  s.moveTo(-x+r,-z)
  s.lineTo(x-r,-z)
  s.quadraticCurveTo(x,-z,x,-z+r)
  s.lineTo(x,z-r)
  s.quadraticCurveTo(x,z,x-r,z)
  s.lineTo(-x+r,z)
  s.quadraticCurveTo(-x,z,-x,z-r)
  s.lineTo(-x,-z+r)
  s.quadraticCurveTo(-x,-z,-x+r,-z)
  const obj=plate(parent,m,s,h,0,0,0,.017)
  obj.position.set(0,y,0)
  obj.rotation.x=Math.PI/2
}

export function create(){
  const root=new T.Group(),frame=group(root,[-3.04,1.48,1.2])
  const balls=group(root,[0,height-length,0])
  const strings=group(root,[radius*2,height-1.24,.72])
  const {angleAt,interval}=trajectory()
  let count=1
  deck(frame,charcoal,6.89,3.41,.28,-2.05,.27)
  deck(frame,teal,6.84,3.36,.068,-1.91,.27)
  deck(frame,dark,6.84,3.36,.119,-1.84,.27)
  deck(frame,paint(0x345370),6.44,2.97,.044,-1.77,.23)
  for(const z of [-1.2,1.2]){
    // Each rail is made of two pillars, two radiused elbows and a crossbar.
    bar(frame,steel,.085,[-2.75,height,z],[2.75,height,z],20)
    for(const side of [-1,1]){
      const x=side*3.04
      bar(frame,steel,.085,[x,-1.64,z],[x,height-.29,z],20)
      const elbow=new T.TorusGeometry(.29,.085,12,14,Math.PI/2)
      const curve=new T.Mesh(elbow,steel)
      curve.rotation.z=side===1?0:Math.PI/2
      curve.position.set(2.75*side,height-.29,z)
      frame.add(curve)
      cyl(frame,charcoal,.17,.14,x,-2.21,z,24,'y')
      cyl(frame,brass,.172,.12,x,-1.675,z,32,'y')
      cyl(frame,steel,.115,.16,x,-1.56,z,24,'y')
      cyl(frame,teal,.11,.13,side*2.67,height,z,24,'x')
    }
  }
  const pendula=[]
  for(let i=-2;i<=2;i++){
    const x=radius*2*i
    const sphere=group(balls,null,x,height,0)
    const line=group(strings,null,x,height,0)
    const m=Math.abs(i)===2?gold:chrome
    bead(sphere,m,radius,0,-length,0,44)
    cyl(sphere,dark,.081,.075,0,-length+radius,0,16,'y')
    bead(sphere,brass,.072,0,-length+radius+.046,0,12)
    for(const side of [-1,1]){
      const z=side*1.2
      cyl(frame,charcoal,.127,.207,x,height,z,20,'x')
      cyl(frame,brass,.131,.104,x,height,z,20,'x')
      bar(line,cord,.016,[0,0,z],[0,-length+radius+.064,0],8)
    }
    pendula.push({sphere,line})
  }
  function update(t=0){
    const a=angleAt(t)
    for(let i=0;i<5;i++){
      const swing=i<count?Math.min(0,a):i>=5-count?Math.max(0,a):0
      const {sphere,line}=pendula[i]
      sphere.rotation.z=line.rotation.z=swing
    }
  }
  function view(id,aspect=1){
    if(id==='strings')return {center:[.63,.62,0],span:4.28,yaw:1.04,pitch:.09}
    if(id==='frame')return {center:[0,.1,0],span:8.16,yaw:.6,pitch:.42}
    // Keep the outgoing pair below the zoom controls on short phone views.
    if(id==='balls')return {center:[0,aspect>1.5?.48:-.78,0],span:Math.max(5.9,9.85/Math.max(1,aspect)),yaw:.08,pitch:.06}
    return {center:[0,-.07,0],span:Math.max(6.35,10.15/Math.max(1,aspect)),yaw:.36,pitch:.237}
  }
  function release(n){
    count=n===2?2:1
  }
  function articleDiagram(article,id,refresh){
    if(id!=='balls'||article.classList.contains('guided')){
      release(1)
      return
    }
    const panel=document.createElement('div')
    panel.className='cradle-comparison'
    panel.innerHTML=`<div role="group" aria-label="Choose how many balls to lift and pause">
      <button>Lift one</button><button>Lift two</button>
    </div>
    <section class="cradle-energy" aria-label="Share of mechanical energy">
      <b>Potential <i></i></b><b>Kinetic <i></i></b>
      <div aria-hidden="true"><em></em></div>
    </section>
    <span></span>`
    article.querySelector('.latin').after(panel)
    const choices=panel.querySelectorAll('button')
    const hint=panel.querySelector('span')
    const [potential,kinetic]=panel.querySelectorAll('i')
    const bar=panel.querySelector('em')
    let previous
    function select(n){
      release(n)
      choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i+1===count)))
    }
    select(count)
    choices.forEach((button,i)=>button.onclick=()=>{
      select(i+1)
      refresh(true,0)
    })
    return (t,shown,playing)=>{
      const share=Math.round(potentialShare(angleAt(t))*100)
      if(share!==previous){
        previous=share
        potential.textContent=share+'%'
        kinetic.textContent=(100-share)+'%'
        bar.style.transform='scaleX('+share/100+')'
      }
      const phase=(t/interval)%8
      const pair=count===2
      let text
      if(playing)text=pair?'Watch the silver ball next to each gold one. Both swing out together.':'Watch the gold balls take turns swinging out.'
      else if(phase<.01||phase>7.99)text='How many balls will rise at the other end? Press Step to find out.'
      else if(Math.abs(phase-2)<.01||Math.abs(phase-6)<.01)text='Impact! A push travels through the touching balls.'
      else if(phase<2||(phase>4.01&&phase<6))text=pair?'Two balls fall together and pick up speed.':'One ball falls and picks up speed.'
      else text=pair?'Two balls swing out to the same height as the pair you lifted.':'One ball swings out to the same height as the one you lifted.'
      if(hint.textContent!==text)hint.textContent=text
    }
  }
  update()
  return {root,targets:{balls,strings,frame},update,view,interval,release,articleDiagram}
}
