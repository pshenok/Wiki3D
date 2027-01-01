// Run with node tests/mechanics.mjs. Uses bundled Three.js transforms only.
// Each case returns one moving coordinate so a frozen animation cannot pass
// just because its initial pose satisfies all the geometric constraints.
import assert from 'node:assert/strict'
import { Box3, Raycaster, Vector3 } from '../docs/lib/three.module.min.js'

const sampleCount = 97
const tolerance = 1e-8

async function check(name, inspect) {
  const { create } = await import('../docs/' + name + '/index.js')
  const scene = create()
  const initial = new Map()
  let low = Infinity, high = -Infinity
  for (let i = 0; i < sampleCount; i++) {
    const time = i / 8
    scene.update(time, '', 1)
    scene.root.updateMatrixWorld(true)
    const close = (actual, expected, label) => {
      assert.ok(Math.abs(actual - expected) < tolerance,
        name + ' / ' + label + ' at ' + time + 's: expected ' + expected + ', got ' + actual)
    }
    // Subtract the first pose to ignore decorative offsets and initial phase.
    const displacement = (key, value) => {
      if (i === 0) initial.set(key, value)
      return value - initial.get(key)
    }
    const coordinate = inspect(scene.targets, close, displacement)
    low = Math.min(low, coordinate)
    high = Math.max(high, coordinate)
  }
  assert.ok(high - low > .01, name + ' must move over the sampled interval')
  console.log(name + ' — constraints and motion OK')
}

// The flap closes against the seat and clears the outlet throughout its swing.
{
  const { create } = await import('../docs/checkvalve/index.js')
  const valve = create()
  const bounds = name => new Box3().setFromObject(valve.root.getObjectByName(name), true)
  const flow = valve.root.getObjectByName('flow')
  const pose = (time, focus) => {
    valve.update(time, focus)
    valve.root.updateMatrixWorld(true)
  }
  for (let i = 0; i <= 120; i++) {
    pose(i * valve.interval / 20, 'flap')
    const plate = bounds('plate')
    assert.ok(plate.max.x < bounds('outlet').min.x)
    assert.ok(plate.min.x >= bounds('seal').max.x - tolerance)
    if (flow.visible) assert.ok(bounds('flow').max.y < plate.min.y)
  }
  let time = 0
  for (const step of [0, 1, 2, 3, 4, 5, 6, 13, 14, 15]) {
    assert.ok(Math.abs(time / valve.interval - step) < tolerance)
    pose(time, 'flap')
    assert.equal(flow.visible, [2, 3, 4, 14, 15].includes(step))
    if (step % 6 === 0) assert.ok(Math.abs(bounds('plate').min.x - bounds('seal').max.x) < tolerance)
    pose(time, 'seat')
    assert.equal(flow.visible, false)
    const ray = new Raycaster(new Vector3(-4, -.65, 0), new Vector3(1, 0, 0))
    assert.equal(ray.intersectObject(valve.targets.flap, true).length > 0, step % 6 === 0)
    time = valve.nextStep(time)
  }
}

await check('butterflyvalve', ({ disk, shaft }, close) => {
  close(disk.rotation.y, shaft.rotation.y, 'handle and disk turn together')
  return disk.rotation.y
})

// Test the sight lines the reader sees when stepping through the disk article.
{
  const { create } = await import('../docs/butterflyvalve/index.js')
  const valve = create()
  const { yaw, pitch } = valve.view('disk')
  assert.equal(yaw, Math.PI / 2)
  assert.equal(pitch, 0)
  for (const step of [2, 6, 10]) {
    valve.update(step * valve.interval, 'disk')
    valve.root.updateMatrixWorld(true)
    for (const z of [-1, -.4, 0, .4, 1]) {
      const ray = new Raycaster(new Vector3(4, 0, z), new Vector3(-1, 0, 0))
      const blocked = ray.intersectObject(valve.root, true).length > 0
      assert.equal(blocked, step === 6 || z === 0, 'butterfly valve step ' + step + ', z=' + z)
    }
  }
}

await check('clock', ({ second, minute, hour }, close, delta) => {
  const seconds = delta('second', second.rotation.z)
  const minutes = delta('minute', minute.rotation.z)
  close(seconds, 60 * minutes, 'seconds per minute')
  close(minutes, 12 * delta('hour', hour.rotation.z), 'hour hand reduction')
  return seconds
})

