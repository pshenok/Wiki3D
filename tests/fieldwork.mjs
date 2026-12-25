import assert from 'node:assert/strict'
import {triangle} from '../docs/lagrange/index.js'
import {rate,create as satellites} from '../docs/orbitplanes/index.js'
import {profile} from '../docs/leewaves/index.js'
import {level} from '../docs/drawdown/index.js'
import {offset} from '../docs/rebound/index.js'
import {boundary} from '../docs/saltwedge/index.js'
import {create as lock} from '../docs/lockchamber/index.js'
import {create as speaker} from '../docs/speaker/index.js'
import {create as sound} from '../docs/soundwave/index.js'
import {create as pore} from '../docs/stoma/index.js'
import {Box3} from '../docs/lib/three.module.min.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,[a,b].join(' vs '))
for(const s of [-1,1]){
  const [x,y,z]=triangle(s)
  close(Math.hypot(x,y,z),3)
  close(Math.hypot(x-3,y,z),3)
}
const orbits=satellites(),canal=lock(),wave=sound()
const [upper,lower,middle]=canal.targets.water.children
const gates=canal.targets.gates.children.filter(g=>g.isGroup)
assert.equal(gates.length,4)
const waterline=b=>b.position.y+b.scale.y/2
const hull=canal.targets.vessel.children[0]
for(let i=0;i<=240;i++){
  const t=i/20,u=i/240
  orbits.update(t)
  for(const [k,r] of [['low',1.6],['polar',2.14],['fixed',3.2]]){
    close(Math.hypot(...orbits.targets[k].userData.anchor),r)
    close(rate(r)**2*r**3,.38**2*3.2**3)
  }
  close(profile(t),profile(t+2*Math.PI/1.95))
  assert.ok(level(0,u)<=level(1,u)&&level(1,u)<=level(2,u))
  close(offset(1,t),-offset(-1,t))
  const x=u*7.44-3.72
  assert.ok(boundary(x)>=-1.77&&boundary(x)<=.58)
  canal.update(t)
  const h=waterline(middle)
  close(hull.position.y-h,.146)
  assert.ok(h>=-.721-1e-8&&h<=.763+1e-8)
  // A moving gate must have equal water levels on its two sides.
  for(const g of gates){
    const closed=Math.PI-Math.atan2(1.254,.412)
    if(Math.abs(g.rotation.y)>closed+1e-7)close(h,waterline(g.position.x<0?upper:lower))
  }
  wave.update(t)
  const marker=wave.targets.marker.children[0].position
  close(marker.y,0)
  close(marker.z,0)
  assert.ok(Math.abs(marker.x)<=.203)
}
// A pointer tracks compression, while the gold row oscillates in place.
const pointers=wave.targets.air.children.filter(o=>o.name==='compression')
const rows=wave.targets.air.children.filter(o=>o.isGroup)
rows.splice(14,0,wave.targets.marker.children[0])
assert.equal(rows.length,29)
const spans=wave.targets.air.getObjectsByProperty('name','wavelength')
const radii=rows.map(row=>{
  const dots=row.children[0].geometry
  dots.computeBoundingBox()
  return dots.boundingBox.max.y-1.5*.492
})
close(radii[14],.085)
close(radii[0],.069)
// The plate reverses while the compression travels on. Compare its arrow
// with the actual displacement on either side of each sampled frame.
const arrow=wave.targets.piston.getObjectByName('plateMotion')
const plate=arrow.parent
const positionAt=t=>{
  wave.update(t,'piston')
  return plate.position.x
}
for(let i=0;i<=64;i++){
  const t=i*wave.interval/8
  const delta=positionAt(t+.001)-positionAt(t-.001)
  const x=positionAt(t)
  assert.ok(arrow.visible)
  close(Math.cos(arrow.rotation.y),Math.sign(delta))
  close(wave.targets.piston.userData.anchor[0],x+.127)
  assert.ok(x+.189<rows[0].position.x-radii[0])
}
for(const id of ['','marker','air']){
  wave.update(0,id)
  assert.ok(!arrow.visible)
}
const diamond=wave.targets.marker.getObjectByName('displacement')
const rest=wave.targets.air.getObjectByName('rest')
assert.equal(diamond.parent,rows[14])
assert.ok(!diamond.visible&&!rest.visible)

