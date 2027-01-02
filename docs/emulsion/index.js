import {group,bar,bead,box,sky,frosted} from '../lib/forms.js'
import {steel,brass,dark,cyl,trim} from '../gears/parts.js'
import {ivory,cyan} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

// At fixed density difference and viscosity, Stokes rise speed is
// proportional to radius squared. Stop at the finish mark before replay.
const step=2,limit=1.351
export function state(k,t){
  const r=k?.18:.36,count=k?8:1
  const speed=2*limit/step*(r/.36)**2
  const y=Math.min(limit,-limit+speed*(t%(step*5)))
  return {r,count,speed,y}
}

export function create(){
  const w=exhibit([0,0,0,8.253,4.86,.096,.129])
  w.interval=step
  const a=w.detail('large',[-3.377,-1.991,.233],[-1.479,0,0,5.476,4.858,.114,.158])
  const b=w.detail('small',[.87,2.078,-.319],[-1.479,0,0,5.476,4.858,.096,.21])
  const surface=w.detail('coating',[2.772,1.154,.045],[2.683,0,0,3.882,3.357,.381,.207])
  const shell=frosted(sky,.293)
  for(const [k,p] of [a,b].entries()){
    const x=k?-.189:-2.802
    const vessel=group(p,null,x,0,0)
    cyl(vessel,shell,1.106,3.776,0,0,0,44,'y')
    cyl(vessel,frosted(0x65d5e8,.366),1.104,.039,0,1.869,0,44,'y')
    cyl(vessel,dark,1.168,.17,0,-1.991,0,44,'y')
    trim(vessel,steel,1.105,.065,0,2.078,0).rotation.x=Math.PI/2
    for(const d of [-1,1]){
      bar(vessel,steel,.032,[d*1.106,-1.969,0],[d*1.106,2.075,0])
      for(let n=0;n<=4;n++){
        const y=limit*(n/2-1)
        box(vessel,n===0||n===4?ivory:steel,n===0||n===4?.31:.155,.048,.076,d*.997,y,.371)
      }
    }
    const {r,count}=state(k,0)
    const sample=group(vessel)
    sample.name=k?'small':'large'
    for(let j=0;j<count;j++){
      const dx=k?(j%4-1.5)*.464:0,dy=k?(j<4?-.223:.223):0
      bead(sample,brass,r,dx,dy,k?.184*(j%2?1:-1):0,20)
    }
    w.motion.push((t,focus)=>{
      sample.position.y=state(k,t).y
      vessel.visible=focus!=='coating'
    })
  }
  const inset=group(surface,null,2.683,0,0)
  const drop=group(inset)
  drop.name='detail'
  bead(drop,frosted(0xffb530,.831),.908,0,0,0,32)
  for(const [latitude,n] of [[0,12],[-.655,9],[.655,9],[-1.24,4],[1.24,4]]){
    for(let j=0;j<n;j++){
      const theta=j*2*Math.PI/n+latitude*.548
      const d=[Math.cos(latitude)*Math.cos(theta),Math.cos(latitude)*Math.sin(theta),Math.sin(latitude)]
      const at=r=>d.map(c=>r*c)
      const m=bar(drop,ivory,.04,at(.665),at(1.173),8)
      m.name='tail'
      bead(drop,cyan,.107,...at(1.173),14).name='head'
    }
  }
  w.motion.push((t,focus)=>{
    inset.visible=!focus||focus==='coating'
    drop.rotation.y=t*Math.PI/5
    drop.rotation.x=.19
  })
  w.update()
  return w
}