await check('gears', ({ sun, carrier, planets, ring }, close, delta) => {
  const turn = delta('sun', sun.rotation.z)
  close(delta('ring', ring.rotation.z), 0, 'fixed ring')
  close(turn, 4 * delta('carrier', carrier.rotation.z), '18-tooth sun, 54-tooth ring')
  close(planets.rotation.z, carrier.rotation.z, 'planet centers follow carrier')
  return turn
})

await check('bearing', ({ inner, outer, cage, balls }, close, delta) => {
  // At the stationary outer race the contact speed is zero. At the inner
  // race the surface speed is twice the tangential speed of a ball center.
  const orbitRadius = 2.76, ballRadius = .697
  const angle = delta('inner', inner.rotation.z)
  const distance = orbitRadius * delta('orbit', balls.rotation.z)
  close(delta('outer', outer.rotation.z), 0, 'fixed outer race')
  close(angle * (orbitRadius - ballRadius), 2 * distance, 'inner contact')
  close(cage.rotation.z, balls.rotation.z, 'retainer follows ball centers')
  const spin = balls.rotation.z + balls.children[0].rotation.z
  close(distance + ballRadius * delta('spin', spin), 0, 'outer contact')
  return angle
})

await check('hydraulics', ({ input, output, load }, close, delta) => {
  // The anchors follow the input pad and the output piston. Doubling the
  // diameter quadruples the area, and both chambers displace equal volumes.
  const small = delta('input', input.userData.anchor[1])
  const large = delta('output', output.userData.anchor[1])
  close(small + 4 * large, 0, 'displaced volume')
  close(delta('load', load.position.y), large, 'platform travel')
  return small
})

// Compare the visible rulers and the two highlighted swept volumes.
{
  const { create } = await import('../docs/hydraulics/index.js')
  const lift = create()
  const { input, output, fluid, load } = lift.targets
  const columns = fluid.getObjectsByProperty('name', 'liquid')
  const arrows = fluid.getObjectsByProperty('name', 'flow')
  const scales = [input, output].map(g => g.getObjectByName('travel scale'))
  const near = (a, b) => assert.ok(Math.abs(a - b) < tolerance)
  assert.equal(columns.length, 2)
  assert.equal(arrows.length, 4)
  const initial = lift.view('load')
  for (let i = 0; i <= 32; i++) {
    const t = i * lift.interval / 4
    lift.update(t, 'fluid')
    const volumes = columns.map(m => m.visible ? m.geometry.parameters.radiusTop ** 2 * m.scale.y : 0)
    near(volumes[0] + volumes[1], .554 ** 2 * 2.10)
    assert.ok(arrows.every(m => (Math.cos(m.rotation.z) > 0) === (i < 16 || i === 32)))
    lift.update(t, 'output')
    assert.ok(scales.every(g => g.visible) && !load.visible)
    if (i % 4 === 0) {
      const step = Math.min(i, 32 - i) / 4
      const [small, large] = scales.map(g => g.getObjectByName('pointer').position.y)
      near(small, scales[0].children[5 - step].position.y)
      near(large, scales[1].children[1].position.y + step * 2.10 / 16)
    }
    lift.update(t, 'load')
    assert.deepEqual(lift.view('load'), initial)
    assert.ok(load.visible && !input.visible)
  }
  lift.update(0)
  assert.ok(input.visible && output.visible && load.visible && columns.every(m => m.visible))
  assert.ok(scales.every(g => !g.visible))
}

// Cylinder rods meet their pins throughout the cycle. Close-ups isolate
// the selected rotation and leave the upstream joint stationary.
{
  const { create } = await import('../docs/excavator/index.js')
  const { Raycaster } = await import('../docs/lib/three.module.min.js')
  const w = create()
  const { boom, stick, bucket } = w.targets
  const lift = w.root.getObjectByName('lift cylinder')
  const reach = w.root.getObjectByName('reach cylinder')
  for (const focus of ['', 'boom', 'stick', 'bucket']) {
    const angles = []
    for (let step = 0; step <= 12; step++) {
      w.update(step * w.interval, focus)
      w.root.updateMatrixWorld(true)
      for (const [ram, link, x, y, z] of [[lift, boom, 1.611, .794, .216], [reach, stick, -.479, 0, .231]]) {
        const end = ram.children[0].localToWorld(new Vector3(0, .5, 0))
        const pin = link.localToWorld(new Vector3(x, y, z))
        assert.ok(end.distanceTo(pin) < tolerance)
      }
      if (focus === 'stick' || focus === 'bucket') assert.equal(boom.rotation.z, .708)
      if (focus === 'bucket') assert.equal(stick.rotation.z, -1.897)
      angles.push((w.targets[focus] || boom).rotation.z)
    }
    assert.ok(Math.max(...angles) - Math.min(...angles) > .4)
    assert.ok(Math.abs(angles[0] - angles[12]) < tolerance)
  }
  assert.equal(bucket.getObjectsByProperty('name', 'tooth').length, 5)
  const ray = new Raycaster(bucket.localToWorld(new Vector3(-1.5, -.5, 0)),
    new Vector3(1, 0, 0).transformDirection(bucket.matrixWorld))
  const hit = ray.intersectObject(bucket)[0]
  assert.ok(hit && hit.distance > 1.8 && hit.distance < 2.3, 'open scoop with a back wall')
}

