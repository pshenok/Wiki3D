import assert from 'node:assert/strict'
import {signal} from '../docs/induction/index.js'
import {voltage} from '../docs/charging/index.js'
import {balance} from '../docs/wheatstone/index.js'
import {rectify} from '../docs/rectifier/index.js'
import {create as junction} from '../docs/junction/index.js'
import {create as compound} from '../docs/geartrain/index.js'
import {create as worm} from '../docs/wormdrive/index.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' differs from '+b)
near(voltage(0),0)
near(voltage(1),1-1/Math.E)
near(balance(1),0)
near(balance(.5),1/6)
near(balance(2),-1/6)
const diode=junction()
diode.update(0)
const band=diode.targets.depletion.children[0]
const narrow=band.scale.x
diode.update(diode.interval)
assert.ok(band.scale.x>narrow)
diode.update(2*diode.interval)
near(band.scale.x,narrow)
const gear=compound(),drive=worm()
const delta=1e-5
for(let i=0;i<=360;i++){
  const t=i*Math.PI/180
  const slope=(f,x)=>(f(x+delta)-f(x-delta))/(2*delta)
  near(signal(t).emf,-slope(x=>signal(x).flux,t))
  near(slope(voltage,t),1-voltage(t))
  near(rectify(Math.sin(t)),t<Math.PI?Math.sin(t):0)
  gear.update(t)
  const {driver,cluster,driven}=gear.targets
  const input=driver.rotation.z
  near(cluster.rotation.z-Math.PI/36,-input/2)
  near(driven.rotation.z-Math.PI/72,input/4)
  drive.update(t)
  near(drive.targets.wheel.rotation.z*28,-drive.targets.worm.rotation.x)
}
console.log('Induction, charging, rectification, bridge balance, junction and two gear ratios OK')

