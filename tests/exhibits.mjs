import assert from 'node:assert/strict'
import {screw} from '../docs/helicoid/index.js'
import {bore} from '../docs/napkin/index.js'
import {trace as inner} from '../docs/astroid/index.js'
import {trace as outer} from '../docs/cardioid/index.js'
import {rowCount} from '../docs/pyramidnum/index.js'
import {triangles} from '../docs/sieve/index.js'
import {state} from '../docs/gaslaws/index.js'
import {interval} from '../docs/effusion/index.js'
import {bounce} from '../docs/gasbox/index.js'
import {level} from '../docs/capillary/index.js'
import {create as water,depth,deepest,needle,push,surface} from '../docs/waterpressure/index.js'
import {sequence} from '../docs/depthwalk/index.js'
import {order} from '../docs/traversals/index.js'
import {steps} from '../docs/selection/index.js'
import {decode} from '../docs/decoder/index.js'
import {select} from '../docs/multiplexer/index.js'
import {add} from '../docs/fulladder/index.js'
function close(a,b){assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b)}

{
  const {create}=await import('../docs/stayedbridge/index.js')
  const {Vector3}=await import('../docs/lib/three.module.min.js')
  const w=create()
  const car=w.root.getObjectByName('yellow car')
  const pull=w.root.getObjectByName('pull')
  const compression=w.root.getObjectByName('compression')
  const span=w.root.getObjectByName('main span')
  const initial=span.material
  const axis=node=>new Vector3(0,1,0).applyQuaternion(node.quaternion)
  w.update(0,'stays')
  assert.ok(pull.visible&&!compression.visible&&!car.parent.visible)
  const [up,down]=pull.children.filter(n=>n.isGroup).map(axis)
  assert.ok(up.y>0&&up.x>0)
  close(up.dot(down),-1)
  w.update(0,'towers')
  assert.ok(compression.visible&&!pull.visible&&!w.targets.stays.visible)
  for(const pointer of compression.children)assert.ok(axis(pointer).y<-.99)
  for(const step of [2,4,6]){
    w.update(step*w.interval,'road')
    close(car.position.x,(step-4)*span.geometry.parameters.width/4)
    assert.ok(span.material!==initial&&car.parent.visible&&!compression.visible)
  }
  w.update()
  assert.ok(w.targets.stays.visible&&span.material===initial&&!pull.visible)
}

{
  const {create}=await import('../docs/bridge/index.js')
  const {Vector3}=await import('../docs/lib/three.module.min.js')
  const w=create()
  const axis=node=>new Vector3(0,1,0).applyQuaternion(node.quaternion)
  const guide=id=>w.root.getObjectByName(id+' guide')
  const car=w.root.getObjectByName('yellow car')
  const ends=guide('deck').children.filter(n=>n.isMesh).map(n=>n.position.x)
  assert.equal(ends.length,2)
  for(const step of [0,1,2]){
    w.update(step*w.interval,'deck')
    close(car.position.x,ends[0]+(ends[1]-ends[0])*step/2)
    assert.ok(guide('deck').visible)
  }
  w.update(0,'hangers')
  const [up,down]=guide('hangers').children.filter(n=>n.isGroup).map(axis)
  close(up.y,1)
  close(down.y,-1)
  const pull=axis(guide('anchorages').children[0])
  assert.ok(pull.x<0&&pull.y>0)
  w.update(0,'towers')
  assert.ok(!w.targets.deck.visible&&!w.targets.cables.visible)
  for(const pointer of guide('towers').children)close(axis(pointer).y,-1)
  w.update()
  assert.ok(Object.values(w.targets).every(part=>part.visible))
  for(const id of ['deck','hangers','towers','anchorages'])assert.ok(!guide(id).visible)
}

{
  const {create}=await import('../docs/truss/index.js')
  const {Vector3,Box3}=await import('../docs/lib/three.module.min.js')
  const w=create()
  const find=name=>w.root.getObjectByName(name)
  for(const id of ['top','bottom']){
    w.update(0,id)
    const guide=find(id+' guide')
    assert.ok(guide.visible)
    for(const pointer of guide.children.filter(n=>n.isGroup)){
      const direction=new Vector3(0,1,0).applyQuaternion(pointer.quaternion)
      assert.equal(direction.dot(pointer.position)<0,id==='top')
    }
  }
  w.update(4*w.interval,'deck')
  assert.ok(find('railcar').position.x>4)
  const beams=new Box3().setFromObject(find('floor beams'))
  const rails=new Box3().setFromObject(find('stringers'))
  assert.ok(Math.abs(beams.max.y-rails.min.y)<1e-6)
  w.update()
  close(find('railcar').position.x,0)
}

for(let i=0;i<=200;i++){
  const u=i/200,a=2*Math.PI*u
  const [x,y,z]=screw(u,2)
  close(x*x+z*z,4)
  close(y,4*u-2)
  const [p,q]=inner(a)
  close(p,2.4*Math.cos(a)**3)
  close(q,2.4*Math.sin(a)**3)
  const [h,k]=outer(a)
  close(Math.hypot(h-1.2,k),2.4*(1-Math.cos(a)))
  const at=1.8*u-.9
  for(const r of [1.02,1.29,1.59])close(r*r-at*at-bore(r)**2,.81-at*at)
  for(let j=0;j<3;j++){
    const [P,V,T]=state(j,a)
    close(P*V,T)
    close([T,P,V][j],1)
  }
  assert.ok(Math.abs(bounce(40*u-20))<=1)
  close(bounce(a+4),bounce(a))
}
close(level(.2,true),level(.4,true)*2)
close(interval(4),interval(1)*2)
assert.equal([1,2,3,4,5,6].map(rowCount).reduce((a,b)=>a+b),56)
assert.equal(triangles(4).length,81)
assert.deepEqual(order(0),[4,2,1,3,6,5,7])
assert.deepEqual(order(1),[1,2,3,4,5,6,7])
assert.deepEqual(order(2),[1,3,2,5,7,6,4])
const frames=sequence()
assert.deepEqual(frames.at(-1),{seen:[0,1,3,4,6,5,2],active:[]})
for(const f of frames)assert.equal(new Set(f.active).size,f.active.length)
for(let n=0;n<256;n++){
  const a=[0,2,4,6].map(b=>(n>>b)&3)
  assert.deepEqual(steps(a).at(-1).a,a.slice().sort((x,y)=>x-y))
  for(let j=0;j<4;j++){
    const bits=decode(j)
    assert.equal(bits.reduce((s,v)=>s+v),1)
    assert.equal(select(a,j),a[bits.indexOf(1)])
  }
}
for(let n=0;n<8;n++){
  const bits=[n>>2,(n>>1)&1,n&1]
  const [,sum,carry]=add(...bits)
  assert.equal(sum+2*carry,bits.reduce((a,b)=>a+b))
}
console.log('Rolling curves, solids, gas laws, traversals, 256 sorting inputs and logic tables OK')

// Red cell study. The cut matches the rotating disc profile.
{
  const { create } = await import('../docs/blood/index.js')
  const blood = create()
  const red = blood.targets.red
  const disc = red.getObjectByName('disc')
  const section = red.getObjectByName('section')
  const face = section.getObjectByName('cut').geometry.attributes.position
  const surface = disc.children[0].geometry.attributes.position
  for (let i = 0; i <= 40; i += 2) {
    const top = 2 * (40 + i) + 1
    close(face.getX(top), surface.getX(i / 2))
    close(face.getZ(top), surface.getZ(i / 2))
    close(face.getZ(top), -face.getZ(top - 1))
    close(face.getX(top), -face.getX(81 - 2 * i))
  }
  assert.ok(face.getZ(81) < face.getZ(105))
  const fixed = section.rotation.x
  for (let i = 0; i <= 4; i++) {
    blood.update(i * blood.interval, 'red')
    close(disc.rotation.x, i * Math.PI / 2)
    close(section.rotation.x, fixed)
    assert.equal(disc.parent.visible, true)
  }
  // Check the moving mesh against the vessel at every sampled point.
  const {lumen}=await import('../docs/blood/passage.js')
  const {Vector3}=await import('../docs/lib/three.module.min.js')
  const moving=red.getObjectByName('flexible disc')
  const {index,attributes:{position:p}}=moving.geometry
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3()
  blood.setPassage(true)
  let initialArea,initialVolume,start
  for(let step=0;step<=60;step++){
    blood.update(step*blood.interval/30,'red')
    assert.ok(moving.parent.visible&&!disc.parent.visible)
    close(moving.position.x,step*.05-1.5)
    let area=0,volume=0
    for(let i=0;i<p.count;i++){
      assert.ok(Math.hypot(p.getY(i),p.getZ(i))<lumen(moving.position.x+p.getX(i)))
    }
    for(let i=0;i<index.count;i+=3){
      a.fromBufferAttribute(p,index.getX(i))
      b.fromBufferAttribute(p,index.getX(i+1))
      c.fromBufferAttribute(p,index.getX(i+2))
      normal.crossVectors(b.sub(a),c.sub(a))
      area+=normal.length()/2
      volume+=a.dot(normal)/6
    }
    if(!step){
      initialArea=area
      initialVolume=volume
      start=p.array.slice()
    }
    assert.ok(Math.abs(area/initialArea-1)<.01)
    assert.ok(Math.abs(volume/initialVolume-1)<.005)
  }
  assert.deepEqual(p.array,start)
  assert.equal(blood.nextStep(blood.interval*2,'red'),0)
  blood.update(0,'plasma')
  assert.ok(!moving.parent.visible)
  blood.setPassage(false)
  assert.equal(blood.nextStep(0,'red'),undefined)
  // Switching articles restores the full vessel and hides the scale reference.
  const platelets = blood.targets.platelets
  const reference = platelets.getObjectByName('reference')
  const fragments = platelets.getObjectsByProperty('name', 'fragment')
  assert.equal(fragments.length, 10)
  assert.equal(reference.geometry, disc.children[0].geometry)
  const visibleCells = () => red.children.filter(g => g.visible && g !== disc.parent)
  for (let step = 0; step < 8; step++) {
    const time = step * blood.interval
    blood.update(time, 'platelets')
    assert.ok(reference.visible && !red.visible)
    for (const fragment of fragments) {
      assert.ok(fragment.position.distanceTo(reference.position) > .7)
    }
    blood.update(time, 'plasma')
    assert.ok(!reference.visible && red.visible)
    assert.equal(visibleCells().length, 3)
    for (const cell of visibleCells()) {
      assert.ok(Math.abs(cell.position.x) + .49 < 3.41)
      assert.ok(Math.hypot(cell.position.y, cell.position.z) + .49 < 1.686)
    }
    blood.update(time)
    assert.equal(visibleCells().length, 18)
    assert.equal(reference.visible, false)
  }
  blood.update(0)
  assert.equal(disc.parent.visible, false)
}