// Each lining reaches its rotor face at the start of braking, stays
// there while the disc slows, and clears the face before restart.
{
  const { create } = await import('../docs/discbrake/index.js')
  const { Box3, Raycaster } = await import('../docs/lib/three.module.min.js')
  const w = create()
  const { rotor, pads, caliper } = w.targets
  const disc = rotor.getObjectByName('disc')
  const faces = disc.getObjectsByProperty('name', 'rotor face')
  const linings = pads.getObjectsByProperty('name', 'lining')
  assert.equal(faces.length, 2)
  assert.equal(linings.length, 2)
  const angles = []
  for (let step = 0; step <= 14; step++) {
    w.update(step * w.interval, 'pads')
    w.root.updateMatrixWorld(true)
    assert.ok(!caliper.visible && !rotor.getObjectByName('hub').visible)
    const expected = .287 * (step < 2 ? 1 - step / 2 : step < 6 ? 0 : Math.min(1, (step - 6) / 2))
    for (let i = 0; i < 2; i++) {
      const pad = new Box3().setFromObject(linings[i])
      const face = new Box3().setFromObject(faces[i])
      const gap = i ? pad.min.z - face.max.z : face.min.z - pad.max.z
      assert.ok(Math.abs(gap - expected) < 1e-6)
    }
    angles.push(disc.rotation.z)
  }
  const travel = angles.slice(1).map((a, i) => (a - angles[i] + 2 * Math.PI) % (2 * Math.PI))
  for (let i = 2; i <= 6; i++) assert.ok(travel[i] < travel[i-1])
  assert.equal(travel[7], 0)
  assert.ok(travel[8] > 0)
  w.update(0, 'caliper')
  assert.ok(!rotor.visible && caliper.visible && pads.visible)
  w.update(0)
  assert.ok(rotor.visible && rotor.getObjectByName('hub').visible)
  const a = Math.PI / 32
  const ray = new Raycaster(new Vector3(1.875*Math.cos(a), 1.875*Math.sin(a), 1), new Vector3(0, 0, -1))
  assert.equal(ray.intersectObject(disc).length, 0, 'clear passage through both faces and between vanes')
}

// Both sliding stages stay inside their guides. Lifting the pallet
// changes its height while preserving the horizontal offset from the axle.
{
  const { create } = await import('../docs/forklift/index.js')
  const w = create()
  const { forks, mast, weight } = w.targets
  const lift = forks.getObjectByName('lift')
  const cargo = forks.getObjectByName('load')
  const boards = forks.getObjectByName('middle boards')
  const guides = weight.getObjectByName('distances')
  const stages = ['barrel', 'middle stage', 'rod'].map(name => mast.getObjectByName(name))
  let previous
  for (let step = 0; step <= 12; step++) {
    w.update(step * w.interval, 'weight')
    assert.ok(guides.visible && cargo.visible && boards.visible)
    const load = cargo.getWorldPosition(new Vector3())
    assert.ok(Math.abs(load.x - .857 - 1.953) < tolerance)
    if (step) assert.ok(step <= 6 ? load.y > previous : load.y < previous)
    previous = load.y
    const [base, middle, rod] = stages.map(m => m.position.y)
    assert.ok(base < middle && middle < rod)
    assert.ok(middle - base < .94 && rod - middle < .94)
    assert.ok(Math.abs(rod + .47 - lift.position.y - 1.073) < tolerance)
  }
  w.update(0, 'forks')
  assert.ok(!boards.visible && !cargo.visible && !mast.visible && !weight.visible)
  w.update(0, 'mast')
  assert.ok(mast.visible && !forks.getObjectByName('pallet').visible)
  w.update(0)
  assert.ok(weight.visible && !guides.visible && cargo.visible && boards.visible)
}

