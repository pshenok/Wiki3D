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

// Probe the rendered string at its nodes and antinodes through one cycle.
{
  const {create}=await import('../docs/strings/index.js')
  const waves=create(),overviewStep=waves.interval
  for(const [i,[id,target]] of Object.entries(waves.targets).entries()){
    const n=i+1
    const nodes=target.getObjectsByProperty('name','node')
    const dots=target.getObjectsByProperty('name','antinode')
    assert.equal(nodes.length,n+1)
    assert.equal(dots.length,n)
    waves.update(0,id)
    near(waves.interval*n,overviewStep*4)
    const geometry=target.getObjectByName('string').geometry
    const {heightSegments:steps,radialSegments:sides}=geometry.parameters
    const p=geometry.attributes.position
    for(const [step,phase] of [1,0,-1,0,1].entries()){
      waves.update(waves.interval*step,id)
      for(let j=0;j<=2*n;j++){
        const marker=j%2?dots[(j-1)/2]:nodes[j/2]
        assert.ok(marker.visible)
        const u=j/(2*n),y=.86*phase*Math.sin(n*Math.PI*u)
        near(marker.position.x,2.58*u-1.29)
        near(marker.position.y,y)
        // Opposite vertices of a ring straddle the centerline.
        const a=Math.round((1-u)*steps)*(sides+1),b=a+sides/2
        near((p.getX(a)+p.getX(b))/2,marker.position.x,1e-6)
        near((p.getY(a)+p.getY(b))/2,y,1e-6)
      }
    }
    waves.update(0)
    near(waves.interval,overviewStep)
    assert.ok(dots.every(dot=>!dot.visible))
  }
}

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
