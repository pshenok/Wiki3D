import assert from 'node:assert/strict'
import {flight} from '../docs/ballarc/index.js'
import {create as circle} from '../docs/circular/index.js'
import {pairs} from '../docs/torque/index.js'
import {centers} from '../docs/collision/index.js'
import {drop} from '../docs/atwood/index.js'
import {radius,speed,phase} from '../docs/inertia/index.js'
import {pulse} from '../docs/pulses/index.js'
import {motion} from '../docs/seismic/index.js'
import {depth} from '../docs/tsunami/index.js'

const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`)
const disk=circle()
for(const [load,arm] of pairs)near(load*arm,3)
for(let i=0;i<=200;i++){
  const t=i/50,h=.0001
  const {x,y,vy}=flight(t)
  near(x,-flight(4-t).x)
  near(y,flight(4-t).y)
  near((flight(t+h).y-flight(t-h).y)/(2*h),vy)
  near(vy*vy+2*1.59*y,flight(0).vy**2)
  disk.update(2*t)
  const {velocity:v,inward:a}=disk.targets
  const dot=(g,r)=>-Math.sin(g.rotation.z)*r.x+Math.cos(g.rotation.z)*r.y
  near(Math.hypot(v.position.x,v.position.y),2.38)
  near(dot(v,v.position),0)
  near(dot(a,v.position),-2.38)
  near(drop(t/2)*4,drop(t))
  near(speed(t)*(1+2*radius(t)**2),4.3)
  const u=t*5+.01
  near((phase(u+.01)-phase(u-.01))/.02,speed(u),.001)
  for(const stick of [false,true]){
    const p=centers(t,stick)
    assert.ok(p[1]-p[0]>=1.68-1e-9)
    if(t===2)continue
    const next=centers(t+h,stick)
    const [a,b]=p.map((q,k)=>(next[k]-q)/h)
    near(a+b,1.32)
    near(a*a+b*b,1.32**2*(stick&&t>2?.5:1))
  }
  const [l,r]=pulse(x,3),[a1,b1]=pulse(x,9)
  near(l+r,2*l)
  near(a1+b1,0)
  near(motion(0,x,0,t)[1],0)
  near(motion(1,x,0,t)[0],0)
  assert.ok(Math.hypot(...motion(2,x,.8,t))<Math.hypot(...motion(2,x,0,t)))
  assert.ok(depth(x)>0 && depth(x+h)<=depth(x))
}
near(flight(2).vy,0)
near(pulse(0,3)[0],1)
near(depth(-3),2.25)
near(depth(4),.2)
console.log('Kinematics, balance, collisions, angular momentum and waves at 201 instants OK')

import {create as lunarCycle} from '../docs/moon/index.js'
{
  const cycle=lunarCycle()
  const moon=cycle.targets.phases
  // Keep the entire disk inside the Sunlight view as it crosses each edge.
  for(const aspect of [.6,1,1.18,1.9,2.5]){
    const {center,span,pitch,yaw}=cycle.view('sunlight',aspect)
    const halfWidth=span*Math.max(1,aspect)/2
    const halfHeight=span*Math.max(1,1/aspect)/2
    for(let i=0;i<64;i++){
      cycle.update(i*cycle.interval/8,'sunlight')
      const x=moon.position.x-center[0],z=moon.position.z-center[2]
      const horizontal=x*Math.cos(yaw)-z*Math.sin(yaw)
      const vertical=-center[1]*Math.cos(pitch)-Math.sin(pitch)*(x*Math.sin(yaw)+z*Math.cos(yaw))
      assert.ok(Math.abs(horizontal)+moon.scale.x<halfWidth,'Moon fits horizontally at '+aspect)
      assert.ok(vertical+moon.scale.y<.62*halfHeight,'Moon clears the top controls at '+aspect)
      assert.ok(moon.scale.y-vertical<.8*halfHeight,'Moon clears playback at '+aspect)
    }
  }
  const order=[5,6,7,0,1,2,3,4,5]
  near(cycle.interval*8,24)
  for(const [step,phase] of order.entries()){
    const time=step*cycle.interval
    cycle.update(time,'phases')
    assert.equal(cycle.status(time),phase)
    assert.equal(Math.round(100*cycle.illuminatedFraction(time)),[0,15,50,85,100,85,50,15][phase])
    near(cycle.illuminatedFraction(time)+cycle.illuminatedFraction(time+12),1)
    const {yaw}=cycle.view('phases')
    const radius=moon.position.length()
    near(Math.sin(yaw),-moon.position.x/radius)
    near(Math.cos(yaw),-moon.position.z/radius)
    near(moon.position.x/radius,Math.cos(phase*Math.PI/4))
    near(Math.cos(moon.children[0].rotation.y-yaw),0)
  }
  // The orange ring follows the previous position even across the phase seam.
  const trail=cycle.targets.orbit.getObjectByName('lastStep')
  const [arc,ring]=trail.children
  const {radius,arc:sweep}=arc.geometry.parameters
  near(sweep,Math.PI/4)
  cycle.update(0,'orbit')
  const prior=moon.position.clone()
  for(let i=1;i<=16;i++){
    cycle.update(i*cycle.interval,'orbit')
    assert.ok(trail.visible)
    near(ring.getWorldPosition(prior.clone()).distanceTo(prior),0)
    const end=prior.clone().set(radius*Math.cos(sweep),radius*Math.sin(sweep),0)
    near(arc.localToWorld(end).distanceTo(moon.position),0)
    prior.copy(moon.position)
  }
  for(const id of ['','sunlight','phases','earth']){
    cycle.update(0,id)
    assert.ok(!trail.visible)
  }
  // At new moon the incoming ray stops on the sunlit side. Check
  // grazing hits and misses as well as the eight paused positions.
  const rays=cycle.targets.sunlight.getObjectsByProperty('name','sunray')
  const arrows=cycle.targets.sunlight.getObjectsByProperty('name','incoming')
  assert.equal(arrows.length,7)
  assert.equal(rays.length,2*arrows.length)
  for(let i=0;i<=192;i++){
    cycle.update(i/8,'sunlight')
    for(const ray of rays){
      const end=ray.position.x-ray.scale.y/2
      near(ray.position.x+ray.scale.y/2,4.29)
      const dz=ray.position.z-moon.position.z
      // Some rays end before reaching the Moon, even on its sunward pass.
      const separation=Math.hypot(Math.max(0,end-moon.position.x),dz)
      assert.ok(separation>=moon.scale.x-1e-8)
      if(end>1.47+1e-8)near(separation,moon.scale.x)
      else near(end,1.47)
      const arrow=arrows.find(a=>a.position.z===ray.position.z)
      near(arrow.rotation.z,Math.PI/2)
      if(arrow.visible)assert.ok(arrow.position.x-arrow.geometry.parameters.height/2>=end-1e-8)
    }
  }
  // The same terrain turns from night to day over half an orbit.
  const {position,color}=moon.children[0].geometry.attributes
  cycle.update(9,'phases')
  const revision=color.version
  for(const id of ['orbit','sunlight','phases'])cycle.update(9,id)
  assert.equal(color.version,revision)
  const newMoon=color.array.slice()
  cycle.update(21,'phases')
  assert.equal(color.version,revision+1)
  for(let i=0;i<position.count;i++){
    const x=position.getX(i)
    if(Math.abs(x)<.2)continue
    const [day,night]=x>0?[newMoon[3*i],color.getX(i)]:[color.getX(i),newMoon[3*i]]
    assert.ok(night>0&&night<.02&&day>8*night,'Sun lights only the facing hemisphere')
  }
  cycle.update(33,'phases')
  assert.deepEqual(color.array,newMoon)
}
console.log('Lunar phase order, Earth-facing camera and sunlight OK')
