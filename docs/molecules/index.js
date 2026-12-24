import * as T from '../lib/three.module.min.js'

// Coordinates use approximate ångströms. Each model has its own display scale.
// The spheres and rods are diagram symbols, not atomic surfaces or electron paths.
const rad = Math.PI / 180
const { sin, cos, sqrt } = Math
const elements = {
  H: { size: .255, color: 0xf0f4fc },
  N: { size: .395, color: 0x386df2 },
  O: { size: .395, color: 0xf03548 },
  C: { size: .417, color: 0x445269 }
}

function structures() {
  const x = .958 * sin(52.25 * rad)
  const y = .958 * cos(52.25 * rad)
  const d = 1.09 / sqrt(3)
  // Three equally spaced H atoms at a common height below N.
  const h = sqrt((1 + 2 * cos(106.8 * rad)) / 3)
  const r = sqrt(1 - h*h)
  const hydrogen = [0, 120, 240].map(a => ['H', 1.012*r*sin(a*rad), -1.012*h, 1.012*r*cos(a*rad)])
  const ring = (symbol, radius) => [0, 60, 120, 180, 240, 300].map(a =>
    [symbol, radius*cos(a*rad), radius*sin(a*rad), 0])

  return {
    water: {
      atoms: [['O', 0, 0, 0], ['H', -x, -y, 0], ['H', x, -y, 0]],
      bonds: [[0,1], [0,2]], tilt: [.21, -.27, -.22], scale: 1.16, label: .96
    },
    oxygen: {
      atoms: [['O', -.604, 0, 0], ['O', .604, 0, 0]],
      bonds: [[0,1,2]], tilt: [-.16, -.30, .37], scale: 1.17, label: .90
    },
    methane: {
      atoms: [['C', 0, 0, 0], ['H', d, d, d], ['H', -d, -d, d], ['H', d, -d, -d], ['H', -d, d, -d]],
      bonds: [[0,1], [0,2], [0,3], [0,4]], tilt: [.22, -.23, -.33], scale: .99, label: 1.18
    },
    co2: {
      atoms: [['C', 0, 0, 0], ['O', -1.16, 0, 0], ['O', 1.16, 0, 0]],
      bonds: [[0,1,2], [0,2,2]], tilt: [.12, .37, -.38], scale: .90, label: .95
    },
    ammonia: {
      atoms: [['N', 0, 0, 0], ...hydrogen],
      bonds: [[0,1], [0,2], [0,3]], tilt: [.64, .18, .10], scale: 1.06, label: 1.04
    },
    benzene: {
      atoms: [...ring('C', 1.39), ...ring('H', 2.48)],
      bonds: [...Array(6).keys()].flatMap(i => [[i, (i+1)%6], [i,i+6]]),
      tilt: [.70, -.13, -.31], scale: .51, label: 1.19
    }
  }
}

// Bake soft contact shading where the rods enter each atom. The shading moves
// with the model and works without extra shadow or post-processing passes.
function shade(geometry, occlusion) {
  const p = geometry.getAttribute('position')
  const v = new T.Vector3()
  const colors = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; ++i) {
    const intensity = occlusion(v.fromBufferAttribute(p, i))
    colors.fill(intensity, i*3, i*3+3)
  }
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  return geometry
}

