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