await check('pulley', ({ moving, rope, load }, close, delta) => {
  // The grip is attached to the free end of the two-part tackle.
  const lift = delta('block', moving.position.y)
  close(delta('grip', rope.userData.anchor[1]), -2 * lift, 'constant rope length')
  close(delta('load', load.position.y), lift, 'crate travels with lower block')
  return lift
})

// Check the experiment against the actual grip and crate, in both
// directions. The close-up camera must stay still to show displacement.
{
  const {create,pullAt,pullTime}=await import('../docs/pulley/index.js')
  const pulley=create()
  const {rope,load}=pulley.targets
  const start=load.position.y,grip=rope.userData.anchor[1]
  const views=['load','moving','rope'].map(id=>pulley.view(id))
  // Project the cargo and grip in Load and the full assembly in Rope.
  // Both must stay clear of the frame while the slider moves.
  const handle=rope.children.find(child=>child.isGroup)
  function checkFrame(object,{center,span,yaw,pitch},aspect=1){
    const origin=new Vector3(...center)
    const right=new Vector3(Math.cos(yaw),0,-Math.sin(yaw))
    const up=new Vector3(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch))
    const {min,max}=new Box3().setFromObject(object)
    for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      const corner=new Vector3(x,y,z).sub(origin)
      assert.ok(Math.abs(corner.dot(right))<span*.48)
      assert.ok(Math.abs(corner.dot(up))<span*.48/aspect)
    }
  }
  pulley.update(pullTime(4))
  const unit=(grip-rope.userData.anchor[1])/4
  assert.ok(unit>0)
  for(let i=0;i<=20;i++){
    const pull=i/5,t=pullTime(pull)
    pulley.update(t)
    checkFrame(handle,views[0])
    checkFrame(load,views[0])
    for(const aspect of [.55,.8,1])checkFrame(pulley.root,pulley.view('rope',aspect),aspect)
    assert.ok(Math.abs(pullAt(t)-pull)<tolerance)
    assert.ok(Math.abs(grip-rope.userData.anchor[1]-unit*pull)<tolerance)
    assert.ok(Math.abs(load.position.y-start-unit*pull/2)<tolerance)
    assert.deepEqual(['load','moving','rope'].map(id=>pulley.view(id)),views)
  }
  let t=0
  for(const expected of [1,2,3,4,3,2,1,0,1]){
    t=pulley.nextStep(t)
    assert.ok(Math.abs(pullAt(t)-expected)<tolerance)
  }
  // Reverse at every slider tick. The same rope length must give the
  // same crate height, then Step should continue toward the floor.
  for(let tick=1;tick<=20;tick++){
    const units=tick/5
    pulley.update(pullTime(units))
    const height=load.position.y
    const returning=pullTime(units,true)
    pulley.update(returning)
    assert.ok(Math.abs(load.position.y-height)<tolerance)
    assert.ok(Math.abs(pullAt(pulley.nextStep(returning))-(Math.ceil(units)-1))<tolerance)
  }
  // At the same height on opposite strokes the arrows should reverse.
  // Compare the free end with the actual grip motion, including after seeks.
  const directions=pulley.root.getObjectByName('Fixed pulley rope directions')
  for(const returning of [false,true]){
    for(let tick=0;tick<=20;tick++){
      const time=pullTime(tick/5,returning)
      pulley.update(time,'fixed')
      assert.equal(directions.visible,tick>0&&tick<20)
      if(!directions.visible)continue
      const [support,free]=directions.children.map(a=>new Vector3(0,1,0).applyQuaternion(a.quaternion).y)
      const y=rope.userData.anchor[1]
      pulley.update(time+.001,'fixed')
      assert.equal(Math.sign(rope.userData.anchor[1]-y),free)
      assert.equal(support,-free)
    }
  }
  for(const part of ['','rope','load','moving']){
    pulley.update(pullTime(2),part)
    assert.equal(directions.visible,false)
  }
  // Step past the currently displayed reading even between slider ticks.
  for(const [position,expected] of [[1.8,2],[1.95,3],[3.99,3]]){
    assert.ok(Math.abs(pullAt(pulley.nextStep(pullTime(position)))-expected)<tolerance)
  }
}