for(let step=0;step<=64;step++){
  const t=step*wave.interval/8
  wave.update(t,'marker')
  assert.ok(diamond.visible&&rest.visible)
  assert.ok(spans.every(span=>!span.visible))
  close(diamond.position.x,0)
  close(rest.position.x,0)
  close(rows[14].position.x,-.203*Math.sin(2*Math.PI*step/64))
  const visible=pointers.filter(p=>p.visible)
  assert.ok(visible.length>=2)
  for(const [i,p] of visible.entries()){
    close(Math.cos(2.08*p.position.x-2.5*t),-1)
    if(i)close(p.position.x-visible[i-1].position.x,2*Math.PI/2.08)
  }
  for(let i=1;i<rows.length;i++){
    assert.ok(rows[i].position.x-rows[i-1].position.x>radii[i]+radii[i-1])
  }
  wave.update(t,'air')
  const brackets=spans.filter(span=>span.visible)
  assert.equal(brackets.length,visible.length-1)
  for(const [i,span] of brackets.entries()){
    const half=span.geometry.parameters.width/2
    close(span.position.x-half,visible[i].position.x)
    close(span.position.x+half,visible[i+1].position.x)
  }
}
// The cone and coil move together. The wave travels right while parcels return.
{
  const w=speaker()
  const {cone,coil,air}=w.targets
  const frame=w.root.getObjectByName('frame')
  const columns=air.getObjectsByProperty('name','airColumn')
  const guide=air.getObjectByName('travel')
  assert.equal(columns.length,21)
  assert.ok(!guide.visible)
  const positions=()=>columns.map(c=>c.position.x)
  const start=positions()
  // Rigid parts share draws only within their own moving or fixed assembly.
  for(const part of [frame,cone,coil,w.targets.magnet]){
    assert.equal(new Set(part.children.map(m=>m.material)).size,part.children.length)
  }
  // With closed meshes the software renderer draws only front faces.
  // Probe the bare sleeve and the outside of the first copper turn.
  const {Raycaster,Vector3}=await import('../docs/lib/three.module.min.js')
  for(const x of [-1.88,-3.04]){
    const ray=new Raycaster(new Vector3(x,1,.01),new Vector3(0,-1,0))
    const [outer]=ray.intersectObject(coil)
    assert.ok(outer.face.normal.y>.9)
  }
  const suspension=w.targets.suspension.children
  const palette=()=>suspension.map(m=>m.material.color.getHex())
  const overview=palette()
  const flex=suspension.map(m=>m.geometry.attributes)
  const revisions=()=>flex.map(({normal})=>normal.version)
  const initial=revisions()
  const ends=flex.map(({position:p})=>[p.getX(0),p.getX(p.count-1)])
  w.update(2*w.interval,'coil')
  w.update(2*w.interval,'magnet')
  assert.deepEqual(revisions(),initial)
  assert.deepEqual(positions(),start)
  w.update(2*w.interval,'suspension')
  const highlighted=palette()
  assert.equal(new Set(highlighted).size,2)
  assert.ok(highlighted.every((color,i)=>color!==overview[i]))
  const moved=revisions()
  for(const [i,{position:p}] of flex.entries()){
    assert.ok(moved[i]>initial[i])
    close(p.getX(0),ends[i][0]+cone.position.x)
    close(p.getX(p.count-1),ends[i][1])
  }
  // Switching articles at the same time changes colors without moving either edge.
  w.update(2*w.interval,'cone')
  assert.deepEqual(palette(),overview)
  w.update(2*w.interval,'suspension')
  assert.deepEqual(palette(),highlighted)
  w.update(2*w.interval,'air')
  assert.deepEqual(palette(),overview)
  assert.deepEqual(revisions(),moved)
  assert.notDeepEqual(positions(),start)
  const radius=c=>{
    const bounds=new Box3().setFromObject(c)
    return (bounds.max.x-bounds.min.x)/2
  }
  const tracked=columns.findIndex(c=>c.getObjectByName('parcel'))
  assert.ok(tracked>0)
  const travel=[]
  for(let i=0;i<=64;i++){
    w.update(i*w.interval/8,'air')
    close(cone.position.x,coil.position.x)
    if(i===16)assert.ok(cone.position.x>.15)
    if(i===48)assert.ok(cone.position.x<-.15)
    close(frame.position.x,0)
    const x=columns[tracked].position.x
    assert.ok(guide.visible)
    close(air.userData.anchor[0],x)
    assert.ok(Math.abs(x-guide.position.x)<=guide.geometry.parameters.width/2+1e-7)
    travel.push(x)
    for(let j=1;j<columns.length;j++){
      const a=columns[j-1],b=columns[j]
      assert.ok(b.position.x-a.position.x>radius(a)+radius(b))
      // Half a cycle shifts the pattern five columns to the right.
      if(i===32&&j>=5)close(b.position.x-start[j-5],2.13/2)
    }
  }
  for(const tick of guide.children){
    const end=guide.position.x+tick.position.x
    assert.ok(travel.some(x=>Math.abs(x-end)<.0002))
  }
  assert.ok(Math.max(...travel)-Math.min(...travel)>.3)
  positions().forEach((x,i)=>close(x,start[i]))
}
const stoma=pore()
function gap(t){
  stoma.update(t)
  const [left,right]=stoma.targets.guard.children.map(g=>new Box3().setFromObject(g))
  return right.min.x-left.max.x
}
assert.ok(gap(0)>gap(Math.PI/.91))
close(gap(0),gap(2*Math.PI/.91))
console.log('Orbital tracks, earth science diagrams, canal gates, air parcels and stomatal motion OK')