// In the artery end view, the diameter marker meets the inner wall.
// Each cross-sectional ring keeps its area as the opening narrows.
{
  const { create } = await import('../docs/vessel/index.js')
  const vessel = create()
  const { intima, media, outer } = vessel.targets
  const ruler = media.getObjectByName('diameter')
  const cells = intima.getObjectByName('cells')
  const limits = group => {
    const p = group.children[0].geometry.attributes.position
    let inner = Infinity, outer = 0
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getZ(i))
      inner = Math.min(inner, r)
      outer = Math.max(outer, r)
    }
    return [inner, outer ** 2 - inner ** 2]
  }
  // Culling must leave the inner lining and the top of the muscle visible.
  const lining = intima.children[0].geometry.attributes
  assert.ok(lining.position.getZ(0) * lining.normal.getZ(0) < 0)
  const cap = media.children[1].geometry.attributes
  assert.ok(cap.normal.getY(0) < 0)
  assert.ok(cap.normal.getY(72 * 3) > 0)
  const initial = [intima, media, outer].map(limits)
  for (const step of [0, .25, .5, .75, 1, 1.5, 2, 1]) {
    vessel.update(step * vessel.interval, 'media')
    const rings = [intima, media, outer].map(limits)
    assert.ok(ruler.visible && !cells.visible)
    assert.ok(Math.abs(rings[0][0] - ruler.children[0].scale.x) < 1e-6)
    rings.forEach(([, area], i) => assert.ok(Math.abs(area - initial[i][1]) < 1e-5))
    if (step === 1) assert.ok(rings[0][0] < initial[0][0])
  }
  vessel.update(vessel.interval, 'intima')
  assert.ok(!ruler.visible && cells.visible)
  assert.deepEqual([intima, media, outer].map(limits), initial)
}

// Both gases cross the same wall in opposite directions, even in step mode.
{
  const { create } = await import('../docs/alveoli/index.js')
  const lungs = create()
  const { exchange, sacs, capillaries } = lungs.targets
  const section = exchange.getObjectByName('section')
  const cells = section.getObjectByName('blood').children
  const height = name => {
    const bead = section.getObjectByName(name)
    return bead.getWorldPosition(bead.position.clone()).y
  }
  assert.ok(!section.visible && sacs.visible && capillaries.visible)
  const stages = [0, 3, 6].map(step => {
    lungs.update(step * lungs.interval, 'exchange')
    assert.ok(section.visible && !sacs.visible && !capillaries.visible)
    assert.ok(cells.every(cell => cell.position.y < 0 && Math.abs(cell.position.x) <= 2.6))
    return [height('oxygen'), height('carbon dioxide'), cells[0].position.x]
  })
  const [start, middle, end] = stages
  assert.ok(start[0] > .5 && start[1] < -.5)
  assert.ok(Math.abs(middle[0]) < 1e-6 && Math.abs(middle[1]) < 1e-6)
  assert.ok(end[0] < -.5 && end[1] > .5)
  assert.ok(start[2] < middle[2] && middle[2] < end[2])
  const gases=['oxygen','carbon dioxide'].map(name=>section.getObjectByName(name))
  assert.deepEqual(gases.map(m=>m.children.length),[2,3])
  // Isolating a path only hides its counterpart. The underlying exchange
  // and the change in blood color must continue at the same rate.
  for(const choice of [0,1,2]){
    lungs.selectGas(choice)
    for(let step=0;step<32;step++){
      lungs.update(step*lungs.interval,'exchange')
      assert.deepEqual(gases.map(m=>m.parent.visible),[choice!==1,choice!==0])
      close(height('oxygen'),-height('carbon dioxide'))
      const ordered=cells.slice().sort((a,b)=>a.position.x-b.position.x)
      const red=ordered.map(cell=>cell.material.color.r)
      assert.ok(red.every((value,i)=>!i||value>=red[i-1]))
      assert.ok(red[4]>red[0]+.4)
    }
  }
  lungs.update(1)
  assert.ok(!section.visible && sacs.visible && capillaries.visible)
  assert.equal(exchange.scale.x, sacs.scale.x)
}

// Trace the front capillary from the incoming vessel to the outgoing one.
{
  const { create } = await import('../docs/alveoli/index.js')
  const lungs = create()
  const { capillaries, sacs } = lungs.targets
  const sac = capillaries.getObjectByName('one sac')
  const dot = sac.getObjectByName('blood flow')
  let previous = -Infinity
  for (let step = 0; step < 9; step++) {
    lungs.update(step * lungs.interval, 'capillaries')
    assert.ok(sac.visible && capillaries.visible && !sacs.visible)
    const { x, y, z } = dot.position
    assert.ok(x > previous && z > 0)
    close(Math.hypot(x, y, z), 1.58)
    if (step === 0) assert.ok(x < -1.4)
    if (step === 4) close(x, 0)
    previous = x
  }
  assert.ok(previous > 1.4)
  lungs.update(1)
  assert.ok(!sac.visible && capillaries.visible && sacs.visible)
}

// Air moves back along the same branches as both sacs contract.
{
  const { create } = await import('../docs/alveoli/index.js')
  const lungs = create()
  const { bronchiole, sacs } = lungs.targets
  const section = bronchiole.getObjectByName('airway section')
  const cut = sacs.getObjectByName('open sac')
  const arrows = [0, 1, 2].map(i => section.getObjectByName('air ' + i))
  const ends = [0, 1].map(i => section.getObjectByName('sac ' + i))
  const frames = []
  for (let step = 0; step <= 12; step++) {
    lungs.update(step * lungs.interval, 'bronchiole')
    assert.ok(section.visible && !sacs.visible)
    close(ends[0].scale.x, ends[1].scale.x)
    close(arrows[1].position.x, -arrows[2].position.x)
    const size = ends[0].scale.x
    if (step) assert.ok(step <= 6 ? size > frames[step-1].size : size < frames[step-1].size)
    const positions = arrows.map(arrow => arrow.position.clone())
    if (step > 6) {
      const earlier = frames[12-step]
      close(earlier.size, size)
      positions.forEach((p, i) => close(p.distanceTo(earlier.positions[i]), 0))
    }
    const inward = step < 6 || step === 12
    assert.ok(arrows.every(arrow => (Math.cos(arrow.rotation.z) < 0) === inward))
    frames.push({ positions, size })
  }
  lungs.update(0, 'sacs')
  assert.ok(!section.visible && cut.position.z > 0)
  lungs.update(0)
  assert.ok(!section.visible && bronchiole.visible)
  close(cut.position.z, 0)
}

{
  const tank=water(),{depth:rim,directions:probe,vessels}=tank.targets
  const hands=g=>{const all=[];g.traverse(o=>{if(o.name==='needle')all.push(o.rotation.z)});return all}
  close(needle(0)-needle(deepest),2*(needle(0)-needle(deepest/2)))
  let shallow=deepest,low=0
  for(let i=0;i<=200;i++){
    const t=i/8,d=depth(t)
    tank.update(t)
    shallow=Math.min(shallow,d);low=Math.max(low,d)
    // Needle travel and arrow length are both proportional to depth.
    close(surface-probe.position.y,d)
    const [turn]=hands(rim)
    close((needle(0)-turn)*deepest,(needle(0)-needle(deepest))*d)
    const arrows=probe.children.filter(o=>o.isGroup)
    assert.equal(arrows.length,4)
    for(const a of arrows){
      close(a.scale.y,push(d))
      close(push(d)*deepest,push(deepest)*d)
      // The tip touches the probe and points toward its center.
      close(a.position.x-a.scale.y*Math.sin(a.rotation.z),.15*Math.sin(a.rotation.z))
      close(a.position.y+a.scale.y*Math.cos(a.rotation.z),-.15*Math.cos(a.rotation.z))
    }
  }
  assert.ok(shallow<.01&&low>deepest-.01)
  assert.equal(hands(vessels).length,3)
  for(const a of hands(vessels))close(a,needle(deepest))
}
console.log('Pressure, depth and equal dial readings OK')

{
  const {create,state}=await import('../docs/barometer/index.js')
  const w=create()
  const pool=w.root.getObjectByName('mercury')
  close(state(0).mm,760)
  close(state(5).altitude,5500)
  assert.ok(Math.abs(state(5).pressure-.5)<.002)
  for(let i=0;i<=100;i++){
    const t=i/10,{pressure,altitude,mm}=state(t)
    // Compare the fit to the standard lapse-rate equation.
    assert.ok(Math.abs(pressure-(1-.0065*altitude/288.15)**5.25588)<.001)
    w.update(t)
    close(pool.position.y-pool.scale.y/2,-1.58)
    close(pool.scale.y,3.04*mm/760)
    for(const a of w.targets.air.children.filter(o=>o.isGroup))close(a.scale.y,mm/760)
  }
}
console.log("Mercury barometer OK")

{
  const {create,state}=await import('../docs/gaugepressure/index.js')
  const w=create()
  assert.equal(w.interval,3)
  for(const [i,p] of [1,2,.5].entries())close(state(i*w.interval).absolute,p)
  for(let i=0;i<200;i++){
    const t=i/13,{absolute,gauge,volume}=state(t)
    w.update(t)
    close(absolute*volume,1)
    close(absolute-gauge,1)
    close(w.root.getObjectByName('piston').position.y+1.4,1.28/absolute)
    for(const [key,p] of [['absolute',absolute],['gauge',gauge]]){
      close(w.targets[key].getObjectByName('hand').rotation.z,Math.PI*(1/3-p/2))
    }
  }
}
console.log("Gauge and absolute pressure OK")

{
  const {create,state}=await import('../docs/manometer/index.js')
  const w=create()
  for(let n=0;n<=192;n++){
    const t=w.interval*n/48,s=state(t)
    w.update(t)
    const left=w.targets.gas,right=w.targets.open
    const y=p=>p.getObjectByName('level').position.y
    const h=p=>p.getObjectByName('column').scale.y
    close(h(left)+h(right),2*(1.054+.175))
    close((y(right)-y(left))/.33*9.80665*10,s.pressure)
    close(y(left),.175+.33*s.left)
    const bars=w.targets.scale.children.filter(o=>o.name==='reading'&&o.visible)
    close(bars.reduce((n,o)=>n+o.scale.y,0),Math.abs(s.right-s.left))
  }
  close(state(0).pressure,0)
  close(state(w.interval).pressure,392.266)
  close(state(3*w.interval).pressure,-392.266)
}
console.log("U-tube manometer OK")

{
  const {create,state}=await import('../docs/siphon/index.js')
  const w=create()
  const start=state(0)
  for(let i=0;i<=80;i++){
    const t=i/10,s=state(t)
    w.update(t)
    close(s.left+s.right,start.left+start.right)
    assert.ok(s.left>=s.right&&s.right>.28)
    for(const key of ['left','right'])close(w.root.getObjectByName(key).scale.y,s[key])
    if(t>0&&t<7){
      const v=(state(t+.001).distance-state(t-.001).distance)/.002
      close(v*v*(start.left-start.right),4*(s.left-s.right))
    }
  }
  close(state(3.5).left-state(3.5).right,(start.left-start.right)/4)
  close(state(7).distance,state(8.9).distance)
  close(state(7).left,state(7).right)
}
console.log("Siphon OK")

{
  const {create,state}=await import('../docs/pipeflow/index.js')
  const w=create()
  const [still,half,full]=[0,1,2].map(i=>state(i*w.interval).heights)
  for(let i=0;i<6;i++){
    close(still[i],still[0])
    close(still[i]-full[i],4*(still[i]-half[i]))
    assert.ok(full[i]>0)
  }
  for(let k=0;k<3;k++){
    const t=k*w.interval,{heights:h}=state(t)
    w.update(t)
    close(h[0]-h[1],h[1]-h[2])
    close(h[3]-h[4],h[4]-h[5])
    close((h[0]-h[1])/.8**5,h[3]-h[4])
    h.forEach((v,i)=>close(w.root.getObjectByName('level'+i).position.y,v-1.04))
  }
  assert.ok(full[3]>full[5]&&full[0]>full[3])
}
console.log("Pressure along a pipe OK")