await check('liftspan', ({ lift, weights }, close, delta) => {
  const span = lift.getObjectByName('roadway')
  const ferry = lift.getObjectByName('ferry')
  const blocks = weights.getObjectsByProperty('name', 'counterweight')
  const inner = weights.getObjectsByProperty('name', 'spanCable')
  const outer = weights.getObjectsByProperty('name', 'weightCable')
  assert.equal(blocks.length, 4)
  for (const [i, block] of blocks.entries()) {
    close(delta('block' + i, block.position.y), -span.position.y, 'opposite travel')
    close(delta('length' + i, inner[i].scale.y + outer[i].scale.y), 0, 'constant cable length')
    close(inner[i].position.y - inner[i].scale.y / 2, span.position.y + .894, 'span attachment')
    close(outer[i].position.y - outer[i].scale.y / 2, block.position.y + .384, 'weight attachment')
  }
  if (Math.abs(ferry.position.z) < 2.92) close(span.position.y, 2.708, 'hold until clear')
  return ferry.position.z
})

{
  const { create } = await import('../docs/bascule/index.js')
  const scene = create()
  const { leaf, counterweight } = scene.targets
  const tip = scene.root.getObjectByName('tip')
  const ferry = scene.root.getObjectByName('ferry')
  for (let i = 0; i <= 240; i++) {
    const step = i / 10
    scene.update(step * scene.interval, 'leaf')
    assert.ok(ferry.visible && !tip.parent.visible)
    const angle = leaf.rotation.z
    assert.equal(counterweight.rotation.z, -angle)
    if (Math.abs(ferry.position.z) < 2.92) assert.equal(angle, 1.142)
    if (i % 120 === 60) assert.ok(Math.abs(ferry.position.z) < tolerance)
    if (i % 120 === 0) {
      assert.equal(angle, 0)
      assert.equal(ferry.position.z, i === 120 ? -2.92 : 2.92)
    }
    scene.update(step * scene.interval, 'pivot')
    assert.ok(!ferry.visible && tip.parent.visible)
    assert.ok(Math.abs(Math.hypot(tip.position.x, tip.position.y) - 2.61) < tolerance)
    assert.ok(Math.abs(Math.atan2(tip.position.y, -tip.position.x) - angle) < tolerance)
  }
}

{
  const { create } = await import('../docs/swingingbridge/index.js')
  const scene = create()
  const span = scene.root.getObjectByName('turntable')
  const ferry = scene.root.getObjectByName('ferry')
  const seats = scene.root.getObjectsByProperty('name', 'seat')
  assert.equal(seats.length, 2)
  for (let i = 0; i <= 240; i++) {
    scene.update(scene.interval * i / 10, 'span')
    scene.root.updateMatrixWorld(true)
    const mast = span.worldToLocal(ferry.getWorldPosition(new Vector3()))
    assert.ok(Math.abs(mast.x) > 3.3 || Math.abs(mast.z) > .83, 'mast clears rotating truss')
    assert.equal(span.position.y, 0)
    if (i % 120 === 0) assert.equal(span.rotation.y, 0)
    if (i % 120 === 60) {
      assert.equal(span.rotation.y, Math.PI / 2)
      assert.ok(Math.abs(ferry.position.z) < tolerance)
    }
    for (const seat of seats) {
      const top = seat.position.y + seat.geometry.parameters.height * seat.scale.y / 2
      if (span.rotation.y === 0) assert.ok(Math.abs(top + .0675) < tolerance)
      else assert.ok(top < -.0675)
    }
  }
}

{
  const { Box3 } = await import('../docs/lib/three.module.min.js')
  const { create } = await import('../docs/towerbridge/index.js')
  const scene = create()
  const { towers, bascules, chains } = scene.targets
  const leaves = bascules.getObjectsByProperty('name', 'leaf')
  const ferry = scene.root.getObjectByName('ferry')
  const bounds = part => new Box3().setFromObject(part)
  scene.root.updateMatrixWorld(true)
  const fixed = [towers, chains].map(bounds)
  assert.equal(leaves.length, 2)
  for (let i = 0; i <= 120; i++) {
    scene.update(i * scene.interval / 10, 'bascules')
    scene.root.updateMatrixWorld(true)
    assert.equal(leaves[0].rotation.z, -leaves[1].rotation.z)
    const boat = bounds(ferry)
    assert.ok(boat.max.y < 2.431 - .188 / 2, 'mast passes below walkways')
    for (const leaf of leaves) {
      const block = bounds(leaf.getObjectByName('balance'))
      assert.ok(block.min.y > .125 && block.max.y < .583, 'counterweight stays inside chamber')
      assert.ok(!boat.intersectsBox(bounds(leaf)), 'ferry clears the moving road')
    }
    assert.ok(bounds(towers).equals(fixed[0]) && bounds(chains).equals(fixed[1]))
  }
}