// The first bone stays against the moving center while the outer rim is fixed.
{
  const {create}=await import('../docs/ear/index.js')
  const ear=create()
  // A canal viewed edge-on loses almost all its projected area.
  const loops=ear.targets.balance.getObjectsByProperty('name','canalLoop')
  assert.equal(loops.length,3)
  const colors=()=>loops.map(loop=>loop.material.color.getHex())
  const overview=colors()
  ear.update(0,'balance')
  const {yaw,pitch}=ear.view('balance')
  const eye=ear.root.position.clone().setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
  assert.equal(new Set(colors()).size,3)
  for(const loop of loops){
    const path=loop.geometry.parameters.path.getPoints(36)
    const area=path.reduce((sum,p,i)=>sum+p.clone().cross(path[(i+1)%path.length]).dot(eye),0)/2
    assert.ok(Math.abs(area)>.5)
  }
  ear.update(8*ear.interval,'balance')
  close(ear.root.rotation.y,0)
  ear.update(0,'')
  assert.deepEqual(colors(),overview)
  const membrane=ear.root.getObjectByName('membrane')
  const bones=ear.root.getObjectByName('boneChain')
  const {Raycaster,Vector3}=await import('../docs/lib/three.module.min.js')
  const parts=['malleus','incus','stapes'].map(name=>bones.getObjectByName(name))
  const original=parts.map(o=>o.material)
  const pose=ear.view('ossicles')
  const axis=new Vector3().setFromSphericalCoords(1,Math.PI/2-pose.pitch,pose.yaw)
  const surface=membrane.children[0].geometry.attributes.position
  const point=i=>membrane.localToWorld(membrane.position.clone().fromBufferAttribute(surface,i))
  for(const id of ['eardrum','ossicles']){
    const centers=[],edges=[]
    for(let i=0;i<=64;i++){
      ear.update(i*ear.interval/8,id)
      assert.ok(ear.targets.eardrum.visible&&ear.targets.ossicles.visible)
      if(id==='ossicles'){
        ear.root.updateMatrixWorld(true)
        assert.equal(new Set(parts.map(o=>o.material.color.getHex())).size,3)
        // Look through the stirrup from the article camera and check both arms.
        for(const side of [-1,0,1]){
          const origin=bones.localToWorld(new Vector3(.838,-.13+side*.148,.105)).add(axis)
          const ray=new Raycaster(origin,axis.clone().negate())
          assert.equal(ray.intersectObject(parts[2]).length>0,side!==0)
        }
      }
      const tip=bones.localToWorld(bones.position.clone().set(-.42,-.42,.04))
      const center=point(0)
      assert.ok(center.distanceTo(tip)<.083)
      centers.push(center)
      edges.push(point(12))
    }
    assert.ok(edges.every(p=>p.distanceTo(edges[0])<1e-7))
    assert.ok(centers[0].distanceTo(centers[32])>.12)
    close(centers[0].distanceTo(centers[64]),0)
  }
  ear.update(0,'')
  parts.forEach((o,i)=>assert.equal(o.material,original[i]))
  // The signal travels along a stationary bundle and clears the outer
  // fibers. It repeats after eight presses, including on later cycles.
  const signal=ear.targets.nerve.getObjectByName('nerveSignal')
  const positions=[]
  for(let i=0;i<=32;i++){
    ear.update(i*ear.interval,'nerve')
    assert.ok(ear.targets.cochlea.visible&&ear.targets.nerve.visible&&signal.visible)
    close(ear.root.rotation.y,0)
    const u=(signal.position.x-2.62)/2.84
    close(u,.43+.57*(i%8)/8)
    const outer=.227+.35*(1-u)**4+.076+.021*(1-u)**4
    assert.ok(signal.scale.y*(1-.068)>outer)
    close(signal.scale.y,signal.scale.z)
    if(i<8)positions.push(signal.position.clone())
    else close(positions[i%8].distanceTo(signal.position),0)
  }
  // Trace the whole spiral without disappearing into the hidden nerve view.
  const guide=ear.targets.cochlea.getObjectByName('coilGuide')
  assert.ok(!guide.visible)
  const spiral=[]
  for(let i=0;i<34;i++){
    ear.update(i*ear.interval,'cochlea')
    assert.ok(ear.targets.cochlea.visible&&!ear.targets.nerve.visible&&guide.visible)
    close(ear.root.rotation.y,0)
    if(i<17)spiral.push(guide.position.clone())
    else close(spiral[i-17].distanceTo(guide.position),0)
  }
  const radius=p=>Math.hypot(p.x-2.62,(p.y+.97)/.98)
  assert.ok(radius(spiral[0])>1.2&&radius(spiral[16])<.024)
  for(let i=1;i<=16;i++)assert.ok(radius(spiral[i])<radius(spiral[i-1]))
  ear.update(0,'')
  assert.ok(!guide.visible)
  // Follow one pressure change until it reaches the moving membrane.
  const ring=ear.targets.canal.getObjectByName('pressureGuide')
  const normal=ring.material
  let distance=Infinity
  const start=ring.position.clone()
  for(let i=0;i<=32;i++){
    ear.update(i*ear.interval,'canal')
    assert.ok(ear.targets.canal.visible&&ear.targets.eardrum.visible&&!ear.targets.ossicles.visible)
    close(ear.root.rotation.y,0)
    assert.notEqual(ring.material,normal)
    assert.ok(ring.scale.x>.2)
    const gap=membrane.parent.position.x-ring.position.x
    assert.ok(gap>0)
    if(i===0)start.copy(ring.position)
    if(i===27)assert.ok(gap<.06)
    if(i===28)assert.ok(gap>3)
    else assert.ok(gap<distance)
    distance=gap
  }
  close(start.distanceTo(ring.position),0)
  ear.update(0,'')
  assert.equal(ring.material,normal)
  close(ring.rotation.z,0)
}