{
  const {create,state}=await import('../docs/venturi/index.js')
  const w=create()
  const entry=state(-2.56),throat=state(0)
  close(throat.area,.5)
  close(throat.speed,2*entry.speed)
  close(entry.head-throat.head,3*.46)
  close(entry.head,state(2.56).head)
  for(const [id,x] of [['approach',-2.56],['throat',0],['recovery',2.56]])
    close(w.targets[id].getObjectByName('reading').position.y,state(x).head-1)
  const bead=w.root.getObjectByName('tracer0')
  for(let i=1;i<=150;i++){
    const t=i/25
    w.update(t)
    const {volume,speed,area,head}=state(bead.position.x)
    close(area*speed,1)
    close(head+.46*speed**2,entry.head+.46)
    w.update(t+.01)
    assert.ok(Math.abs(state(bead.position.x).volume-volume-.0082)<3e-7)
  }
}
console.log("Venturi tube OK")

{
  const {create,state}=await import('../docs/reynolds/index.js')
  const w=create()
  const spread=[0,0,0],v=[]
  for(let k=0;k<3;k++){
    v.push((state(k,.1,0)[0]-state(k,0,0)[0])/.1)
    for(let step=0;step<80;step++)for(let i=0;i<42;i++){
      const [x,y,z]=state(k,step/8,i)
      assert.ok(x>=-2.52&&x<=2.76)
      const r=Math.hypot(y,z)
      assert.ok(r+.057<.53)
      spread[k]=Math.max(spread[k],r)
    }
  }
  close(spread[0],0)
  assert.ok(spread[1]>.18&&spread[1]<.2&&spread[2]>.4)
  assert.ok(v[0]<v[1]&&v[1]<v[2])
  w.update(2)
  close(w.targets.turbulent.children.at(-1).position.x,state(2,2,41)[0])
}
console.log("Smooth and turbulent flow OK")

{
  const {create,state}=await import('../docs/waterhammer/index.js')
  const w=create()
  const {surge}=await import('../docs/waterhammer/index.js')
  close(surge(1000,1200,1),1200000)
  close(2*30/1200,.05)
  for(let k=0;k<4;k++){
    const t=k*w.interval,s=state(t,.9)
    close(s.front,.5)
    close(s.pressure,k<2?1:-1)
    close(state(t,.05).pressure,0)
    close(state(t,1).displacement,0)
    close(state(t+.2*w.interval,.1).front,k%2?.7:.3)
    const dx=state(t+.1*w.interval,.05).displacement-state(t,.05).displacement
    close(dx,[.1,-.1,-.1,.1][k])
    close(dx,.1*state(t,.05).velocity)
    close(s.velocity,0)
    w.update(t)
    close(w.root.getObjectByName('wave direction').rotation.z,(k%2?-1:1)*Math.PI/2)
    close(w.root.getObjectByName('water direction').rotation.z,-state(t,0).velocity*Math.PI/2)
  }
  for(let i=0;i<50;i++){
    const t=i/5
    close(state(t,.75).displacement,-state(t+2*w.interval,.75).displacement)
    close(state(t,.76).front,state(t+4*w.interval,.76).front)
  }
}
console.log("Water hammer OK")

{
  const {create,state}=await import('../docs/cavitation/index.js')
  const w=create()
  for(const [t,v] of [[0,4],[4,2],[8,4]]){
    const a=state(t,-3),b=state(t,0)
    close(a.speed,v)
    close(b.speed,2*v)
    close(b.estimate,25-.499*3*v*v)
    assert.equal(b.risk,v===4)
    for(const x of [-3,-1.7,-1,0,.5,1,1.7,3]){
      const s=state(t,x)
      close(s.area*s.speed,v)
      close(s.estimate+.499*s.speed**2,25+.499*v*v)
    }
    assert.ok(!state(t,1.4).risk)
    w.update(t)
    close(w.targets.inlet.getObjectByName('speed').scale.y,v/4)
    const cloud=w.targets.pocket.getObjectByName('vapor')
    assert.equal(cloud.visible,v===4)
    assert.ok(cloud.children.some(m=>m.visible))
    for(const m of cloud.children.filter(m=>m.visible))assert.ok(m.position.x>=-1&&m.position.x<1.41)
  }
  w.update(.4)
  const bubble=w.targets.collapse.getObjectByName('cavity')
  assert.ok(bubble.visible&&bubble.scale.x===1)
  w.update(1.09)
  assert.ok(!bubble.visible)
}
console.log("Cavitation OK")

{
  const {create,state}=await import('../docs/viscosity/index.js')
  const w=create()
  const times=[1.8,3.6,7.2]
  for(const [k,t] of times.entries()){
    const {viscosity,speed}=state(k,0)
    close(speed*viscosity,1.6)
    close(state(k,t/2).y,0)
    close(state(k,t).y,-1.44)
    close(state(k,8.4).y,-1.44)
    w.update(.4)
    const part=Object.values(w.targets)[k]
    close(1.44-part.getObjectByName('ball').position.y,.4*speed)
  }
  close(state(2,1.8).y,.72)
  close(state(1,1.8).y,0)
}
console.log("Thick and thin liquids OK")

{
  const {create,state}=await import('../docs/tension/index.js')
  const w=create()
  for(let i=0;i<=90;i++){
    const t=i*.1,a=state(t,.04),b=state(t,.08)
    w.update(t)
    close(a.force,.002)
    close(b.force,.004)
    close(a.work,(a.area-state(0,.04).area)*.025)
    close(b.work,2*a.work)
    close(b.area,2*a.area)
    const pull=k=>w.targets.force.getObjectByName(k)
    close(pull('long').scale.y,2*pull('short').scale.y)
    for(const p of [w.targets.width,w.targets.film]){
      const wire=p.getObjectByName('wire'),sheet=p.getObjectByName('film')
      close(sheet.position.y-sheet.scale.y/2,wire.position.y)
      close(sheet.position.y+sheet.scale.y/2,1.9)
      close(sheet.scale.y,a.height*36)
    }
  }
  close(state(w.interval,.04).height,2*state(0,.04).height)
}
console.log("Surface tension OK")

{
  const {create,state}=await import('../docs/emulsion/index.js')
  const w=create()
  const big=state(0,0),little=state(1,0)
  close(big.count*big.r**3,little.count*little.r**3)
  close(big.speed/little.speed,4)
  close(state(0,w.interval).y,state(1,4*w.interval).y)
  const get=k=>w.root.getObjectByName(k)
  for(let j=0;j<200;j++){
    const t=j/20
    w.update(t)
    for(const [k,key] of ['large','small'].entries()){
      const s=state(k,t),g=get(key)
      close(g.position.y,s.y)
      assert.equal(g.children.length,s.count)
      for(const m of g.children){
        close(m.geometry.parameters.radius,s.r)
        assert.ok(Math.abs(g.position.y+m.position.y)+s.r<1.883)
        assert.ok(Math.hypot(m.position.x,m.position.z)+s.r<1.105)
      }
      if(s.y<1.35)close(state(k,t+.001).y-s.y,s.speed*.001)
    }
  }
  const groups=get('detail').children
  assert.equal(groups.filter(m=>m.name==='head').length,38)
  for(let j=1;j<groups.length;j+=2){
    const tail=groups[j],head=groups[j+1]
    assert.ok(head.position.length()>1)
    close(head.position.clone().normalize().dot(tail.position.clone().normalize()),1)
    assert.ok(tail.position.length()-tail.geometry.parameters.height/2<.908)
  }
}
console.log("Oil and water OK")

{
  const {create,state}=await import('../docs/osmosis/index.js')
  const w=create()
  const [a,b,c]=[0,1,2].map(n=>state(n*w.interval))
  assert.ok(a.forward>a.back&&c.forward<c.back)
  close(b.forward,b.back)
  close(b.osmotic,b.head)
  close(c.osmotic,b.osmotic)
  close(c.head,b.head)
  close(a.osmotic,c.applied)
  assert.ok(c.head+c.applied>c.osmotic)
  close(b.head,4903.325)
  for(const s of [a,b,c]){
    close(s.left+s.right,2)
    close(s.concentration*s.right,a.concentration)
  }
  for(let j=0;j<=150;j++){
    const t=j/10,s=state(t)
    w.update(t)
    const get=k=>w.root.getObjectByName(k)
    close(get('pure').scale.y,3.04*s.left)
    close(get('solution').scale.y,3.04*s.right)
    close(get('forward').scale.y,s.forward)
    close(get('back').scale.y,s.back)
    assert.equal(get('push').visible,!!s.applied)
    if(s.applied)close(get('piston').position.y-.0755,-2.245+3.04*s.right)
    let count=0
    w.root.traverse(m=>{
      if(m.name==='sugar'){
        const {x,y}=m.position
        assert.ok(x>.115&&x<3.1&&y< -2.245+s.right*3.04-.115)
        count++
      }
    })
    assert.equal(count,12)
  }
}
console.log("Osmosis OK")

{
  const {create,state}=await import('../docs/filters/index.js')
  const w=create()
  const {route}=state(0)
  const tip=route('grain',1)
  assert.ok(tip[1]<-2.4)
  close(route('fine',1)[0],2.228)
  for(let i=0;i<24;i++){
    close(route('fine',1,i)[1],-.738+.22*(i%8))
    if(i<16)close(route('grain',1,i)[1],-2.573+Math.floor(i/8)*.228)
  }
  assert.ok(route('air',1)[0]>4)
  for(let i=0;i<36;i++){
    const q=.1+i*.01
    assert.ok(route('air',q+.01)[1]<route('air',q)[1])
    if(i<23)assert.ok(route('air',.56+i*.01)[1]>=route('air',.55+i*.01)[1]-1e-8)
  }
  for(const factor of [1,2]){
    const dt=1e-5,q=.22,[x,,z]=route('air',q)
    const p=route('air',q+factor*dt),m=route('air',q-factor*dt)
    const v=Math.hypot(p[0]-m[0],p[2]-m[2])/(2*dt)
    const acc=Math.hypot(p[0]+m[0]-2*x,p[2]+m[2]-2*z)/dt**2
    assert.ok(Math.abs(acc/(v*v/1.074)-1)<1e-5)
  }
  for(let i=0;i<120;i++){
    const t=i*.1,s=state(t)
    w.update(t)
    close(w.root.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*s.pointer))
    assert.equal(s.fine,Math.floor(t*2))
    assert.ok(s.fine<24&&s.coarse<16)
    if(i)assert.ok(s.pointer>=state(t-.1).pointer)
  }
  close(state(12).pointer,state(0).pointer)
}
console.log("Filters and cyclones OK")

{
  const {create,state}=await import('../docs/avogadro/index.js')
  const w=create()
  const a=[0,1,2].map(k=>state(k,0,0))
  close(a[0].pressure,a[1].pressure)
  close(a[2].pressure,2*a[0].pressure)
  close(a[0].speed,2*a[1].speed)
  close(a[0].mass*a[0].speed**2,a[1].mass*a[1].speed**2)
  for(const [k,p] of Object.values(w.targets).entries()){
    const g=p.children[0]
    assert.equal(g.children.filter(m=>m.geometry?.type==='SphereGeometry').length,a[k].count)
    close(g.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*a[k].pressure))
    for(let i=0;i<a[k].count;i++){
      const s=state(k,i,0),next=state(k,i,.0001)
      close(Math.hypot(...next.position.map((v,j)=>v-s.position[j]))/.0001,s.speed)
      for(let j=0;j<30;j++){
        const [x,y,z]=state(k,i,j*.63).position
        assert.ok(Math.abs(x)<.76&&Math.abs(y)<1.07&&Math.abs(z)<.53)
      }
    }
  }
}
console.log("Counting gas particles OK")