// Each switch detent connects one pickup or two neighbors.
{
  const {create,selectorTime}=await import('../docs/electricguitar/index.js')
  const guitar=create(),{pickups,strings,bridge,controls}=guitar.targets
  const rims=pickups.getObjectsByProperty('name','active')
  const windings=pickups.getObjectsByProperty('name','winding')
  assert.equal(windings.length,3)
  for(const winding of windings){
    const poles=winding.parent.getObjectsByProperty('name','pole')
    assert.equal(poles.length,6)
    const {path,radius,tubularSegments}=winding.getObjectByName('coil').geometry.parameters
    // Each turn must pass outside both end poles and clear every pole.
    let left=0,right=0
    const points=path.getPoints(tubularSegments)
    for(const [i,{x,y}] of points.entries()){
      for(const pole of poles){
        assert.ok(Math.hypot(x-pole.position.x,y)>radius+pole.geometry.parameters.radiusTop)
      }
      if(!i)continue
      const prev=points[i-1]
      assert.ok(Math.hypot(x-prev.x,y-prev.y)<.05)
      if(prev.y<0&&y>=0&&x>poles.at(-1).position.x)right++
      if(prev.y>0&&y<=0&&x<poles[0].position.x)left++
    }
    assert.deepEqual([left,right],[3,3])
  }
  assert.equal(pickups.getObjectsByProperty('name','pole').length,18)
  // Probe the rendered hardware, including the gaps between adjacent frets.
  const {Raycaster,Vector3}=await import('../docs/lib/three.module.min.js')
  guitar.root.updateMatrixWorld(true)
  const hits=(part,x,y)=>new Raycaster(new Vector3(x,y,1),new Vector3(0,0,-1)).intersectObject(part)
  const frets=strings.getObjectByName('frets')
  const tuners=strings.getObjectByName('tuners')
  const screws=bridge.getObjectByName('screws')
  assert.equal(frets.children.length+tuners.children.length+screws.children.length,8)
  let previous=3.14
  for(let n=1;n<=22;n++){
    const y=6.48*2**(-n/12)-3.34
    assert.ok(hits(frets,.08,y).length)
    assert.equal(hits(frets,.08,(previous+y)/2).length,0)
    previous=y
  }
  for(let i=0;i<6;i++)assert.ok(hits(tuners,-.066+i*.066,3.44+i*.226).length)
  const saddles=bridge.getObjectsByProperty('name','saddle')
  assert.equal(saddles.length,6)
  for(const saddle of saddles){
    for(const side of [-.027,.027]){
      const pair=hits(screws,saddle.position.x+side,saddle.position.y+.044)
      assert.equal(new Set(pair.map(hit=>hit.object.material)).size,2)
    }
    const contact=saddle.getObjectByName('contact')
    const {path,radius}=saddle.getObjectByName('tail').geometry.parameters
    const start=path.getPoint(0),end=path.getPoint(1)
    near(start.x,contact.position.x)
    near(start.y,contact.position.y)
    near(start.z-radius,contact.position.z+contact.geometry.parameters.radiusTop)
    assert.ok(end.y<start.y&&end.z<contact.position.z)
  }
  const trace=strings.getObjectByName('trace')
  const branches=controls.getObjectsByProperty('name','pickupRoute')
  const path=controls.getObjectsByProperty('name','selectorPath')
  assert.equal(branches.length,3)
  assert.equal(path.length,3)
  const markers=controls.getObjectsByProperty('name','selectorTrace')
  assert.equal(markers.length,3)
  const angles=new Set()
  for(const [i,mask] of [1,3,2,6,4,6,2,3,1].entries()){
    guitar.update(i*guitar.interval,'controls')
    assert.equal(rims.reduce((bits,r,j)=>bits|(Number(r.visible)<<j),0),mask)
    assert.equal(guitar.status(i*guitar.interval),[0,1,2,3,4,3,2,1,0][i])
    // Follow the shared path from the switch as far as the last active pickup.
    for(let j=0;j<3;j++){
      assert.equal(branches[j].visible,Boolean(mask&(1<<j)))
      assert.equal(path[j].visible,Boolean(mask>>j))
    }
    assert.equal(trace.visible,false)
    angles.add(controls.getObjectByName('selector').rotation.x)
    // A shared route starts with one dot, then forks toward the active coils.
    assert.equal(markers.filter(m=>m.visible).length,1)
    const start=markers.find(m=>m.visible).position.clone()
    guitar.update((i+.93)*guitar.interval,'controls')
    for(const [j,m] of markers.entries()){
      assert.equal(m.visible,Boolean(mask&(1<<j)))
      if(!m.visible)continue
      assert.ok(m.position.distanceTo(start)>.4)
      const first=branches[j].children[0]
      assert.ok(m.position.distanceTo(first.position)<first.geometry.parameters.height/2)
    }
    assert.ok(windings.every(o=>!o.visible))
  }
  assert.equal(angles.size,5)
  assert.equal(guitar.statusArticle,'controls')
  let instant=selectorTime(0)
  for(const position of [0,1,2,3,4,3,2,1,0]){
    guitar.update(instant,'controls')
    assert.equal(guitar.status(instant),position)
    for(const [i,dot] of markers.entries()){
      assert.equal(dot.visible,Math.abs(2*i-position)<=1)
      if(dot.visible){
        const end=branches[i].children[0]
        assert.ok(dot.position.distanceTo(end.position)<end.geometry.parameters.height/2)
      }
    }
    instant=guitar.nextStep(instant,'controls')
  }
  for(const id of ['','bridge','strings','pickups']){
    guitar.update(guitar.interval,id)
    assert.ok([...branches,...path,...markers].every(o=>!o.visible))
  }
  guitar.update(0,'pickups')
  assert.ok(windings.every(o=>o.visible))
  const p=strings.getObjectByName('vibration').geometry.attributes.position
  const q=trace.getObjectByName('magnified').geometry.attributes.position
  const start=p.array.slice()
  guitar.update(0,'strings')
  const rest=q.array.slice()
  const midpoint=trace.getObjectByName('midpoint')
  near(midpoint.position.y,trace.getObjectByName('magnified').position.y)
  near(guitar.interval*4,8/3)
  for(const aspect of [.56,1.9]){
    for(const [i,sign] of [0,1,0,-1,0].entries()){
      guitar.update(i*guitar.interval,'strings',aspect)
      assert.ok(trace.visible)
      near(midpoint.position.x,sign*.54)
      assert.ok(rims.every(r=>!r.visible))
      assert.equal(guitar.status(i*guitar.interval),0)
      let peak=0
      for(let j=0;j<p.count;j++){
        const dx=p.getX(j)-start[3*j]
        const enlarged=q.getX(j)-rest[3*j]
        near(enlarged*.046,dx*.54)
        if(Math.abs(p.getY(j))>3.239)near(enlarged,0)
        peak=Math.max(peak,Math.abs(dx))
        if(Math.abs(p.getY(j))<1e-6)near(enlarged,sign*.54)
      }
      near(peak,Math.abs(sign)*.046)
    }
  }
  // Use one clock for both lengths. The twelfth fret halves the moving
  // span and doubles the number of cycles, without moving the saddle.
  const open=strings.getObjectByName('openString')
  const stopped=strings.getObjectByName('twelfthFret')
  for(const pressed of [true,false]){
    guitar.setFretted(pressed)
    const active=pressed?stopped:open
    const wire=active.getObjectByName('vibration')
    const dot=active.getObjectByName('midpoint')
    const length=wire.geometry.parameters.height
    near(length,pressed?3.24:6.48)
    near(dot.position.y,wire.position.y)
    near(wire.position.y-length/2,-3.34)
    near(wire.position.y+length/2,pressed?-.1:3.14)
    const points=wire.geometry.attributes.position
    let rest,t=0
    for(let i=0;i<=8;i++){
      guitar.update(t,'strings')
      assert.equal(stopped.visible,pressed)
      assert.equal(open.visible,!pressed)
      const phase=Math.sin(Math.PI*i/(pressed?2:4))
      near(dot.position.x,.54*phase)
      if(!i)rest=points.array.slice()
      for(let j=0;j<points.count;j++){
        const u=points.getY(j)/length+.5
        near(points.getX(j)-rest[j*3],.046*phase*Math.sin(Math.PI*u))
      }
      t=guitar.nextStep(t,'strings')
      near(t,(i+1)/3)
    }
    guitar.update(0,'pickups')
    assert.ok(open.visible&&!stopped.visible)
    assert.equal(guitar.nextStep(t,'pickups'),undefined)
  }
  guitar.update(2,'controls')
  near(guitar.interval,2)
  assert.equal(guitar.status(2),1)
  assert.ok(!trace.visible)
  console.log('Electric guitar selector, cutaway and fixed string endpoints OK')
}

