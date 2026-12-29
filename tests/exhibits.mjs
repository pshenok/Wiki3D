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