{
  const {create,state}=await import('../docs/partialpressure/index.js')
  const w=create()
  const a=[0,1,2].map(k=>state(k,0,0))
  close(a[0].pressure+a[1].pressure,a[2].pressure)
  close(a[0].pressure,.8)
  close(a[1].pressure,.2)
  assert.equal(Array.from({length:20},(_,i)=>state(2,i,0)).filter(s=>s.oxygen).length,4)
  close(28*a[0].speed**2,32*a[1].speed**2)
  for(const [k,p] of Object.values(w.targets).entries()){
    const g=p.children[0]
    assert.equal(g.children.filter(m=>m.geometry?.type==='SphereGeometry').length,a[k].count)
    close(g.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*a[k].pressure))
    for(let i=0;i<a[k].count;i++){
      const s=state(k,i,0),next=state(k,i,.0001)
      close(Math.hypot(...next.position.map((v,j)=>v-s.position[j]))/.0001,s.speed)
      for(let j=0;j<30;j++){
        const [x,y,z]=state(k,i,j*.63).position
        assert.ok(Math.abs(x)<.76&&Math.abs(y)<1.07&&Math.abs(z)<.53)
      }
    }
  }
}
console.log("Partial pressures OK")

{
  const {create,state}=await import('../docs/realgas/index.js')
  const w=create()
  const [a,b,c]=[0,1,2].map(state)
  assert.ok(a.z>.99&&a.z<1&&b.z<.75&&c.z>1.4)
  for(const [i,p] of Object.values(w.targets).entries()){
    const s=state(i)
    close(s.pressure+s.pull,s.excluded)
    close(p.getObjectByName('needle').rotation.z,Math.PI*(.67-.67*s.z))
  }
  for(let k=0;k<45;k++){
    w.update(k*.22)
    const dots=w.targets.crowded.children[0].children.filter(m=>m.geometry?.type==='SphereGeometry')
    assert.equal(dots.length,48)
    for(const [i,d] of dots.entries()){
      const {x,y,z}=d.position
      assert.ok(Math.abs(x)<.726&&Math.abs(y)<1.046&&Math.abs(z)<.53)
      for(let j=0;j<i;j++)assert.ok(d.position.distanceTo(dots[j].position)>.328)
    }
  }
}
console.log("Real gases OK")

{
  const {create,state}=await import('../docs/dissolvedgas/index.js')
  const w=create()
  for(let j=0;j<=3;j++){
    const t=j*w.interval,s=state(t)
    w.update(t)
    close(s.fraction,[.25,.5,.125,.25][j])
    close(s.dissolved,16*s.fraction)
    close(s.excess,0)
    const count=w.targets.solution.children.filter(p=>p.name==='dissolved'&&p.visible)
    assert.equal(count.length,s.dissolved)
    assert.equal(w.targets.mix.children.filter(p=>p.material===count[0].material).length,s.fraction*8)
  }
  for(const [q,way] of [[.52,-1],[1.52,1],[2.52,-1]]){
    w.update(w.interval*q)
    const scale=k=>w.root.getObjectByName(k).scale.y
    assert.equal(Math.sign(scale('up')-scale('down')),way)
  }
}
console.log("Dissolved gas OK")

{
  const {create,state}=await import('../docs/zfactor/index.js')
  const w=create()
  for(let i=0;i<300;i++){
    const t=w.interval*i/100,s=state(t)
    w.update(t)
    const volume=k=>(w.targets[k].getObjectByName('piston').position.y+1.522)/.279
    close(volume('ideal'),10)
    close(volume('reading')/volume('ideal'),s.z)
    if(i%100===0){
      close(s.z,[1,.8,1.2][i/100])
      const code=place=>[...'abcdefg'].filter(key=>w.root.getObjectByName(place+key).visible).join('')
      assert.equal(code('whole'),['bc','abcdef','bc'][i/100])
      assert.equal(code('tenth'),['abcdef','abcdefg','abdeg'][i/100])
    }
    assert.ok(s.z>=.8-1e-9&&s.z<=1.2+1e-9)
  }
}
console.log("Gas compressibility factor OK")

{
  const {create,state}=await import('../docs/vapourpressure/index.js')
  const w=create()
  for(let j=0;j<4;j++){
    const t=j*w.interval,s=state(t)
    assert.equal(s.degrees,j%2?80:90)
    assert.ok(Math.abs(s.pressure-(j%2?47.37:70.12))<.01)
    assert.deepEqual(s.boiling,[false,j%2===0])
    w.update(t)
    for(const [i,k] of ['sea','mountain'].entries())
      assert.equal(w.targets[k].getObjectByName('bubbles').visible,s.boiling[i])
    const scale=w.targets.limit,column=scale.getObjectByName('pressure')
    const level=column.position.y+column.scale.y/2
    assert.ok(level<scale.getObjectByName('coast').position.y)
    if(j%2===0)close(level,scale.getObjectByName('highland').position.y)
    else assert.ok(level<scale.getObjectByName('highland').position.y)
  }
}
console.log("Vapour pressure and boiling OK")

{
  const {create,state}=await import('../docs/raoult/index.js')
  const w=create()
  for(const [k,p] of Object.values(w.targets).entries()){
    const s=state(k),m=p.getObjectByName('liquid').children,v=p.getObjectByName('vapor').children
    close(s.pressure,[1,.75,.5][k])
    close(s.solvent/8,s.pressure)
    close(p.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*s.pressure))
    assert.equal(m.length,8)
    assert.equal(m.filter(a=>a.name==='solute').length,2*k)
    assert.equal(v.length,4-k)
    for(let i=0;i<50;i++){
      w.update(i*.19)
      assert.ok(v.every(a=>a.name==='solvent'&&a.position.y>.07&&a.position.y<1.09))
      assert.ok(m.every(a=>a.position.y<-.26))
    }
  }
}
console.log("Raoult’s law OK")

{
  const {create,state}=await import('../docs/phasediagram/index.js')
  const w=create()
  const {boundary}=await import('../docs/phasediagram/index.js')
  for(let d=0;d<2;d++){
    close(boundary(0,1)[d],boundary(1,0)[d])
    close(boundary(1,0)[d],boundary(2,0)[d])
    assert.ok(state(2*w.interval).point[d]>boundary(2,1)[d])
  }
  for(let i=1;i<=20;i++)for(let k=0;k<3;k++){
    const a=boundary(k,(i-1)/20),b=boundary(k,i/20)
    assert.ok(a[1]<b[1]&&(k===1?a[0]>b[0]:a[0]<b[0]))
  }
  for(let i=0;i<6;i++){
    const t=i*w.interval,s=state(t)
    w.update(t)
    close(w.root.getObjectByName('selected').position.x,s.point[0])
    close(w.root.getObjectByName('selected').position.y,s.point[1])
    assert.equal(w.root.getObjectByName('ice').visible,i%3!==2)
    assert.equal(w.root.getObjectByName('liquid').visible,i%3===1)
  }
  assert.ok(state(0).point[1]<state(3).point[1])
}
console.log("Phase diagram OK")

{
  const {create,state}=await import('../docs/distillation/index.js')
  const w=create()
  const count=g=>g.children.filter(m=>m.name==='gold').length/g.children.length
  for(let j=0;j<4;j++){
    const t=j*w.interval,k=j%2,s=state(t)
    close(s.x,k?.75:.5)
    close(s.y,k?.9:.75)
    close(s.y/(1-s.y),3*s.x/(1-s.x))
    assert.ok(s.x<s.y&&s.y<1)
    w.update(t)
    const a=w.root.getObjectByName('feed'+k),b=w.root.getObjectByName('sample'+k)
    assert.ok(a.visible&&b.visible&&!w.root.getObjectByName('sample'+(1-k)).visible)
    close(count(a),s.x)
    close(count(b),s.y)
    const stream=w.targets.cooler.children.find(m=>m.visible&&m.isGroup)
    assert.equal(stream.children.length,s.count)
    close(stream.children.filter(m=>m.material===b.children.at(-1).material).length/s.count,s.y)
  }
  close(state(0).y,state(w.interval).x)
}
console.log("Distillation OK")

{
  const {create,state}=await import('../docs/crystals/index.js')
  const w=create()
  const step=w.interval,get=k=>w.root.getObjectByName(k)
  for(const n of [0,1,2,3,4]){
    const s=state(n*step)
    const lattice=s.sites.filter(([x,y,z])=>Math.abs(x)<.571&&y<.102&&Math.abs(z-.102)<1e-6)
    assert.equal(lattice.length,s.warm?8:20)
    assert.equal(s.sites.length-lattice.length,s.warm?24:12)
  }
  for(const i of [0,2]){
    const s=state((i+.5)*step)
    close(s.exchange,1)
    assert.ok(Math.abs(s.sites[s.index][0])>1.246)
    close(s.sites[28][0],.546)
  }
  let angle
  for(let j=0;j<=240;j++){
    const t=j/20,s=state(t)
    assert.equal(s.sites.length,32)
    w.update(t)
    angle??=get('needle').rotation.z
    close(get('needle').rotation.z,angle)
    close(get('temperature').scale.y,.361+s.warm*1.15)
    s.sites.forEach(([x,y,z],i)=>{
      assert.ok(Math.abs(x)<2.02&&y> -1.292&&y<1.872&&Math.abs(z)<.762)
      for(let k=0;k<i;k++){
        const [a,b,c]=s.sites[k]
        assert.ok(Math.hypot(a-x,b-y,c-z)>.302)
      }
      assert.ok(get('portion'+i).visible)
      close(get('portion'+i).position.x,x-1.157)
    })
  }
  assert.ok(state(2*step).warm>state(0).warm)
  const T=await import('../docs/lib/three.module.min.js')
  const {picker}=await import('../docs/lib/picking.js')
  const select=picker(w.targets)
  for(const t of [0,6,12]){
    w.update(t)
    w.root.updateMatrixWorld(true)
    for(const [i,k] of [[0,'crystal'],[12,t===6?'solution':'crystal'],[26,'solution']]){
      const p=get('portion'+i).getWorldPosition(new T.Vector3())
      p.z=4
      assert.equal(select(new T.Raycaster(p,new T.Vector3(0,0,-1))),k)
    }
  }
}
console.log("Dissolving and crystals OK")

{
  const {create,state}=await import('../docs/heattransfer/index.js')
  const w=create()
  for(let k=0;k<100;k++){
    const t=k*.066
    w.update(t)
    for(let i=0;i<9;i++){
      const s=state(i,t)
      close(s.warmth,1-i/8)
      close(w.root.getObjectByName('site'+i).position.y,s.y)
      assert.ok(Math.abs(s.drift)<=.064)
      const [x,y,z]=s.loop
      const dy=state(i,t+.0001).loop[1]-y
      if(Math.abs(x)>.01)assert.ok(dy*x<0)
      close((x/.666)**2+(y/1.226)**2,1)
      close(w.root.getObjectByName('parcel'+i).position.y,y)
      close(w.root.getObjectByName('ray'+i).position.x,.52*(i%3-1))
      close(s.ray[2],0)
      if(s.ray[1]<1.1)close(state(i,t+.001).ray[1]-s.ray[1],.001*.89*2.246)
    }
  }
}
console.log("Conduction, convection and radiation OK")

