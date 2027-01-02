import {group,bar,bead,box,surface,sky,frosted} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {ivory,cyan,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=4,end=3.52,neck=.9
// Compare the *liquid-only* pressure estimate with saturation at 20 °C.
// Neither the flow field nor the pressure calculation resolves two phases.
const pv=2.34,density=998,entry=25
export function state(t,x){
  const u=Math.max(0,Math.min(1,Math.abs(x)-neck))
  const area=.75-.25*Math.cos(Math.PI*u)
  const inlet=Math.floor(t/step)%2?2:4,speed=inlet/area
  const estimate=entry-density*(speed**2-inlet**2)/2000
  const volume=Math.sign(x)*(.5*Math.min(Math.abs(x),neck)+.75*u-.25*Math.sin(Math.PI*u)/Math.PI+Math.max(0,Math.abs(x)-neck-1))
  return {inlet,area,speed,estimate,volume,risk:estimate<=pv}
}
const capacity=2*state(0,end).volume
function along(t,i,n){
  const q=t%(2*step)
  const distance=.38*(Math.floor(t/(2*step))*6*step+4*Math.min(q,step)+2*Math.max(0,q-step))
  const v=(distance+capacity*i/n)%capacity-capacity/2
  let a=-end,b=end
  for(let k=0;k<24;k++){
    const x=(a+b)/2
    if(state(t,x).volume<v)a=x
    else b=x
  }
  return (a+b)/2
}

export function create(){
  const w=exhibit([0,.07,0,7.76,4.16,.055,.19])
  w.interval=step
  const inlet=w.detail('inlet',[-2.78,1.57,0],[-.89,.47,0,5.95,3.69,.08,.16])
  const pocket=w.detail('pocket',[0,1.22,0],[.05,.66,0,4.93,2.8,.06,.12])
  const collapse=w.detail('collapse',[1.68,-1.52,.45],[1.24,0,0,4.85,4.18,-.09,.23])
  const y=.82,glass=frosted(sky,.25)
  const path=(x,r,a)=>[x,y+r*Math.sin(a),r*Math.cos(a)]
  for(const [p,a,b] of [[inlet,-end,-neck],[pocket,-neck,neck],[collapse,neck,end]]){
    surface(p,glass,(q,v)=>{
      const x=a+(b-a)*q
      return path(x,.77*Math.sqrt(state(0,x).area),2*Math.PI*v)
    },32,32)
    for(const x of [a,b])if(Math.abs(x)===end||p===pocket){
      const edge=trim(p,Math.abs(x)===end?steel:brass,.77*Math.sqrt(state(0,x).area),.057,x,y,0)
      edge.rotation.y=Math.PI/2
    }
  }
  const direction=arrow(inlet,brass,1.98,.095)
  direction.rotation.z=-Math.PI/2
  direction.position.set(-3.27,-.55,0)
  direction.name='speed'
  const markers=Array.from({length:21},()=>bead(w.root,cyan,.081,0,y+.28,0,12))
  const vapor=group(pocket)
  vapor.name='vapor'
  const bubbles=Array.from({length:48},()=>bead(vapor,ivory,.118,0,0,0,12))
  // A magnified wall and one collapse sequence, below the recovery region.
  const wall=group(collapse,null,1.16,-1.5,0)
  box(wall,dark,3.3,.24,1.39,0,-.12,0)
  box(wall,steel,3.25,.065,1.35,0,.03,0)
  for(let j=0;j<12;j++){
    const x=.72+.71*Math.sin(j*3.48),z=.46*Math.cos(2.4*j)
    const r=.055+.025*(j%3)
    cyl(wall,dark,r,.018,x,.067,z,14,'y')
    trim(wall,steel,r,.018,x,.08,z).rotation.x=Math.PI/2
  }
  const zoom=group(wall)
  const bubble=bead(zoom,ivory,.44,-.49,.62,0)
  bubble.name='cavity'
  const rings=[0,1].map(()=>trim(zoom,brass,.7,.026,-.49,.5,0))
  bar(collapse,steel,.019,[1.18,.29,0],[1.18,-.11,0])
  w.motion.push(t=>{
    const s=state(t,0)
    direction.scale.y=s.inlet/4
    markers.forEach((m,i)=>m.position.x=along(t,i,markers.length))
    vapor.visible=zoom.visible=s.risk
    bubbles.forEach((m,i)=>{
      const x=along(t,i,bubbles.length)
      const grow=Math.min(1,(x+1)*2.3),shrink=Math.min(1,(1.41-x)*4)
      m.visible=x>=-1&&x<1.41
      m.scale.setScalar(Math.max(.001,Math.min(grow,shrink))*(.6+.22*(i%3)))
      m.position.set(x,y-.2+.14*Math.sin(2.4*i),.26*Math.cos(1.73*i))
    })
    const q=(t/2+.22)%1
    bubble.scale.setScalar(Math.max(.001,Math.min(1,6*q,(.71-q)*6)))
    bubble.visible=q<.71
    rings.forEach((r,i)=>{
      const f=(q-.705-i*.06)*4.5
      r.visible=f>0&&f<1
      r.scale.setScalar(Math.max(.001,f))
    })
  })
  w.update()
  return w
}