// The acoustic guitar uses the same trace, with a different scale and string.
{
  const {create}=await import('../docs/guitar/index.js')
  const guitar=create(),strings=guitar.targets.strings
  const saddle=guitar.targets.bridge.getObjectByName('saddle')
  const nut=guitar.root.getObjectByName('nut')
  const tails=guitar.targets.bridge.getObjectsByProperty('name','tail')
  assert.equal(tails.length,6)
  const crown=saddle.position.z+saddle.geometry.parameters.radiusTop
  for(const [i,tail] of tails.entries()){
    const {path,radius}=tail.geometry.parameters
    const start=path.getPoint(0),end=path.getPoint(1)
    near(start.x,(i-2.5)*.091*1.36)
    near(start.y,saddle.position.y)
    near(start.z-radius,crown)
    assert.ok(end.y<start.y&&end.z<start.z)
  }
  // The lowest vertex at each end must touch the corresponding support.
  const p=strings.getObjectByName('vibration').geometry.attributes.position
  for(const [sign,height] of [[-1,crown],[1,nut.position.z+nut.geometry.parameters.depth/2]]){
    let bottom=Infinity
    for(let j=0;j<p.count;j++)
      if(sign*p.getY(j)>3.199)bottom=Math.min(bottom,p.getZ(j))
    near(bottom,height)
  }
  const trace=strings.getObjectByName('trace')
  const midpoint=trace.getObjectByName('midpoint')
  const rest=p.array.slice()
  for(const aspect of [.56,1.9]){
    for(const [i,sign] of [0,1,0,-1,0].entries()){
      guitar.update(i*guitar.interval,'strings',aspect)
      assert.ok(trace.visible)
      near(guitar.root.rotation.z,aspect>1?-Math.PI/2:0)
      near(midpoint.position.y,(3.722-2.678)/2)
      near(midpoint.position.x,sign*.54)
      for(let j=0;j<p.count;j++){
        const dx=p.getX(j)-rest[3*j]
        if(Math.abs(p.getY(j))>3.199)near(dx,0)
        if(Math.abs(p.getY(j))<1e-6)near(dx,sign*.046)
      }
    }
    guitar.update(0,'bridge',aspect)
    assert.equal(trace.visible,false)
    near(guitar.root.rotation.z,0)
  }
}