{
  const {create,state}=await import('../docs/heatcapacity/index.js')
  const w=create()
  for(let i=0;i<10;i++){
    const t=w.interval*i
    w.update(t)
    const [a,b,c]=[0,1,2].map(k=>state(k,t))
    close(a.energy,b.energy)
    close(b.energy,c.energy)
    close(b.rise,2*c.rise)
    for(const [k,p] of Object.values(w.targets).entries()){
      const s=state(k,t)
      close(s.mass*s.c*s.rise,5000*(i%5))
      close(p.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*s.rise/50))
      const lights=p.children[0].children.filter(m=>m.name.startsWith('energy'))
      assert.equal(lights.filter(m=>m.material.color.getHex()===0xffad37).length,i%5)
    }
  }
  close(w.targets.double.getObjectByName('water').geometry.parameters.height,
    2*w.targets.water.getObjectByName('water').geometry.parameters.height)
}
console.log("Heat capacity OK")

{
  const {create,state}=await import('../docs/latentheat/index.js')
  const w=create()
  for(let i=0;i<360;i++){
    const t=i/20,s=state(t)
    close(s.q,3007.6*t/18)
    close(s.ice+s.water+s.steam,1)
    close(s.q,(1-s.ice)*333+s.degrees*4.186+s.steam*2256)
    if(s.ice>0)close(s.degrees,0)
    if(s.steam>0)close(s.degrees,100)
    w.update(t)
    close(w.root.getObjectByName('energy').position.x,-3.37+3.85*t/18)
    close(w.root.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*s.degrees/100))
    const liquid=w.root.getObjectByName('water')
    if(s.water>0)close(liquid.scale.y,1.84*s.water)
  }
  assert.ok(state(1).ice>0&&state(1).water>0)
  assert.ok(state(3).degrees>0&&state(3).degrees<100)
  assert.ok(state(5).steam>0)
  close(state(18).ice,1)
  assert.ok(w.targets.melting.getObjectByName('ice'))
  assert.ok(w.targets.warming.getObjectByName('needle'))
}
console.log("Latent heat OK")

{
  const {create,state}=await import('../docs/thermalexpansion/index.js')
  const w=create()
  for(let k=0;k<4;k++){
    const t=k*w.interval,s=state(t)
    w.update(t)
    close(s.brass*1000,1.9*(k%2))
    close(s.steel*1000,1.2*(k%2))
    const bars=w.targets.strips.children.slice(-2)
    close(bars[0].scale.x,2.96*(1+100*s.brass))
    close(bars[1].scale.x,2.96*(1+100*s.steel))
    for(const bar of bars)close(bar.position.x-bar.scale.x/2,-3.333)
    const ring=w.targets.hole.getObjectByName('ring')
    const {radius,tube}=ring.geometry.parameters
    close((radius-tube)*ring.scale.x,.873*s.scale)
    close((radius+tube)*ring.scale.y,1.321*s.scale)
    assert.ok((radius-tube)*s.scale>.864)
    const atoms=w.targets.spacing.children
    for(const a of atoms)close(a.geometry.parameters.radius*a.scale.x,.168)
    assert.ok(Math.abs(atoms[6].position.x-atoms[0].position.x-6*.479*s.scale)<.11)
  }
}
console.log("Thermal expansion OK")

{
  const {create,state}=await import('../docs/heatpump/index.js')
  const w=create()
  const [qc,work,qh]=Object.values(w.targets).map(p=>p.getObjectByName('energy').children.length)
  assert.deepEqual([qc,work,qh],[3,1,4])
  close(qc+work,qh)
  close(qh-qc,1)
  assert.deepEqual([1,10,14,22].map(t=>state(t).vapor),[false,true,true,false])
  assert.deepEqual([1,10,14,22].map(t=>state(t).high),[false,false,true,true])
  for(let i=0;i<240;i++){
    const t=i/10,s=state(t),next=state(t+.01)
    close(s.position[0],state(t+24).position[0])
    assert.ok(s.high?s.position[0]>=0:s.position[0]<=0)
    assert.ok(s.high?next.position[1]<=s.position[1]:next.position[1]>=s.position[1])
    assert.ok(Math.hypot(...s.position.map((v,k)=>v-next.position[k]))<.014)
  }
  close(state(12).position[1],1.76)
  close(state(24).position[1],-1.76)
  for(let i=0;i<47;i++){
    assert.ok(state(11,i).vapor&&state(13,i).vapor)
    assert.ok(!state(23,i).vapor)
  }
  assert.ok(state(.1,1).vapor&&!state(.1,0).vapor)
}
console.log("Fridge and heat pump OK")

{
  const {create,state}=await import('../docs/thermostat/index.js')
  const w=create()
  for(let k=0;k<2;k++){
    let heat=0,lost=0
    for(let j=0;j<180;j++){
      const t=j/20,s=state(k,t),next=state(k,t+.05)
      assert.ok(s.power===0||s.power===1)
      close(next.temperature-s.temperature,.05*(s.power-s.loss))
      heat+=s.power*.05
      lost+=s.loss*.05
      w.update(t)
      close(w.root.getObjectByName('switch'+k).rotation.z,s.on?0:.327)
      assert.equal(w.root.getObjectByName('heater'+k).material.color.getHex(),s.on?0xf25e36:0xb8d0e5)
      const m=w.root.getObjectByName('column'+k)
      close(m.position.y+m.scale.y/2,-.657+.763*s.temperature)
    }
    close(heat,lost)
    close(heat/9,(k+1)/3)
    assert.ok(state(k,0).on&&!state(k,k?6:3).on)
    const up=state(k,k?3:1.5),down=state(k,k?7.5:6)
    close(up.temperature,down.temperature)
    assert.ok(up.on&&!down.on)
  }
}
console.log("Thermostat OK")

{
  const {create,state}=await import('../docs/regulator/index.js')
  const w=create()
  const s=[0,3,6].map(state)
  assert.ok(s[1].gap>s[0].gap&&s[1].pressure<s[0].pressure)
  close(s[2].gap,0)
  for(let i=0;i<150;i++){
    const t=i/10,r=state(t)
    w.update(t)
    close(w.targets.plug.userData.anchor[1],-1.1335-r.gap)
    close(w.targets.diaphragm.userData.anchor[1],.872-.54*r.gap)
    close(1-r.gap/.68*.2,r.pressure)
    close(w.root.getObjectByName('plate').position.y,.927-r.gap)
    close(w.root.getObjectByName('stem').position.y,-r.gap)
    close(w.root.getObjectByName('spring').position.y,1.017-r.gap)
    close(w.root.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*(r.pressure-.8)/.25))
    const flow=w.root.getObjectByName('stream')
    assert.equal(flow.visible,r.gap>0)
    if(flow.visible)for(const m of flow.children){
      const {x,y}=m.position
      if(y>-1.06&&y<-.865)assert.ok(Math.abs(x)<.332)
      if(Math.abs(x)<.589)assert.ok(y>-1.06-r.gap)
    }
  }
}
console.log("Pressure regulator OK")

{
  const {create,state}=await import('../docs/levelcontrol/index.js')
  const w=create()
  let drawn=0,fill=0
  const h=1e-5
  for(let j=0;j<480;j++){
    const t=j/40,s=state(t)
    assert.ok(s.level>.4&&s.level<.8)
    close(1-s.level,s.input)
    assert.ok(Math.abs((state(t+h).level-s.level)/h-(s.input-s.out))<3e-6)
    drawn+=s.out/40
    fill+=(1-s.level)*(1-Math.exp(-.025))+s.out*(.025-1+Math.exp(-.025))
    w.update(t)
    const get=k=>w.root.getObjectByName(k)
    close(get('water').position.y+get('water').scale.y/2,s.y)
    close(get('float').position.y,s.y)
    close(get('float').position.x+2.738,3.86*Math.cos(s.angle))
    close(get('valve').position.y-1.926,1.03*Math.sin(get('lever').rotation.z))
    close(get('jet').scale.x**2,.167**2*s.input)
    close(get('sideJet').scale.x,get('jet').scale.x)
    close(get('sideJet').scale.y,1)
    assert.ok(2*get('sideJet').scale.z<s.gap)
    close(get('pump').rotation.z,-s.volume*2*Math.PI/.8)
  }
  close(drawn,fill)
  for(const t of [6,12])assert.ok(Math.abs(state(t).level-state(t-1e-8).level)<1e-8)
  assert.ok(state(4.5).level<.405&&state(4.5).gap>state(0).gap)
  close(state(0).level,state(12).level)
}
console.log("Tank level control OK")

{
  const {create,state}=await import('../docs/periodic/index.js')
  const w=create()
  const pairs=['Li Na','Be Mg','B Al','C Si','N P','O S','F Cl','Ne Ar']
  for(let n=0;n<=8;n++){
    const t=n*w.interval,s=state(t)
    w.update(t)
    assert.equal(s.pair.join(' '),pairs[n%8])
    assert.equal(s.valence,n%8+1)
    assert.deepEqual(s.numbers,[2+s.valence,10+s.valence])
    for(let i=0;i<2;i++){
      assert.ok(w.root.getObjectByName(s.pair[i]).visible)
      let count=0
      for(let j=0;j<8;j++){
        if(w.root.getObjectByName('dot'+i+'-'+j).visible)count++
        assert.equal(w.root.getObjectByName('tile'+i+'-'+j).position.z>0,j===n%8)
      }
      assert.equal(count,s.valence)
    }
  }
}
console.log("Periodic table OK")

{
  const {create,state}=await import('../docs/reactionrate/index.js')
  const w=create()
  const step=w.interval
  const keys=['angle','energy','reaction']
  for(let i=0;i<3;i++){
    const near=state(i,step)
    close(near.x[1],0)
    assert.ok(near.v[0]>0&&near.v[1]<0)
    assert.ok(state(i,1.4*step).v[0]<0&&state(i,1.4*step).v[1]>0)
    assert.equal(near.facing,i!==0)
    assert.equal(near.energy>=1,i!==1)
    assert.equal(state(i,step*2).product,i===2)
    for(let j=0;j<160;j++){
      const t=j*step/80,s=state(i,t),next=state(i,t+.00001)
      const [a,b,c]=s.x
      close(a+b+c,0)
      const aSpeed=(next.x[0]-a)*1e5,bSpeed=(next.x[1]-b)*1e5,cSpeed=(next.x[2]-c)*1e5
      close(aSpeed+bSpeed+cSpeed,0)
      close((aSpeed**2+bSpeed**2+cSpeed**2)/2,s.energy)
      close(s.product?b-a:c-b,.749)
      assert.ok(b-a>.748&&c-b>.748)
      w.update(t)
      const get=k=>w.root.getObjectByName(keys[i]+k)
      s.x.forEach((x,k)=>close(get(k).position.x,x))
      close(get('bond').position.x,s.product?(a+b)/2:(b+c)/2)
      assert.equal(get(0).material.color.getHex(),0xf25e36)
      assert.equal(get(i===0?2:1).material.color.getHex(),0xffad37)
    }
  }
  assert.ok(Math.abs(Math.exp(52000/8.314462618*(1/300-1/310))-1.96)<.01)
}
console.log("Reaction rate OK")

