// Run with node tests/mechanics.mjs. Uses bundled Three.js transforms only.
// Each case returns one moving coordinate so a frozen animation cannot pass
// just because its initial pose satisfies all the geometric constraints.
import assert from 'node:assert/strict'
import { Vector3 } from '../docs/lib/three.module.min.js'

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