// The violin has a hollow body and a curved bridge under all four strings.
{
  const {create}=await import('../docs/violin/index.js')
  const {Raycaster,Vector3,Box3}=await import('../docs/lib/three.module.min.js')
  const violin=create(),{body,bridge,strings}=violin.targets
  violin.root.updateMatrixWorld(true)
  const hit=(part,x)=>new Raycaster(new Vector3(x,-1.05,1),new Vector3(0,0,-1))
    .intersectObject(part)[0].point.z
  for(const sign of [-1,1]){
    assert.ok(hit(body,sign*.55)<0)
    near(hit(body,sign*.75),.275)
    for(const x of [.065,.195])near(hit(bridge,sign*x),.674-.64*x*x)
  }
  near(new Box3().setFromObject(bridge).min.z,.275)
  const trace=strings.getObjectByName('trace'),midpoint=trace.getObjectByName('midpoint')
  const p=strings.getObjectByName('vibration').geometry.attributes.position
  const rest=p.array.slice()
  for(const aspect of [.6,1.6]){
    for(const [i,sign] of [0,1,0,-1,0].entries()){
      violin.update(i*violin.interval,'strings',aspect)
      assert.ok(trace.visible)
      near(violin.root.rotation.z,aspect>1?-Math.PI/2:0)
      near(midpoint.position.x,.54*sign)
      for(let j=0;j<p.count;j++){
        const dx=p.getX(j)-rest[3*j]
        if(Math.abs(p.getY(j))>2.299)near(dx,0)
        if(Math.abs(p.getY(j))<1e-6)near(dx,.046*sign)
      }
    }
    violin.update(0,'bridge',aspect)
    assert.ok(!trace.visible)
    near(violin.root.rotation.z,0)
  }
}

// With equal tension and linear density the shorter harp string completes
// two cycles while the longer one completes one.
{
  const {create}=await import('../docs/harp/index.js')
  const {Raycaster,Vector3}=await import('../docs/lib/three.module.min.js')
  const harp=create(),{body,strings,frame}=harp.targets
  const traces=strings.getObjectsByProperty('name','trace')
  const spans=strings.getObjectsByProperty('name','vibration')
  assert.equal(traces.length,2)
  assert.equal(spans.length,2)
  near(spans[0].geometry.parameters.height,2*spans[1].geometry.parameters.height)
  const rail=body.getObjectByName('rail')
  for(let step=0;step<=8;step++){
    harp.update(step*harp.interval,'strings')
    harp.root.updateMatrixWorld(true)
    for(const [i,trace] of traces.entries()){
      assert.ok(trace.visible)
      const phase=Math.sin(Math.PI*step*(i+1)/4)
      near(trace.getObjectByName('midpoint').position.x,.54*phase)
      const strand=spans[i],p=strand.geometry.attributes.position
      const bottom=p.count-7
      near(p.getX(0),p.getX(bottom))
      near(p.getX(bottom/2)-p.getX(0),.046*phase)
      const end=rail.worldToLocal(strand.localToWorld(new Vector3(p.getX(bottom),p.getY(bottom),0)))
      near(end.x,-rail.geometry.parameters.width/2)
      assert.ok(Math.abs(end.y)<rail.geometry.parameters.height/2)
    }
  }
  harp.update(0,'body')
  assert.ok(!frame.visible&&!strings.visible)
  harp.root.updateMatrixWorld(true)
  const back=body.getObjectByName('back')
  for(let i=0;i<5;i++){
    const origin=back.localToWorld(new Vector3(1,-1.65+i*.899,0))
    const ray=new Raycaster(origin,new Vector3(-1,0,0).transformDirection(back.matrixWorld))
    assert.equal(ray.intersectObject(back).length,0)
    assert.ok(ray.intersectObject(body.getObjectByName('soundboard')).length)
  }
  harp.update()
  assert.ok(frame.visible&&strings.visible&&traces.every(t=>!t.visible))
}

{
  const {create}=await import('../docs/piano/index.js')
  const piano=create()
  const {key,hammer,string,damper}=piano.targets
  const head=hammer.getObjectByName('felt')
  const trace=string.getObjectByName('trace')
  const pos=string.getObjectByName('vibration').geometry.attributes.position
  const rest=pos.getX(0)
  for(let i=0;i<=12;i++){
    piano.update(i*piano.interval,'string')
    piano.root.updateMatrixWorld(true)
    const gap=2.817-.026-head.matrixWorld.elements[13]-head.scale.y
    assert.ok(i===3?Math.abs(gap)<.001:gap>.1)
    if(i>=3&&i<=8)near(key.rotation.z,.129)
    if(i>0&&i<10)assert.ok(damper.position.y>2.9)
    else near(damper.position.y,2.841)
    assert.ok(trace.visible)
    const phase=i<=3||i>=10?0:Math.sin((i-3)*Math.PI/2)*Math.exp(-.08*(i-3))
    near(trace.getObjectByName('midpoint').position.x,.54*phase)
    near(pos.getX(0),rest)
    near(pos.getX(pos.count-7),rest)
    near(pos.getX((pos.count-7)/2)-rest,.138*phase)
  }
  piano.update(piano.interval*4,'hammer')
  assert.ok(!trace.visible)
}