{
  const {create,state}=await import('../docs/catalysts/index.js')
  const w=create()
  const [a,b]=[0,1].map(k=>Array.from({length:5},(_,j)=>state(k,j*w.interval).position[1]))
  close(a[0],b[0])
  close(a[4],b[4])
  assert.ok(b[2]<b[1]&&b[2]<b[3]&&a[2]>Math.max(...b))
  for(const i of [0,4])assert.ok(Math.max(...b)-b[i]<Math.max(...a)-a[i])
  for(let j=0;j<300;j++){
    const t=j/20
    w.update(t)
    for(const k of [0,1]){
      const s=state(k,t)
      close(s.kf/s.kr,3)
      const m=w.root.getObjectByName('amount'+k)
      close(m.position.x-m.scale.x/2,-5.374/2)
      if(t)close(m.scale.x/5.374,s.fraction)
      assert.ok(s.fraction<=.75)
      const next=state(k,t+1e-6)
      assert.ok(Math.abs((next.fraction-s.fraction)*1e6-(s.kf*(1-s.fraction)-s.kr*s.fraction))<4e-6)
      const marker=w.root.getObjectByName('tracer'+k)
      close(marker.position.y,s.position[1])
      if(t<=6)close(s.position[1],state(k,12-t).position[1])
    }
    assert.ok(state(1,t).fraction>=state(0,t).fraction)
  }
  assert.ok(state(1,1.5).fraction-state(0,1.5).fraction>.25)
  assert.ok(.75-state(0,12).fraction<.001)
}
console.log("Catalysts OK")

{
  const {create,state}=await import('../docs/equilibrium/index.js')
  const w=create()
  const seen=new Set()
  for(let n=0;n<40;n++){
    const t=n*w.interval,s=state(t),next=state(t+w.interval)
    const a=s.gold.filter(Boolean).length,b=s.gold.length-a
    assert.equal(a,5)
    assert.equal(b,15)
    close(s.kf*a,s.kr*b)
    close(s.kf*a*w.interval,1)
    close(s.kf/s.kr,3)
    const changed=s.gold.map((v,i)=>v!==next.gold[i]?i:-1).filter(i=>i>=0)
    assert.deepEqual(changed,[s.forward,s.reverse].sort((a,b)=>a-b))
    assert.ok(s.gold[s.forward]&&!s.gold[s.reverse])
    seen.add(s.forward)
    w.update(t+.87)
    close(w.root.getObjectByName('out').position.x,-w.root.getObjectByName('back').position.x)
    s.gold.forEach((gold,i)=>assert.equal(w.root.getObjectByName('site'+i).material.color.getHex(),gold?0xffad37:0x16cbbe))
  }
  assert.equal(seen.size,20)
  assert.ok(state(0).gold[0]&&!state(w.interval).gold[0])
  assert.deepEqual(state(0),state(20*w.interval))
}
console.log("Chemical equilibrium OK")

{
  const {create,state}=await import('../docs/ph/index.js')
  const w=create()
  for(const [i,k] of ['acid','neutral','base'].entries()){
    const ph=i+6
    for(let n=0;n<=60;n++){
      const t=n/10,s=state(ph,t)
      close(-Math.log10(s.hydronium),ph)
      close(-Math.log10(s.hydroxide),14-ph)
      close(s.hydronium*s.hydroxide*1e14,1)
      assert.deepEqual(s.counts,[[100,1],[10,10],[1,100]][i])
      const positions=[]
      const totals=[0,0]
      w.update(t)
      w.targets[k].traverseVisible(m=>{
        if(!m.name.startsWith(k+'-'))return
        const n=+m.name.split('-')[1],{x,y,z}=m.position
        totals[n]++
        assert.equal(m.material.color.getHex(),n?0x2c8cf0:0xf25e36)
        assert.ok(Math.abs(x)<1.01&&Math.abs(y)<2.01&&Math.abs(z)<.57)
        for(const v of positions){
          assert.ok(v.distanceTo(m.position)>.164)
          if(t%3===0)assert.ok(Math.hypot(v.x-x,v.y-y)>.17)
        }
        positions.push(m.position)
      })
      assert.deepEqual(totals,s.counts)
    }
  }
  close(state(6,0).mix,0)
  close(state(7,w.interval).mix,1)
  for(const id of ['acid','neutral','base']){
    w.update(.5,id)
    for(const k of ['acid','neutral','base']){
      const visible=w.targets[k].children[0].visible
      assert.equal(visible,k==='neutral'||id==='neutral'||k===id)
    }
  }
}
console.log("Acids and pH OK")

{
  const {create,state}=await import('../docs/titration/index.js')
  const w=create()
  for(let j=0;j<=600;j++){
    const t=j*w.interval/100,s=state(t)
    close(s.h-1e-14/s.h,(.2-s.dose*.05)/s.volume)
    if(j)assert.ok(s.ph>state((j-1)*w.interval/100).ph)
    if(j%100===0){
      w.update(t)
      close(w.root.getObjectByName('pointer').position.y,(s.ph-7)*.303)
      close(w.root.getObjectByName('column').scale.y,2.07-.344*j/100)
      const count=Array.from({length:4},(_,i)=>w.root.getObjectByName('unit'+i)).filter(o=>o.visible)
      assert.equal(count.length,Math.abs(4-j/100))
    }
  }
  close(state(4*w.interval).ph,7)
  close(state(0).ph,2)
  assert.ok(state(5*w.interval).ph>11)
  assert.deepEqual(state(7*w.interval),state(0))
}
console.log("Titration OK")

{
  const {create,state}=await import('../docs/chromatography/index.js')
  const w=create()
  for(let k=0;k<=300;k++){
    const t=w.interval*k/100,a=state(t)
    w.update(t)
    close(a.front*a.front,64*k/300)
    if(k){
      close(a.slow/a.front,.25)
      close(a.fast/a.front,.75)
      assert.ok(a.slow<a.fast&&a.fast<a.front)
    }
    for(const [name,y] of [['edge',a.front],['slow0',a.slow],['slow1',a.slow],['fast1',a.fast],['fast2',a.fast]])
      close(w.root.getObjectByName(name).position.y,-1.87+.48*y)
  }
  assert.deepEqual(state(3*w.interval),{front:8,slow:2,fast:6})
  assert.deepEqual(state(4*w.interval),state(0))
}
console.log("Chromatography OK")

{
  const {create,state}=await import('../docs/electrolysis/index.js')
  const w=create()
  const get=k=>w.root.getObjectByName(k)
  const peak=state(5)
  assert.ok(Math.abs(peak.amount-.01)<1e-5)
  close(peak.amount/state(2.5).amount,2)
  for(let j=0;j<=200;j++){
    const t=j*.05,s=state(t)
    close(s.amount,state(10-t).amount)
    close(s.charge,s.amount*2*96485)
    close(s.widths[0]+s.widths[1],1.1)
    close(state(t+.001).charge-s.charge,s.direction*.386)
    w.update(t)
    close(get('left').scale.x,s.widths[0])
    close(get('right').scale.x,s.widths[1])
    assert.equal(get('lamp').visible,t<5||t===10)
    assert.equal(get('source').visible,!get('lamp').visible)
    close(get('direction').rotation.z,-Math.PI*s.direction/2)
    let count=0
    w.root.traverse(m=>{
      if(m.name==='electron'){
        count++
        assert.ok(m.position.y>=.53)
        assert.ok(Math.abs(m.position.x)>=.638)
      }
    })
    assert.equal(count,14)
  }
  for(const t of [1.59,8.41]){
    w.update(t)
    const before=['positive','negative','electron'].map(k=>get(k).position.clone())
    w.update(t+.01)
    const speed=i=>get(['positive','negative','electron'][i]).position.clone().sub(before[i])
    assert.ok(speed(0).x*state(t).direction>0)
    assert.ok(speed(1).x*state(t).direction<0)
    assert.ok(speed(2).x*state(t).direction>0)
  }
}
console.log("Batteries and electrolysis OK")

{
  const {create,state}=await import('../docs/stretch/index.js')
  const w=create()
  const at=i=>state(w.interval*i),start=at(0),L=start.thin
  close(L,start.thick)
  for(let j=0;j<100;j++){
    const s=at(j*.03)
    close(s.thin-L,4*(s.thick-L))
  }
  close(at(2).thin,L)
  close(at(2).force,0)
  close(at(5).force,0)
  close(at(5).thick,L)
  assert.ok(at(5).thin>L&&at(5).thin<at(4).thin)
  assert.ok(at(7).thin>at(6).thin&&at(7).force<at(6).force)
  assert.ok(at(7).neck>0&&at(7).gap===0&&at(8).gap>0)
  assert.deepEqual(at(10),start)
  const get=key=>w.root.getObjectByName(key)
  for(let i=0;i<=200;i++){
    const t=i*.05,s=at(t)
    w.update(t*w.interval)
    close(get('thin grip').position.y,s.thin-1.71)
    close(get('thick grip').position.y,s.thick-1.71)
    const low=get('lower neck'),high=get('upper neck')
    close(high.position.y-low.position.y,s.gap)
    for(const m of [low,high]){
      const p=m.geometry.attributes.position
      const ends=Array.from({length:p.count},(_,j)=>[Math.abs(p.getY(j)),Math.hypot(p.getX(j),p.getZ(j))])
      const radius=near=>Math.max(...ends.filter(([y])=>near?y<1e-7:y>.34).map(([,r])=>r))
      assert.ok(Math.abs(radius(true)-.208*(1-s.neck))<1e-6)
      assert.ok(Math.abs(radius(false)-.208)<1e-6)
    }
  }
  w.update(0,'thin')
  assert.equal(w.targets.thick.visible,false)
  w.update(0,'thick')
  assert.ok(w.targets.thin.visible&&w.targets.thick.visible)
  w.update(0,'neck')
  assert.equal(w.targets.thick.visible,false)
  w.update()
  assert.ok(w.targets.thick.visible)
}
console.log("Stretching and snapping OK")

{
  const {create,state}=await import('../docs/bending/index.js')
  const w=create()
  const L=6.46
  const top=state(0),bottom=state(0,true)
  close(top.h*top.b,bottom.h*bottom.b)
  close(bottom.h,2*top.h)
  close(top.sag,4*bottom.sag)
  close(2*state(w.interval).sag,top.sag)
  close(state(2*w.interval).sag,0)
  const get=key=>w.root.getObjectByName(key)
  for(let j=0;j<=72;j++){
    const t=j*w.interval/18
    w.update(t)
    for(const k of [0,1]){
      const {at,y,h,sag}=state(t,k)
      close(at(0).y,y)
      close(at(1).y,y)
      close(at(.5).y,y-sag)
      close(at(.5).a,0)
      close(at(.25).y,y-11*sag/16)
      close(at(.25).a,-at(.75).a)
      close(get(k?'lower head':'upper head').position.y,y-sag+h/2)
      const m=get((k?'edge':'flat')+' mark 7')
      close(m.position.x,-L/16)
      close(m.position.y,at(7/16).y)
      close(m.rotation.z,at(7/16).a)
      const distance=v=>at(9/16,v).x-at(7/16,v).x
      close(distance(0),L/8)
      if(sag>1e-6)assert.ok(distance(h/2)<L/8&&distance(-h/2)>L/8)
    }
  }
  // Test the rendered face directly as well as its material coordinates.
  for(const i of [0,1,2]){
    const t=i*w.interval
    w.update(t)
    const {at,h}=state(t)
    const p=w.targets.layers.children[0].geometry.attributes.position
    for(const u of [0,.25,.5,.75,1]){
      const {x,y}=at(u,h/2)
      assert.ok(Array.from({length:p.count},(_,j)=>Math.hypot(p.getX(j)-x,p.getY(j)-y)).some(d=>d<1e-5))
    }
  }
  for(const focus of ['flat','layers','edge','']){
    w.update(w.interval,focus)
    assert.equal(w.targets.edge.visible,!focus||focus==='edge')
  }
}
console.log("Beam bending OK")