await check('jack', ({ screw, saddle }, close, delta) => {
  const halfWidth = screw.position.x
  const halfHeight = (saddle.position.y - .48) / 2
  close(screw.position.y, .48 + halfHeight, 'screw at mid-height')
  close(Math.hypot(halfHeight, halfWidth), 2.896, 'rigid arm length')
  const turns = delta('angle', screw.children[0].rotation.x) / (2 * Math.PI)
  close(2 * delta('gap', halfWidth), turns * .265, 'single-start thread lead')
  return halfHeight
})

await check('steam', ({ flywheel, piston, rod }, close, delta) => {
  const crankPin = new Vector3(.731, 0, 0).applyMatrix4(flywheel.matrixWorld)
  const dx = crankPin.x - rod.position.x, dy = crankPin.y - rod.position.y
  close(Math.hypot(dx, dy), 3.56, 'connecting rod length')
  close(Math.atan2(dy, dx), rod.rotation.z, 'rod alignment')
  close(delta('piston', piston.position.x), delta('slide', rod.position.x), 'piston rod')
  return piston.position.x
})

await check('rail', ({ axle, wheels, flanges }, close, delta) => {
  const travel = delta('travel', wheels.position.x)
  for (const part of [axle, wheels, flanges]) {
    close(part.position.x, wheels.position.x, 'wheelset alignment')
    const turn = delta(part, part.children[0].rotation.z)
    close(travel, -1.245 * turn, 'rolling without slip')
  }
  return travel
})

await check('joint', ({ input, output, cross }, close) => {
  // The yokes turn around different shafts. Their pin axes must remain
  // perpendicular in world space and coincide with the arms of the cross.
  const pin = yoke => new Vector3(0, 1, 0).transformDirection(yoke.children[0].matrixWorld)
  const a = pin(input), b = pin(output)
  close(a.dot(b), 0, 'perpendicular trunnions')
  close(a.dot(new Vector3(0, 1, 0).transformDirection(cross.matrixWorld)), 1, 'input pivot')
  close(b.dot(new Vector3(0, 0, 1).transformDirection(cross.matrixWorld)), 1, 'output pivot')
  return a.y
})

await check('belt', ({ driver, driven }, close, delta) => {
  // The rims travel the same distance in the open belt drive.
  const input = delta('input', driver.children[0].rotation.z)
  const output = delta('output', driven.children[0].rotation.z)
  close(input * .835, output * 2.0875, 'equal belt travel')
  return input
})

await check('bicycle', ({ chainring, sprocket, chain, cranks, pedals }, close, delta) => {
  const turn = delta('cranks', cranks.rotation.z)
  close(delta('front', chainring.rotation.z), turn, 'chainring follows cranks')
  close(delta('rear', sprocket.rotation.z), 2 * turn, '32 to 16 tooth ratio')
  const [a, b] = pedals.children
  close(a.position.x + b.position.x, 0, 'opposed pedals along X')
  close(a.position.y + b.position.y, 0, 'opposed pedals along Y')
  // Check every plate against the next pin, including the closing link.
  const links = chain.children
  assert.equal(links.length, 56)
  for (const [index, link] of links.entries()) {
    const tip = new Vector3(.36, 0, 0).applyMatrix4(link.matrix)
    const next = links[(index + 1) % links.length].position
    close(tip.distanceTo(next), 0, 'chain link ' + index)
  }
  return turn
})

await check('waterwheel', ({ buckets, axle }, close, delta) => {
  const rotor = buckets.getObjectByName('rotor')
  const turn = delta('rim', rotor.rotation.z)
  close(delta('shaft', axle.rotation.z), turn, 'shaft turns with rim')
  const cells = rotor.getObjectsByProperty('name', 'bucketWater')
  assert.equal(cells.length, 20)
  let full = 0, partial = 0
  for (const cell of cells) {
    const { x } = cell.getWorldPosition(new Vector3())
    assert.equal(cell.visible, cell.scale.x > 0)
    if (x < 0) close(cell.scale.x, 0, 'empty on the rising side')
    if (cell.scale.x === 1) full++
    else if (cell.visible) partial++
  }
  assert.ok(full >= 5 && partial >= 2)
  return turn
})