function molecule(id, {atoms, bonds, scale}, paint) {
  const group = new T.Group()
  const points = atoms.map(([, x,y,z]) => new T.Vector3(x,y,z))
  const axes = atoms.map(() => [])
  const up = new T.Vector3(0,1,0)
  for (const [a,b,order = 1] of bonds) {
    const direction = points[b].clone().sub(points[a])
    const length = direction.length()
    direction.normalize()
    axes[a].push(direction)
    axes[b].push(direction.clone().negate())
    const ra = elements[atoms[a][0]].size
    const rb = elements[atoms[b][0]].size
    const radius = order === 1 ? .092 : .061
    const cylinder = shade(new T.CylinderGeometry(radius, radius, length, 32, 32, true), p => {
      const depth = Math.min(length/2 + p.y - ra, length/2 - p.y - rb)
      return 1 - .73 * Math.exp(-Math.max(0,depth)*13)
    })
    for (const offset of order === 2 ? [-.109,.109] : [0]) {
      const rod = new T.Mesh(cylinder, paint.bond)
      rod.position.lerpVectors(points[a], points[b], .5)
      rod.position.y += offset // all double bonds lie along the local X axis
      rod.quaternion.setFromUnitVectors(up, direction)
      group.add(rod)
    }
  }

  for (const [i, [symbol]] of atoms.entries()) {
    const sphere = shade(new T.SphereGeometry(1, 48, 32), normal => {
      const dot = Math.max(...axes[i].map(axis => axis.dot(normal)))
      return 1 - .76 * Math.exp(8 * (dot - 1))
    })
    const ball = new T.Mesh(sphere, paint[symbol])
    ball.position.copy(points[i])
    ball.scale.setScalar(elements[symbol].size)
    group.add(ball)
  }

  if (id === 'benzene') {
    const ring = new T.Mesh(new T.TorusGeometry(.763, .045, 12, 80), paint.aromatic)
    group.add(ring)
  }
  // Centering at the middle of the full silhouette keeps asymmetric molecules
  // (e.g., water) near their label as the viewer rotates.
  const center = new T.Box3().setFromObject(group).getCenter(new T.Vector3())
  for (const child of group.children) child.position.sub(center)
  group.scale.setScalar(scale)
  return group
}

export function create() {
  const root = new T.Group()
  const targets = {}
  const models = structures()
  const ids = Object.keys(models)
  const paint = {
    bond: new T.MeshStandardMaterial({
      color: 0xc1cddb, roughness: .29, metalness: .52, vertexColors: true
    }),
    aromatic: new T.MeshStandardMaterial({
      color: 0x67e2eb, emissive: 0x247186, roughness: .23, metalness: .36
    })
  }
  for (const [symbol, {color}] of Object.entries(elements)) {
    paint[symbol] = new T.MeshStandardMaterial({
      color, roughness: .257, metalness: .13, vertexColors: true
    })
  }
  for (const id of ids) {
    const holder = new T.Group()
    holder.name = id
    holder.add(molecule(id, models[id], paint))
    holder.userData.anchor = [0, -models[id].label, 0]
    targets[id] = holder
    root.add(holder)
  }

  // An adaptive gallery with room beneath each structure for its annotation.
  function layout(aspect) {
    const cols = aspect > 1.1 ? 3 : 2
    const rows = 6 / cols
    const height = Math.max(3.81 * rows, 3.53 * cols / aspect)
    const width = height * aspect
    return {
      cols, rows, stepX: Math.min(4.84, width / cols),
      stepY: Math.min(4.42, height / rows), span: Math.min(width, height)
    }
  }

  function update(t = 0, id = '', aspect = 1) {
    const {cols, rows, stepX, stepY} = layout(aspect)
    ids.forEach((key, i) => {
      const holder = targets[key]
      holder.visible = !id || key === id
      const layer = [.24,-.15,-.25,.33,.07,-.09][i]
      holder.position.set(
        (i%cols - (cols-1)/2) * stepX,
        ((rows-1)/2 - Math.floor(i/cols)) * stepY + .45,
        layer
      )
      const [x,y,z] = models[key].tilt
      const phase = t * .49 + 2.2 * i
      holder.children[0].rotation.set(
        x + .12 * sin(phase),
        y + .21 * sin(phase * .83),
        z + .06 * cos(phase * .67)
      )
    })
  }

  function view(id, aspect = 1) {
    if (!id) return {center: [0,0,0], span: layout(aspect).span, yaw: 0, pitch: 0}
    const span = {water: 4.1, oxygen: 3.91, methane: 4.24, co2: 4.75, ammonia: 4.09, benzene: 4.59}[id]
    return {center: targets[id].position.toArray(), span, yaw: 0, pitch: 0}
  }
  update()
  return {root, targets, update, view}
}