{
  const {create,state}=await import('../docs/buckling/index.js')
  const w=create()
  const [left,right]=[false,true].map(side=>state(w.interval*2,side))
  close(right.critical,4*left.critical)
  close(state(w.interval,true).force,left.critical)
  close(state(w.interval,true).at(.25).x,0)
  assert.ok(left.at(.25).x*left.at(.75).x>0)
  assert.ok(right.at(.25).x*right.at(.75).x<0)
  for(let j=0;j<360;j++){
    const t=w.interval*j/90
    w.update(t)
    const dials=w.targets.loads.getObjectsByProperty('name','needle')
    const loads=w.root.getObjectsByProperty('name','push')
    for(const i of [0,1]){
      const {at,force,critical}=state(t,i)
      close(at(0).x,0)
      close(at(1).x,0)
      if(i)close(at(.5).x,0)
      close(at(.25).x,at(.75).x*(i?-1:1))
      assert.ok(force>=0&&force<=critical)
      if(Math.abs(at(.25).x)>1e-9)close(force,critical)
      close(dials[i].rotation.z,Math.PI*(.67-1.34*force/4))
      close(loads[i].scale.y,force/4)
      const strip=w.targets[i?'brace':'pins'].getObjectByName('strip')
      const pos=strip.geometry.attributes.position
      for(const u of [.25,.5,.75]){
        const {x,y,angle}=at(u)
        const expected=x+.0885*Math.cos(angle),height=y-.0885*Math.sin(angle)
        assert.ok(Array.from({length:pos.count},(_,k)=>Math.hypot(pos.getX(k)-expected,pos.getY(k)-height)).some(d=>d<1e-5))
      }
    }
  }
  w.update(w.interval,'pins')
  assert.ok(w.targets.pins.visible&&w.targets.pins.getObjectByName('push').visible)
  assert.ok(!w.targets.brace.visible)
  w.update(2*w.interval,'brace')
  assert.ok(w.targets.brace.visible&&!w.targets.pins.visible)
  w.update(w.interval,'loads')
  assert.ok(Object.values(w.targets).every(g=>g.visible))
  close(state(3*w.interval).force,0)
}
console.log("Buckling OK")

{
  const {create,state}=await import('../docs/fatigue/index.js')
  const w=create()
  const at=i=>state(w.interval*i)
  const inv=i=>1/Math.sqrt(at(i).a)
  const increment=inv(1)-inv(0)
  assert.ok(increment<0)
  for(let j=1;j<=6;j++){
    close(inv(j)-inv(j-1),increment)
    close(at(j).force,at(0).force)
    assert.ok(at(j).ligament<at(j-1).ligament)
    if(j>1)assert.ok(at(j).a-at(j-1).a>at(j-1).a-at(j-2).a)
  }
  assert.ok(!at(6).broken&&at(6).ligament>0)
  assert.ok(at(7).broken&&at(7).ligament===0&&at(7).gap>0)
  assert.deepEqual(at(8),at(0))
  const get=key=>w.root.getObjectByName(key)
  for(let j=0;j<320;j++){
    const q=j/40,s=at(q)
    w.update(q*w.interval)
    if(j>0)assert.ok(s.a>=at(q-.025).a-1e-8)
    if(q<6)close(inv(q),inv(0)+q*increment)
    close(get('tip').position.x,s.tip)
    const [x,y,z]=w.targets.tip.userData.anchor
    close(x,get('tip').position.x)
    close(y,get('tip').position.y)
    assert.ok(z>.4)
    close(get('gold').scale.x,s.ligament)
    assert.equal(get('gold').visible,!s.broken)
    for(let k=0;k<=6;k++){
      const mark=get('mark '+k)
      assert.equal(mark.visible,k<=s.blocks)
      close(mark.position.x,at(k).tip)
    }
    for(const [key,d] of [['upper',1],['lower',-1]]){
      const p=get(key).geometry.attributes.position
      const nearest=x=>Math.min(...Array.from({length:p.count},(_,k)=>Math.abs(p.getX(k)-x)<1e-6?d*p.getY(k):Infinity))
      assert.ok(Math.abs(nearest(-1.805)-s.opening-s.gap/2)<1e-6)
      assert.ok(Math.abs(nearest(s.tip)-s.gap/2)<1e-6)
      assert.ok(Math.abs(nearest(1.805)-s.gap/2)<1e-6)
    }
  }
}
console.log("Metal fatigue OK")

{
  const {create,state}=await import('../docs/adiabatic/index.js')
  const w=create()
  for(const [k,v] of [1,.5,1,2,1].entries())close(state(k*w.interval).volume,v)
  for(let i=0;i<=120;i++){
    const t=i*.1,s=state(t)
    close(s.pressure*s.volume**1.4,1)
    close(s.temperature*s.volume**.4,1)
    close(s.slow*s.volume,1)
    close((state(t+1e-5).distance-state(t-1e-5).distance)/2e-5,Math.sqrt(s.temperature))
    w.update(t)
    for(const name of ['insulated','bare'])close(w.root.getObjectByName(name).position.y,1.25*s.volume-1.5)
    close(w.targets.squeeze.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*s.pressure/3))
    close(w.targets.slow.getObjectByName('needle').rotation.z,Math.PI*(.67-1.34*s.slow/3))
  }
  assert.equal(Math.round(293.15*state(2).temperature-273.15),114)
  assert.equal(Math.round(293.15*state(6).temperature-273.15),-51)
}
console.log("Fast compression and expansion OK")

{
  const {create,state}=await import('../docs/throttling/index.js')
  const w=create()
  for(let n=0;n<=390;n++){
    const t=n*w.interval/100,s=state(t)
    close(s.changes[0],s.dp/2)
    close(s.changes[1],0)
    close(s.changes[2],-s.dp/2)
    if(n%10===0){
      w.update(t)
      for(const [i,id] of ['cool','ideal','warm'].entries()){
        const g=w.targets[id]
        close(g.getObjectByName('reading').position.y,(1-i)*1.84+.49*s.changes[i])
        close(g.getObjectByName('sample').position.x,s.x)
        close(g.getObjectByName('marked').position.x,s.x)
        close(g.getObjectByName('marked').position.y,g.getObjectByName('sample').position.y)
      }
    }
  }
  close(state(w.interval).dp,0)
  close(state(2*w.interval).dp,-2)
  close(state(3*w.interval).changes[0],-1)
  close(state(3*w.interval).changes[2],1)
}
console.log("Joule–Thomson effect OK")

{
  const {create,state}=await import('../docs/freeexpansion/index.js')
  const w=create()
  const first=state(0)
  assert.ok(!first.open&&first.particles.every(p=>p.x<0))
  assert.equal(first.volume,1)
  let visited=new Set()
  for(let j=0;j<400;j++){
    const t=w.interval*j/100,s=state(t)
    close(s.energy,first.energy)
    assert.equal(s.particles.length,24)
    for(const [i,p] of s.particles.entries()){
      close(p.square,first.particles[i].square)
      assert.ok(Math.abs(p.x)<=2.9081&&Math.abs(p.y)<=1.2161&&Math.abs(p.z)<=.6041)
      if(p.x>0){assert.ok(s.open);visited.add(i)}
    }
    if(j%10===0){
      w.update(t)
      assert.equal(w.root.getObjectByName('partition').visible,!s.open)
      close(w.root.getObjectByName('kinetic').scale.x,5.3)
      close(w.root.getObjectByName('particle0').position.x,s.particles[0].x)
    }
  }
  assert.ok(visited.has(0)&&visited.size>=20)
  close(first.volume/state(2*w.interval).volume,.5)
}
console.log("Free expansion OK")

{
  const {create,state}=await import('../docs/aerosol/index.js')
  const w=create()
  for(let i=0;i<500;i++){
    const t=w.interval*i/100,s=state(t)
    close(s.liquid+s.evaporated,6)
    close(s.temperature+s.evaporated,s.absorbed)
    assert.ok(s.liquid>=3&&s.liquid<=6)
    if(i%5===0){
      w.update(t)
      close(w.root.getObjectByName('temperature').position.y,1.21+.894*s.temperature)
      close(w.root.getObjectByName('pool').scale.y,.39*s.liquid)
    }
  }
  for(let i=0;i<=4;i++){
    const s=state(i*w.interval)
    close(s.temperature,[0,-1,-2,-3,0][i])
    close(s.liquid,[6,5,4,3,3][i])
  }
  w.update(w.interval,'liquid')
  assert.ok(w.targets.liquid.children.filter(p=>p.visible&&p.geometry?.type==='TorusGeometry').length>=8)
}
console.log("Aerosol cooling OK")

{
  const {create,state}=await import('../docs/entropy/index.js')
  const w=create()
  const counts=[0,0,0,0,0]
  for(let a=0;a<=4;a++)for(let b=0;b<=4-a;b++)
    for(let c=0;c<=4-a-b;c++)counts[c+(4-a-b-c)]++
  assert.deepEqual(state(0).ways,counts)
  assert.equal(counts.reduce((a,b)=>a+b),35)
  for(const [n,k] of [0,1,2,3,4,3,2,1,0].entries()){
    w.update(n*w.interval)
    const rings=Array.from({length:4},(_,i)=>w.root.getObjectByName('packet'+i))
    assert.equal(rings.filter(o=>o.position.x>0).length,k)
    assert.equal(new Set(rings.map(o=>o.position.toArray().join())).size,4)
    const gold=rings[0].material
    assert.equal(w.targets.ways.children.filter(o=>o.material===gold).length,counts[k])
  }
  for(let j=0;j<=320;j++){
    w.update(j/20)
    for(let i=0;i<4;i++){
      const {x,y}=w.root.getObjectByName('packet'+i).position
      if(y<1.83)assert.ok(Math.abs(Math.abs(Math.abs(x)-2.05)-.63)<1e-8)
    }
  }
}
console.log("Entropy OK")

{
  const {create,state}=await import('../docs/coaster/index.js')
  const w=create()
  const start=state(0),delta=1e-5
  for(let i=0;i<=400;i++){
    const t=i*.031,a=state(t-delta),b=state(t+delta),s=state(t)
    close(s.potential+s.kinetic,start.potential)
    close(Math.hypot(b.x-a.x,b.h-a.h)/(2*delta),Math.abs(s.speed))
    w.update(t)
    const get=n=>w.root.getObjectByName(n)
    close(get('axle').position.x,s.x)
    close(get('axle').position.y,s.h-.128)
    const len=k=>get(k).visible?get(k).scale.x:0
    close(len('height')+len('motion'),5.06)
    close(len('motion')/5.06,s.kinetic/start.potential)
  }
  close(state(w.interval).speed,state(3*w.interval).speed)
  close(state(w.interval).h,state(3*w.interval).h)
  close(state(2*w.interval).h,0)
  close(state(4*w.interval).speed,0)
  close(state(4*w.interval).h,start.h)
}
console.log("Roller coaster energy OK")

{
  const {create,state}=await import('../docs/carnot/index.js')
  const w=create()
  const d=w.interval,V=[1,1.5,1.5*Math.sqrt(8),Math.sqrt(8),1]
  V.forEach((v,i)=>close(state(i*d).volume,v))
  let work=0
  for(let i=0;i<=4000;i++){
    const t=i*d/1000,s=state(t),a=state(Math.max(0,i-1)*d/1000)
    work+=(s.pressure+a.pressure)/2*(s.volume-a.volume)
    close(s.pressure*s.volume,s.temperature)
    if(s.stroke%2)close(s.temperature*s.volume**(2/3),600*V[s.stroke===1?1:0]**(2/3))
    else close(s.temperature,s.stroke===0?600:300)
    if(i%37===0){
      w.update(t)
      close(w.root.getObjectByName('plunger').position.y,-1.81+.758*s.volume)
      assert.equal(w.targets.hot.getObjectByName('transfer').visible,s.stroke===0)
      assert.equal(w.targets.cold.getObjectByName('transfer').visible,s.stroke===2)
    }
  }
  const input=600*Math.log(1.5)
  assert.ok(Math.abs(work/input-.5)<1e-5)
  for(const [name,n] of [['hot',6],['cold',3]])assert.equal(w.targets[name].children.filter(o=>o.name==='unit').length,n)
}
console.log("Carnot heat engine OK")