{
  const { create } = await import('../docs/waterwheel/index.js')
  const wheel = create()
  const rim = wheel.root.getObjectByName('frontRim')
  const tracker = wheel.root.getObjectByName('trackedBucket')
  const water = tracker.parent.getObjectByName('bucketWater')
  const position = new Vector3()
  for (let step = 0; step <= 8; step++) {
    wheel.update(step * wheel.interval, 'buckets')
    tracker.getWorldPosition(position)
    const angle = step * Math.PI / 4
    assert.ok(Math.abs(position.x - 1.937 * Math.sin(angle)) < tolerance)
    assert.ok(Math.abs(position.y - 1.937 * Math.cos(angle)) < tolerance)
    if (step === 1 || step === 2) assert.equal(water.scale.x, 1)
    if (step === 3) assert.ok(water.scale.x > 0 && water.scale.x < 1)
    if (step >= 4) assert.equal(water.visible, false)
  }
  wheel.update(8 * wheel.interval, 'axle')
  assert.ok(Math.abs(wheel.targets.axle.rotation.z + 2 * Math.PI) < tolerance)
  for (const id of ['buckets', 'axle', 'buckets', 'flume', '']) {
    wheel.update(1.5, id)
    assert.equal(rim.visible, id !== 'buckets')
    assert.equal(tracker.visible, id === 'buckets')
  }
}

await check('pelton', ({ jet, spoons, shaft }, close, delta) => {
  const runner = spoons.getObjectByName('runner')
  const drive = shaft.getObjectByName('drive')
  const turn = delta('runner', runner.rotation.z)
  close(delta('drive', drive.rotation.z), turn, 'shaft follows runner')
  const stream = jet.getObjectByName('jet')
  close(stream.position.x - stream.scale.y / 2, -2.315, 'fixed nozzle')
  const hit = new Vector3(stream.position.x + stream.scale.y / 2, stream.position.y, 0)
  assert.ok(runner.getObjectsByProperty('name', 'splitter').some(child => {
    const local = child.worldToLocal(hit.clone())
    return Math.abs(local.x) < tolerance && Math.abs(local.y) <= child.geometry.parameters.height / 2
  }), 'jet ends on a splitter')
  return turn
})

{
  const { create } = await import('../docs/pelton/index.js')
  const wheel = create()
  const detail = wheel.root.getObjectByName('splitFlow')
  const streams = detail.getObjectsByProperty('name', 'returnFlow')
  assert.equal(streams.length, 2)
  const ends = streams.map(flow => flow.geometry.parameters.path.getPoint(1))
  assert.ok(ends[0].z * ends[1].z < 0 && ends.every(point => point.x < -1))
  for (const id of ['spoons', 'shaft', 'spoons', 'jet', '']) {
    wheel.update(wheel.interval, id)
    assert.equal(detail.visible, id === 'spoons')
    assert.equal(wheel.root.getObjectByName('runner').visible, !detail.visible)
  }
}

// One step advances the marked board by one paddle spacing.
{
  const { create } = await import('../docs/sternwheel/index.js')
  const boat = create()
  const wheel = boat.root.getObjectByName('wheel')
  const blade = wheel.getObjectByName('markedPaddle')
  const water = boat.root.getObjectByName('water')
  const surface = water.position.y + water.geometry.parameters.height / 2
  const directions = boat.root.getObjectByName('directions')
  const start = new Vector3()
  const point = new Vector3()
  for (let step = 0; step <= 12; step++) {
    boat.update(step * boat.interval, 'paddles')
    assert.ok(directions.visible)
    blade.getWorldPosition(point)
    if (!step) start.copy(point)
    assert.equal(point.y < surface, step < 2 || step > 10)
    if (step === 1) assert.ok(point.x < start.x, 'submerged paddle moves aft')
    if (step === 11) assert.ok(point.x > start.x, 'paddle enters ahead of axle')
  }
  assert.ok(point.distanceTo(start) < tolerance)
  for (const id of ['decks', 'pilot', '']) {
    boat.update(0, id)
    assert.equal(directions.visible, false)
  }
}

