import assert from 'node:assert/strict'
import {flight} from '../docs/ballarc/index.js'
import {create as circle} from '../docs/circular/index.js'
import {pairs} from '../docs/torque/index.js'
import {centers} from '../docs/collision/index.js'
import {drop} from '../docs/atwood/index.js'
import {radius,speed,phase} from '../docs/inertia/index.js'
import {pulse,create as pulses} from '../docs/pulses/index.js'
import {motion,create as seismic} from '../docs/seismic/index.js'
import {depth,arrival,create as tsunami} from '../docs/tsunami/index.js'

const near=(a,b,tolerance=1e-8)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`)

// Each step moves the traveling wave one ruler division. The bead
// stays at x=0 and both ends of the bracket sit over actual crests.
{
  const {create}=await import('../docs/waves/index.js')
  const scene=create()
  const {wave,amplitude,wavelength,particle}=scene.targets
  const bead=particle.getObjectByName('bead')
  const geometry=wave.getObjectByName('string').geometry
  const {heightSegments:segments,radialSegments:sides,height:length}=geometry.parameters
  const p=geometry.attributes.position
  function displacement(x){
    const i=Math.round((.5-x/length)*segments)*(sides+1)
    return (p.getY(i)+p.getY(i+sides/2))/2
  }
  for(let step=0;step<=8;step++){
    scene.update(step*scene.interval,'wavelength')
    const x=wavelength.position.x
    near(amplitude.position.x,x)
    near(displacement(x),1.19,1e-6)
    near(displacement(x+3.6),1.19,1e-6)
    near(displacement(-1.8+step*.45),1.19,1e-6)
    assert.ok(wavelength.visible&&!amplitude.visible&&!particle.visible)
    scene.update(step*scene.interval,'particle')
    assert.ok(!wavelength.visible&&!amplitude.visible&&particle.visible)
    near(bead.position.x,0)
    near(bead.position.y,displacement(0),1e-6)
    near(bead.position.y,-1.19*Math.cos(step*Math.PI/4))
  }
}

// Track the rendered crest across continuous patches, including the
// shallow shelf where it slows down and rises above the still-water line.
{
  const scene=tsunami()
  const patches=scene.root.getObjectsByProperty('name','water')
  const bed=scene.root.getObjectByName('uplift')
  const rest=scene.root.getObjectByName('stillWater')
  assert.equal(patches.length,3)
  for(const x of [-3,-.4,1.2,3.7]){
    const h=1e-5
    near((arrival(x+h)-arrival(x-h))/(2*h),1/Math.sqrt(depth(x)))
  }
  const crests=[]
  for(let step=0;step<=12;step++){
    scene.update(step*scene.interval,'ocean')
    assert.ok(rest.visible)
    const profile=new Map()
    for(const patch of patches){
      const p=patch.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        const x=+(p.getX(i)+patch.position.x).toFixed(5)
        const y=p.getY(i)
        profile.set(x,Math.max(profile.get(x)??-Infinity,y))
      }
    }
    const crest=[...profile].sort((a,b)=>b[1]-a[1])[0]
    crests.push(crest)
    if(step===0||step===12)near(crest[1],0)
    if(step===1){
      near(bed.position.y,.25)
      assert.ok(crest[0]<-2.72)
    }
  }
  assert.ok(crests[10][1]>crests[2][1]*1.5)
  assert.ok(crests[10][0]-crests[9][0]<crests[3][0]-crests[2][0])
  scene.update(0)
  assert.ok(!rest.visible)
  near(bed.position.y,0)
}

// Each seismic close-up follows a real block for eight equal time steps.
{
  const scene=seismic()
  const overviewStep=scene.interval
  for(const [mode,[id,g]] of Object.entries(scene.targets).entries()){
    const dot=g.getObjectByName('sample')
    const blocks=g.children.filter(child=>child.isMesh)
    const levels=mode===2?3:1
    assert.equal(blocks.length,18*levels)
    scene.update(0,id)
    const step=scene.interval
    const initial=dot.position.clone()
    for(let i=0;i<=8;i++){
      const t=step*i
      scene.update(t,id)
      assert.deepEqual(Object.values(scene.targets).filter(o=>o.visible),[g])
      assert.ok(g.getObjectByName('guides').visible)
      for(let level=0;level<levels;level++){
        const block=blocks[9*levels+level]
        const [dx,dy]=motion(mode,.463/2,level*.43,t)
        near(block.position.x,.463/2+dx)
        near(block.position.y,2.38*(1-mode)+.43-level*.43+dy)
        if(level===0){
          near(dot.position.x,dx)
          near(dot.position.y,dy)
          near(g.userData.anchor[0],block.position.x)
          near(g.userData.anchor[1],block.position.y)
        }
      }
      if(i===4)assert.ok(dot.position.distanceTo(initial)>.2)
    }
    near(dot.position.distanceTo(initial),0)
    scene.update(8*step)
    near(scene.interval,overviewStep)
    assert.ok(Object.values(scene.targets).every(o=>o.visible&&!o.getObjectByName('guides').visible))
  }
}

// Compare the actual curves at all 97 horizontal samples, including both
// exact overlaps and the two passes through the edge of the frame.
{
  const waves=pulses(),rows=Object.values(waves.targets)
  const dots=rows.map(row=>row.getObjectByName('sample'))
  const curves=rows.map(row=>row.getObjectByName('pulse').geometry)
  const {heightSegments:steps,radialSegments:sides}=curves[0].parameters
  for(let i=0;i<=32;i++){
    const t=i*waves.interval
    waves.update(t,'sum')
    for(let j=0;j<=steps;j++){
      const a=j*(sides+1),b=a+sides/2
      const [right,left]=pulse(8.68*(.5-j/steps),t+1.5)
      const values=[right,left,right+left]
      curves.forEach(({attributes:{position:p}},k)=>{
        const y=(p.getY(a)+p.getY(b))/2
        near(y,.803*values[k],1e-6)
        if(j===steps/2)near(dots[k].position.y,y,1e-6)
        if(k===2&&i===20)near(y,0)
      })
    }
    if(i===4)near(dots[2].position.y,2*.803)
  }
  for(const id of ['left','right','sum']){
    waves.update(0,id)
    assert.equal(dots.filter(dot=>dot.visible).length,id==='sum'?3:1)
    assert.ok(dots.every(dot=>dot.position.x===0))
  }
}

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

// Count only full pendulum trips and compare against the actual poses.
{
  const {create}=await import('../docs/swing/index.js')
  const experiment=create()
  const {short,middle,long}=experiment.targets
  const angles=()=>[short,middle,long].map(bob=>bob.rotation.z)
  experiment.update(0)
  const start=angles()
  // Progress tracks the fraction of a period, including the return leg.
  for(let tick=0;tick<=240;tick++){
    const t=tick/10
    experiment.update(t)
    const bars=experiment.tripProgress(t)
    for(const [i,value] of bars.entries()){
      assert.ok(value>=0&&value<=1)
      assert.equal(value===1,tick>0&&tick%((i+2)*10)===0)
      assert.ok(Math.abs(Math.cos(value*2*Math.PI)*start[i]-angles()[i])<1e-10)
    }
  }
  assert.deepEqual(experiment.tripProgress(0),[0,0,0])
  assert.deepEqual(experiment.tripProgress(6),[1,1,.5])
  // Each Step prompt depends on which bobs just reached the starting side.
  const returns=['','S','M','SL','','SM','','SL','M','S','','SML']
  let timeAtStep=0
  for(const expected of returns){
    const before=experiment.trips(timeAtStep)
    timeAtStep=experiment.nextStep(timeAtStep)
    experiment.update(timeAtStep)
    const names=['S','M','L']
    assert.equal(names.filter((_,i)=>angles()[i]===start[i]).join(''),expected)
    const after=experiment.trips(timeAtStep)
    assert.equal(names.filter((_,i)=>after[i]===before[i]+1).join(''),expected)
  }
  // After the first cycle, predict the next shared return from each pause.
  assert.equal(experiment.stepHint(-1),undefined)
  assert.equal(experiment.stepHint(13.5),undefined)
  for(let t=13;t<=36;t++){
    experiment.update(t)
    const hint=experiment.stepHint(t)
    const back=['short','middle','long'].filter((_,i)=>angles()[i]===start[i])
    if(back.length===3)assert.match(hint,/All three are back/)
    else{
      assert.equal(hint.split(/ (?:is|are) back\./)[0].toLowerCase(),back.join(' and ')||'none')
      assert.ok(hint.endsWith('in '+(t<24?24-t:36-t)+' s.'))
    }
  }
  for(const [time,counts] of [[0,[0,0,0]],[1.999,[0,0,0]],[4,[2,1,1]],[6,[3,2,1]],[12,[6,4,3]],[2,[1,0,0]]]){
    experiment.update(time)
    assert.deepEqual(experiment.trips(time),counts)
    assert.equal(experiment.nextStep(time),Math.floor(time)+1)
    for(const [i,angle] of angles().entries()){
      if(time%(i+2)===0)assert.equal(angle,start[i])
      else if(time%(i+2)===(i+2)/2)assert.equal(angle,-start[i])
      else assert.ok(angle<start[i])
    }
  }
}

// Two equal balls released together must leave as a pair at the other end.
// Check the real support groups as well as the balls throughout both swings.
{
  const {create,potentialShare}=await import('../docs/pendulum/index.js')
  const cradle=create()
  const {balls,strings}=cradle.targets
  const pose=step=>{
    cradle.update(step*cradle.interval)
    return balls.children.map((ball,i)=>{
      near(strings.children[i].rotation.z,ball.rotation.z)
      return ball.rotation.z
    })
  }
  const angle=-pose(0)[0]
  assert.ok(angle>0)
  near(potentialShare(angle),1)
  near(potentialShare(0),0)
  near(potentialShare(-angle),1)
  for(const n of [1,2,1]){
    cradle.release(n)
    for(let i=0;i<5;i++){
      near(pose(0)[i],i<n?-angle:0)
      near(pose(2)[i],0)
      near(pose(4)[i],i>=5-n?angle:0)
      near(pose(6)[i],0)
      near(pose(8)[i],pose(0)[i])
    }
    for(let j=0;j<80;j++){
      const a=pose(j/10)
      // Compare the displayed share against all five actual ball heights.
      const rise=a.reduce((sum,r)=>sum+1-Math.cos(r),0)
      const share=potentialShare(a[0]+a[4])
      near(share,rise/(n*(1-Math.cos(angle))))
      assert.ok(share>=0&&share<=1)
      near(a[2],0)
      near(a[1],n===2?a[0]:0)
      near(a[3],n===2?a[4]:0)
      near(a[0]*a[4],0)
    }
  }
}