{
  const {create,state}=await import('../docs/fission/index.js')
  const w=create()
  for(let k=0;k<=300;k++){
    const t=w.interval*k/100,s=state(t)
    close(s.released+s.available,1)
    assert.ok(s.gap>=state(Math.max(0,t-.01)).gap)
    w.update(t)
    const obj=name=>w.root.getObjectByName(name)
    close(obj('left').position.x+obj('right').position.x,0)
    close(obj('left').position.y+obj('right').position.y,.82)
    const length=['released','available'].reduce((n,key)=>n+(obj(key).visible?obj(key).scale.x:0),0)
    close(length,5.11)
    const free=w.targets.free.children.filter(p=>p.name==='neutron'&&p.visible)
    assert.equal(free.length,2)
    for(const [i,key] of ['left','right'].entries()){
      const d=free[i].position.distanceTo(obj(key).position)
      if(k<=150)assert.ok(d<.9)
      if(k===300)assert.ok(d>1.45)
    }
    if(k===0)assert.ok(obj('neck').visible)
    if(k===300)assert.ok(!obj('neck').visible&&s.gap>2&&s.released===1)
  }
  w.update(2*w.interval,'energy')
  assert.ok(w.targets.split.visible&&w.targets.free.visible&&w.targets.energy.visible)
  assert.deepEqual(state(4*w.interval),state(0))
}
console.log("Nuclear fission OK")

{
  const {create,state}=await import('../docs/threephase/index.js')
  const w=create()
  for(let k=0;k<=720;k++){
    const t=w.interval*k/90,s=state(t)
    close(s.volts.reduce((a,b)=>a+b),0)
    close(s.power.reduce((a,b)=>a+b),1.5)
    if(k%3)continue
    w.update(t)
    w.root.updateMatrixWorld(true)
    let edge=-3.096
    for(let i=0;i<3;i++){
      const tip=w.root.getObjectByName('tip'+i).matrixWorld.elements[13]
      const bar=w.root.getObjectByName('bar'+i)
      const part=w.root.getObjectByName('watts'+i)
      close(tip-.624,2*(bar.position.y-.624))
      close(tip-.624,s.volts[i]*1.459)
      close(part.position.x,edge+2.064*s.volts[i]**2)
      edge+=4.128*s.volts[i]**2
      assert.equal(part.visible,Math.abs(s.volts[i])>1e-6)
    }
    close(edge,3.096)
  }
  close(state(0).volts[0],1)
  close(state(2*w.interval).power[0],0)
  close(state(4*w.interval).volts[0],-1)
}
console.log("Three-phase power OK")

{
  const {create,state}=await import('../docs/glycol/index.js')
  const w=create()
  for(let i=0;i<=600;i++){
    const t=i*w.interval/100,s=state(t)
    w.update(t)
    const ring=w.root.getObjectByName('solvent'),water=w.root.getObjectByName('water')
    close(ring.position.x,s.p[0])
    close(water.position.x,s.water[0])
    close(water.position.y,s.water[1])
    assert.equal(water.visible,s.visible)
    close(ring.position.y,s.p[1])
    if(s.captured){
      close(ring.position.x,water.position.x)
      close(ring.position.y,water.position.y)
    }
    if(i<600&&i>0){
      const [x,y]=state((i-1)*w.interval/100).p
      assert.ok(Math.hypot(x-s.p[0],y-s.p[1])<.066)
    }
  }
  assert.ok(state(2*w.interval).captured)
  assert.ok(state(4*w.interval).water[1]>1)
  assert.ok(!state(5*w.interval).visible)
  assert.deepEqual(state(6*w.interval),state(0))
}
console.log("Gas dehydration with glycol OK")

{
  const {create,state}=await import('../docs/molsieve/index.js')
  const w=create()
  for(let i=0;i<600;i++){
    const t=w.interval*i/100,s=state(t)
    if(i%10===0)w.update(t)
    for(const [j,p] of s.sites.entries()){
      if(p.visible&&p.y<.82)close(p.x,1.854*(j-1))
      if(i%10===0){
        const marker=w.root.getObjectByName('water'+j)
        close(marker.position.y,p.y)
        close(marker.position.x,p.x)
        assert.equal(marker.visible,p.visible)
        for(let k=0;k<5;k++){
          const gas=w.root.getObjectByName('carrier'+k)
          assert.ok(gas.position.distanceTo(marker.position)>.141+.266)
          assert.ok(gas.position.y>.458+.146+.266)
        }
      }
    }
  }
  for(const [i,k] of [0,1,2,3,3,0].entries()){
    const s=state(i*w.interval)
    assert.equal(s.sites.filter(p=>p.held).length,k)
    w.update(i*w.interval)
    const outlet=w.root.getObjectByName('outlet')
    if(i===4)assert.ok(outlet.visible&&outlet.position.x>3)
    if(i===5)assert.ok(s.sites.every(a=>a.y>1.5)&&!outlet.visible)
  }
  assert.ok(.141<.296-.146&&.266>.296-.119)
}
console.log("Molecular sieves OK")

{
  const {create,state}=await import('../docs/amine/index.js')
  const w=create()
  for(let i=0;i<500;i++){
    const t=i*w.interval/100,s=state(t)
    w.update(t)
    const methane=w.root.getObjectByName('methane')
    close(methane.position.x,s.methane[0])
    close(methane.position.y,s.methane[1])
    if(i>=300)assert.ok(methane.position.x>2.47)
    for(const [j,{ring,gas}] of s.pairs.entries()){
      const a=w.root.getObjectByName('acid'+j),p=w.root.getObjectByName('solution'+j)
      close(a.position.x,gas[0])
      close(a.position.y,gas[1])
      close(p.position.x,ring[0])
      close(p.position.y,ring[1])
      if(i>=100&&i<=200){
        close(a.position.x,p.position.x)
        close(a.position.y,p.position.y)
      }
      if(i>=300){
        assert.ok(a.position.x>2.47&&p.position.y<-1.15)
        assert.ok(s.methane[1]>gas[1]+1)
      }
    }
    assert.ok(s.pairs[0].ring[1]-s.pairs[1].ring[1]>.78 && s.pairs[1].ring[1]>-2)
    assert.ok(s.pairs[0].gas[1]-s.pairs[1].gas[1]>.85)
  }
  assert.deepEqual(state(5*w.interval),state(0))
}
console.log("Amine gas sweetening OK")

{
  const {create,state}=await import('../docs/gashydrate/index.js')
  const w=create()
  const waters=[],edges=[],atoms=[]
  w.root.traverse(o=>{
    if(o.name.startsWith('water'))waters.push(o)
    if(o.name.startsWith('link'))edges.push(o)
    if(o.name==='hydrogen')atoms.push(o)
  })
  assert.equal(waters.length,20)
  assert.equal(edges.length,30)
  assert.equal(atoms.length,4)
  const adjacent=Array.from({length:20},()=>[])
  for(const edge of edges){
    const [i,j]=edge.name.slice(4).split('-').map(Number)
    adjacent[i].push(j)
    adjacent[j].push(i)
    const a=w.root.getObjectByName('water'+i).position,b=w.root.getObjectByName('water'+j).position
    close(a.distanceTo(b),2*1.116/((1+Math.sqrt(5))/2))
    close(a.clone().lerp(b,.5).distanceTo(edge.position),0)
  }
  assert.ok(adjacent.every(n=>n.length===3))
  function around(path){
    const n=adjacent[path.at(-1)]
    if(path.length===5)return Number(n.includes(path[0]))
    return n.reduce((sum,b)=>sum+(path.includes(b)?0:around([...path,b])),0)
  }
  assert.equal(adjacent.reduce((sum,_,i)=>sum+around([i]),0)/10,12)
  for(const a of atoms)for(const b of atoms)if(a!==b){
    close(a.position.clone().normalize().dot(b.position.clone().normalize()),-1/3)
  }
  for(let i=0;i<=4;i++){
    const t=i*w.interval,s=state(t)
    w.update(t)
    assert.equal(edges.filter(e=>e.visible).length,i<2||i===4?30:0)
    assert.equal(w.targets.guest.scale.x,i===1?1.32:1)
    for(const [j,pos] of s.water.entries())assert.deepEqual(w.root.getObjectByName('water'+j).position.toArray(),pos)
    assert.deepEqual(w.targets.guest.position.toArray(),s.guest)
    if(i===3){
      assert.ok(s.water.every(([x])=>x<.2))
      assert.ok(s.guest[0]>1.8)
    }
  }
  // Each pair of water markers and the intact guest keep their clearance.
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
  for(let k=0;k<400;k++){
    const {guest,water,scale}=state(w.interval*k/100)
    for(const [i,p] of water.entries()){
      assert.ok(distance(p,guest)>.173+(.37*Math.sqrt(3)+.187)*scale)
      for(let j=0;j<i;j++)assert.ok(distance(p,water[j])>.346)
    }
  }
  assert.deepEqual(state(w.interval*4),state(0))
}
console.log("Gas hydrates OK")

{
  const {create,state}=await import('../docs/dewpoint/index.js')
  const w=create()
  const unit=i=>w.root.getObjectByName('unit'+i)
  const gold=unit(3).material
  const parts=Array.from({length:16},(_,i)=>unit(i))
  assert.equal(parts.filter(b=>b.material===gold).length,4)
  for(let j=0;j<300;j++){
    const t=j*w.interval/100,s=state(t)
    w.update(t)
    close(w.root.getObjectByName('needle').position.y,s.pointer)
    close(w.root.getObjectByName('lid').position.y,s.top)
    const pool=w.root.getObjectByName('pool')
    close(pool.position.y+pool.scale.y/2,s.level)
    for(const [i,b] of parts.entries()){
      assert.equal(b.material===gold,s.sample[i].heavy)
      assert.ok(b.position.y<s.top-.26&&b.position.y>-2.055+.188)
      assert.ok(Math.abs(b.position.x+.462)<1.793)
      for(let k=0;k<i;k++)assert.ok(b.position.distanceTo(parts[k].position)>.376)
    }
  }
  for(const i of [0,1,2,3]){
    const k=i%3,t=i*w.interval,s=state(t)
    w.update(t)
    const lens=Array.from({length:4},(_,j)=>w.root.getObjectByName('lens'+j)).filter(o=>o.visible)
    const liquid=parts.filter(b=>b.position.y<s.level)
    assert.equal(w.root.getObjectByName('trace').visible,k===1)
    assert.equal(lens.length,k?4:0)
    assert.equal(lens.filter(b=>b.material===gold).length,[0,3,2][k])
    close(s.pointer,[1.532,0,-1.532][k])
    assert.equal(liquid.length,k===2?6:0)
    assert.equal(liquid.filter(b=>b.material===gold).length,k===2?3:0)
    if(k===2){
      const vapor=parts.filter(b=>b.position.y>s.level)
      const y=vapor.filter(b=>b.material===gold).length/vapor.length
      close(y/.5,.2)
      close((1-y)/.5,1.8)
    }
  }
  assert.deepEqual(state(w.interval*3),state(0))
}
console.log("Hydrocarbon dew point OK")