// The advancing pools sit against the screw, with horizontal free surfaces.
{
  const { create } = await import('../docs/screwpump/index.js')
  const screw = create()
  const pockets = screw.targets.pockets.getObjectsByProperty('name', 'waterPocket')
  const pointer = screw.root.getObjectByName('pointer')
  const pitch = 6.76 / 4.5
  const v = new Vector3()
  const start = pointer.position.x
  for (let step = 0; step <= 128; step++) {
    screw.update(step * screw.interval / 8, 'pockets')
    screw.root.updateMatrixWorld(true)
    const travel = ((step / 8 + 1) % 16 - 1) / 4
    assert.ok(Math.abs(pointer.position.x - start - travel * pitch) < tolerance)
    assert.ok(pockets[0].parent.visible)
    for (const pocket of pockets) {
      if (!pocket.parent.visible) continue
      const points = pocket.geometry.attributes.position
      const height = v.fromBufferAttribute(points, 0).applyMatrix4(pocket.matrixWorld).y
      for (let i = 0; i < points.count; i++) {
        v.fromBufferAttribute(points, i)
        assert.ok(Math.abs(v.x + pocket.parent.position.x) <= 3.38 + tolerance)
        assert.ok(Math.hypot(v.y, v.z) <= 1.023)
        const y = v.applyMatrix4(pocket.matrixWorld).y
        assert.ok(y <= height + 1e-6)
        if (i % 6 === 0 || i % 6 >= 3) assert.ok(Math.abs(y - height) < 1e-6)
      }
    }
  }
  screw.update(0, 'flight')
  assert.equal(pointer.parent.visible, false)
}

// The expanding chamber admits water. The shrinking chamber discharges it.
{
  const { create } = await import('../docs/pump/index.js')
  const pump = create()
  const { piston, inlet, outlet } = pump.targets
  const liquid = pump.root.getObjectByName('chamber')
  const direction = piston.getObjectByName('direction')
  const seat = .127 / 2 + Math.sqrt(.261 ** 2 - .174 ** 2)
  for (let i = 0; i <= 128; i++) {
    const t = i * pump.interval / 32
    pump.update(t - .001)
    const before = liquid.scale.x
    pump.update(t + .001)
    const change = liquid.scale.x - before
    pump.update(t)
    assert.ok(Math.abs(liquid.position.x - liquid.scale.x / 2 - piston.position.x - .2765) < tolerance)
    assert.ok(Math.abs(liquid.position.x + liquid.scale.x / 2 - 2.324) < tolerance)
    const intake = change > tolerance
    const discharge = change < -tolerance
    assert.equal(direction.visible, intake || discharge)
    if (direction.visible) assert.equal(direction.rotation.z > 0, intake)
    for (const [valve, open] of [[inlet, intake], [outlet, discharge]]) {
      const ball = valve.getObjectByName('ball')
      assert.equal(valve.getObjectByName('flow').visible, open)
      assert.ok(open ? ball.position.y > seat : Math.abs(ball.position.y - seat) < tolerance)
    }
  }
}

// Each tracer travels with a tooth gap along the casing, away from the mesh.
{
  const { create } = await import('../docs/gearpump/index.js')
  const pump = create()
  const { wheels, pockets } = pump.targets
  const upper = wheels.getObjectByName('upper')
  const lower = wheels.getObjectByName('lower')
  const pitch = Math.PI / 8
  for (let i = 0; i <= 128; i++) {
    pump.update(i * pump.interval / 8, 'pockets')
    assert.ok(Math.abs(upper.rotation.z + i * pitch / 8) < tolerance)
    assert.ok(Math.abs(upper.rotation.z + lower.rotation.z - pitch / 2) < tolerance)
    for (const gear of [upper, lower]) {
      const marker = pockets.getObjectByName(gear.name + 'Path')
      const { x, y } = marker.position
      assert.ok(y * gear.position.y > 0)
      if (Math.abs(x) < .97) {
        const dy = y - gear.position.y
        assert.ok(Math.abs(Math.hypot(x, dy) - 1.06) < tolerance)
        const angle = Math.atan2(dy, x) - gear.rotation.z
        assert.ok(Math.abs(Math.cos(16 * angle) + 1) < tolerance)
      }
      if (i === 0) assert.ok(x < -1)
      if (i === 64) assert.ok(x > 1)
    }
  }
}
