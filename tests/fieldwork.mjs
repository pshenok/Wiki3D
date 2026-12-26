import assert from 'node:assert/strict'
import {triangle} from '../docs/lagrange/index.js'
import {rate,create as satellites} from '../docs/orbitplanes/index.js'
import {profile} from '../docs/leewaves/index.js'
import {level} from '../docs/drawdown/index.js'
import {offset} from '../docs/rebound/index.js'
import {boundary} from '../docs/saltwedge/index.js'
import {ivory} from '../docs/lib/kinetics.js'
import {create as buoyancy} from '../docs/buoyancy/index.js'
import {create as ballValve} from '../docs/ballvalve/index.js'
import {create as valve} from '../docs/gatevalve/index.js'
import {create as archDam} from '../docs/archdam/index.js'
import {create as lock} from '../docs/lockchamber/index.js'
import {create as sound} from '../docs/soundwave/index.js'
import {create as pore} from '../docs/stoma/index.js'
import {Box3,Raycaster,Vector3} from '../docs/lib/three.module.min.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,[a,b].join(' vs '))
for(const s of [-1,1]){
  const [x,y,z]=triangle(s)
  close(Math.hypot(x,y,z),3)
  close(Math.hypot(x-3,y,z),3)
}
// The reservoir cutaway exposes both levels on the same center plane.
{
  const dam=archDam()
  const pressure=dam.root.getObjectByName('pressure')
  const thrust=dam.root.getObjectByName('thrust')
  const direction=arrow=>new Vector3(0,1,0).applyQuaternion(arrow.quaternion)
  assert.equal(pressure.children.length,3)
  for(const arrow of pressure.children){
    const normal=direction(arrow)
    assert.ok(normal.z>0)
    close(normal.dot(new Vector3(1,0,.434*arrow.position.x)),0)
  }
  for(const side of [-1,1]){
    const markers=thrust.children.filter(o=>o.position.x*side>0)
    assert.ok(markers.some(o=>Math.abs(o.position.x)>3))
    for(const arrow of markers)assert.ok(direction(arrow).x*side>0)
  }
  for(const id of ['reservoir','wall','rock','reservoir','']){
    dam.update(2,id)
    assert.equal(pressure.visible,id==='wall')
    assert.equal(thrust.visible,id==='wall'||id==='rock')
    for(const [name,height] of [['pool',1.412],['river',-1.735]]){
      const halves=dam.root.getObjectsByProperty('name',name).filter(o=>o.visible)
      assert.equal(halves.length,id==='reservoir'?1:2)
      for(const half of halves){
        const bounds=new Box3().setFromObject(half)
        close(bounds.max.y,height)
        close(bounds.min.y,-1.904)
        if(id==='reservoir')close(bounds.max.x,0)
      }
    }
  }
}

// The water moves past the gauges but stays at the same mark on each block.
{
  const w=buoyancy()
  const gauges=w.root.getObjectByName('gauges')
  // Keep all three rulers in two draws while preserving the nine ticks per post.
  assert.equal(gauges.children.length,2)
  const ticks=gauges.children.find(m=>m.material===ivory)
  const heights=new Set()
  const vertices=ticks.geometry.attributes.position
  for(let i=0;i<vertices.count;i++){
    heights.add([Math.round((vertices.getX(i)+1.19)/2.63),Math.round(vertices.getY(i)/.21)].join(','))
  }
  for(let x=-1;x<=1;x++)for(let y=-4;y<=4;y++)assert.ok(heights.has([x,y].join(',')))
  const fixed=new Box3().setFromObject(gauges)
  const water=w.root.getObjectByName('water')
  assert.ok(water.material.transparent&&water.material.opacity>0&&water.material.opacity<1)
  for(const [step,level] of [[0,0],[2,.42],[4,0],[6,-.42],[8,0]]){
    w.update(step*w.interval,'half')
    w.root.updateMatrixWorld(true)
    assert.ok(fixed.equals(new Box3().setFromObject(gauges)))
    const tank=new Box3().setFromObject(water)
    close(tank.max.y,level)
    close(tank.min.y,-2.36)
    for(const [id,fraction] of [['light',.25],['half',.5],['dense',.75]]){
      const g=w.targets[id]
      const {min,max}=new Box3().setFromObject(g.getObjectByName('block'))
      const line=g.getObjectByName('waterline').getWorldPosition(new Vector3())
      const reading=g.getObjectByName('reading')
      assert.ok(reading.visible)
      close(reading.getWorldPosition(new Vector3()).y,tank.max.y)
      close(line.y,tank.max.y)
      close(line.z,tank.max.z)
      assert.ok(min.y>tank.min.y&&max.y>level)
      close((line.y-min.y)/(max.y-min.y),fraction)
    }
  }
  // Each article marks only its own block, one dot per underwater quarter.
  const visibleForces={'':[true,true,true],light:[true,false,false],half:[false,false,false],dense:[true,false,true]}
  for(const focus of ['',...Object.keys(w.targets),'']){
    for(const step of [2,6]){
      w.update(step*w.interval,focus)
      w.root.updateMatrixWorld(true)
      for(const [i,g] of Object.values(w.targets).entries()){
        const forces=g.getObjectByName('forces')
        assert.equal(forces.visible,visibleForces[focus][i])
        const [up,down]=forces.children.map(o=>new Box3().setFromObject(o))
        close(up.max.y-up.min.y,.427*(i+1))
        close(down.max.y-down.min.y,up.max.y-up.min.y)
        if(focus&&forces.visible){
          close(g.position.y-up.max.y,.18)
          close(down.min.y-g.position.y,.18)
        }
        const dots=g.getObjectByName('quarters')
        assert.equal(dots.visible,g===w.targets[focus])
        const marks=dots.getObjectsByProperty('name','quarter')
        assert.equal(marks.length,i+1)
        const block=new Box3().setFromObject(g.getObjectByName('block'))
        const quarter=(block.max.y-block.min.y)/4
        for(const [j,dot] of marks.entries()){
          close(dot.getWorldPosition(new Vector3()).y,block.min.y+(i-j+.5)*quarter)
        }
      }
    }
  }
}
// A viewer looking down the pipe can see through the ball at full travel.
{
  const w=ballValve()
  const {bore,lever}=w.targets
  const view=w.view('bore')
  close(view.yaw,Math.PI/2)
  close(view.pitch,0)
  close(w.view('lever').yaw,0)
  for(let i=0;i<=8;i++){
    w.update(i*w.interval,'bore')
    w.root.updateMatrixWorld()
    close(bore.rotation.y,lever.rotation.y)
    if(i%4)continue
    close(bore.rotation.y,i===4?0:Math.PI/2)
    for(const y of [-.55,0,.55]){
      const ray=new Raycaster(new Vector3(4,y,0),new Vector3(-1,0,0))
      assert.equal(ray.intersectObject(w.root,true).length===0,i===4)
    }
  }
}
// Look through the valve from the passage camera. The bottom clears first.
{
  const w=valve()
  const {yaw,pitch}=w.view('passage')
  const eye=new Vector3().setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
  function blocked(y){
    const origin=eye.clone().multiplyScalar(5)
    origin.y+=y
    return new Raycaster(origin,eye.clone().negate()).intersectObject(w.root).length>0
  }
  const near=w.root.getObjectByName('nearPipe')
  // Each bolt still has a steel head and a dark center after batching.
  const bolts=near.getObjectByName('bolts')
  assert.equal(bolts.children.length,2)
  w.root.updateMatrixWorld(true)
  for(let i=0;i<8;i++){
    const a=(2*i+1)*Math.PI/8
    const origin=bolts.localToWorld(new Vector3(1.027*Math.cos(a)+.01,1.027*Math.sin(a),1))
    const ray=new Raycaster(origin,new Vector3(-1,0,0))
    assert.equal(new Set(ray.intersectObject(bolts).map(hit=>hit.object.material)).size,2)
  }
  const rim=w.root.getObjectByName('rim')
  const gate=w.root.getObjectByName('plate')
  const scale=w.root.getObjectByName('turnScale')
  const ticks=scale.getObjectsByProperty('name','tick')
  const pointer=scale.getObjectByName('tipLevel')
  const stem=w.root.getObjectByName('stem')
  const thread=w.root.getObjectByName('thread').geometry.parameters.path
  const threadPitch=thread.getPoint(1/13).y-thread.getPoint(0).y
  assert.equal(ticks.length,10)
  for(const [i,tick] of ticks.entries()){
    close(tick.position.y,i*threadPitch)
    const phase=Math.acos(1-2*i/9)
    w.update(phase*w.interval*8/(2*Math.PI),'wheel')
    w.root.updateMatrixWorld(true)
    assert.ok(scale.visible)
    close(pointer.position.y,tick.position.y)
    close(pointer.getWorldPosition(new Vector3()).y,new Box3().setFromObject(stem).max.y)
    close(-rim.rotation.z/(2*Math.PI),i)
  }
  // Track the painted rim through repeated opening and closing strokes.
  const band=rim.getObjectByName('turnBand')
  const point=new Vector3().fromBufferAttribute(band.geometry.attributes.position,0)
  const local=point.clone().applyEuler(band.rotation)
  const onRim=()=>band.localToWorld(point.clone()).sub(rim.getWorldPosition(new Vector3()))
  let time=0
  for(let step=0;step<=72;step++){
    w.update(time,'wheel')
    w.root.updateMatrixWorld(true)
    const turns=Math.min(step%36,36-step%36)/2
    close(pointer.position.y,turns*threadPitch)
    close(-rim.rotation.z/(2*Math.PI),turns)
    assert.equal(ticks.filter(t=>t.material===pointer.material).length,Math.floor(turns)+1)
    assert.ok(band.visible)
    close(onRim().x,step%2?-local.x:local.x)
    if(step%36===0)close(time,step/36*w.interval*8)
    const next=w.nextStep(time,'wheel')
    assert.ok(next>time)
    time=next
  }
  for(const id of ['','gate','passage']){
    w.update(time,id)
    assert.equal(w.nextStep(time,id),undefined)
    assert.ok(!scale.visible&&!band.visible)
  }
  const seats=w.root.getObjectsByProperty('name','seat')
  assert.equal(seats.length,2)
  w.update(0,'gate')
  assert.equal(near.visible,false)
  const openings=[]
  for(let step=0;step<=8;step++){
    w.update(step*w.interval,'passage')
    w.root.updateMatrixWorld(true)
    assert.ok(near.visible&&!scale.visible)
    const panel=new Box3().setFromObject(gate)
    // The panel stays against both seats and stops below the crossbar.
    for(const seat of seats){
      const bounds=new Box3().setFromObject(seat)
      if(bounds.min.x>0)close(bounds.min.x,panel.max.x)
      else close(bounds.max.x,panel.min.x)
    }
    assert.ok(panel.max.y<2.649)
    if(step%4===2)close(panel.min.y,0)
    // Each turn of the captive nut translates the stem by one thread pitch.
    close(-rim.rotation.z/(2*Math.PI)*threadPitch,w.targets.gate.position.y)
    const bore=new Raycaster(new Vector3(.132,2.62,0),new Vector3(0,1,0))
    assert.equal(bore.intersectObjects([w.targets.passage,w.targets.wheel]).length,0)
    openings.push([blocked(-.7),blocked(.7)])
  }
  assert.deepEqual(openings[0],[true,true])
  assert.deepEqual(openings[2],[false,true])
  assert.deepEqual(openings[4],[false,false])
  assert.deepEqual(openings,openings.slice().reverse())
}
const orbits=satellites(),canal=lock(),wave=sound()
const [upper,lower,middle]=canal.targets.water.children
const gates=canal.targets.gates.getObjectsByProperty('name','gate')
const nearWall=canal.targets.gates.getObjectByName('nearWall')
const direction=canal.targets.water.getObjectByName('levelDirection')
const passage=canal.targets.water.getObjectByName('activePassage')
// Filling and draining both move water from the higher side to the lower
// side. The active connection must switch gates between those strokes.
for(const t of [3,9]){
  canal.update(t,'water')
  const arrows=passage.children.slice(1)
  assert.ok(passage.visible)
  close(passage.position.x,t===3?-2.068:2.068)
  const positions=arrows.map(a=>a.position.clone())
  const headings=arrows.map(a=>new Vector3(1,0,0).applyQuaternion(a.quaternion))
  assert.ok(headings.some(v=>v.y<-.95)&&headings.some(v=>v.y>.95))
  assert.ok(headings.filter(v=>v.x>.95).length>=2)
  canal.update(t+.001,'water')
  arrows.forEach((a,i)=>assert.ok(a.position.clone().sub(positions[i]).normalize().dot(headings[i])>.99))
  for(const id of ['','gates','vessel']){
    canal.update(t,id)
    assert.ok(!passage.visible)
  }
}
const stripe=canal.targets.vessel.getObjectByName('waterline')
assert.equal(gates.length,4)
// The five horizontal braces swing with each leaf as one rigid frame.
canal.update(3,'gates')
canal.root.updateMatrixWorld(true)
for(const gate of gates){
  const frame=gate.getObjectByName('frame')
  assert.equal(frame.children.length,1)
  // Only the leaf panel reaches the meeting plane at the brace heights.
  const vertices=frame.children[0].geometry.attributes.position
  for(let i=0;i<vertices.count;i++){
    const v=frame.localToWorld(new Vector3().fromBufferAttribute(vertices,i))
    assert.ok(v.z*Math.sign(gate.position.z)>.008)
  }
  for(let j=-4;j<=4;j++){
    const origin=frame.localToWorld(new Vector3(.63,j*.236,1))
    const ray=new Raycaster(origin,new Vector3(0,0,-1).transformDirection(frame.matrixWorld))
    assert.equal(ray.intersectObject(frame).length>0,j%2===0)
  }
}
// In close-up, each arrow must point along the actual path of its leaf.
for(const id of ['','water'])assert.equal(canal.nextStep(3,id),undefined)
const arrows=canal.root.getObjectsByProperty('name','swing')
assert.equal(arrows.length,2)
for(const start of [0,12]){
  let t=start
  for(const status of [1,2,8,7,9,2,3,4]){
    t=canal.nextStep(t,'gates')
    assert.equal(canal.status(t),status)
    canal.update(t,'gates')
    canal.root.updateMatrixWorld(true)
    for(const arrow of arrows){
      assert.equal(arrow.visible,status===8||status===9)
      if(!arrow.visible)continue
      const v=new Vector3(0,1,0).transformDirection(arrow.matrixWorld)
      const from=arrow.getWorldPosition(new Vector3())
      canal.update(t+.001,'gates')
      const delta=arrow.getWorldPosition(new Vector3()).sub(from)
      assert.ok(v.dot(delta.normalize())>.999)
      canal.update(t,'gates')
      canal.root.updateMatrixWorld(true)
    }
    canal.update(t)
    assert.ok(arrows.every(a=>!a.visible))
  }
  close(t,start+12)
}
// Preparing the software scene needs no texture. WebGL reuses one tile
// for both color and relief, with a white first texel for smooth fittings.
const quay=canal.targets.gates.children.find(o=>o.isMesh&&o.geometry.attributes.uv)
assert.equal(quay.material.map,null)
quay.onBeforeRender()
const tile=quay.material.map
assert.equal(tile,quay.material.bumpMap)
assert.deepEqual([...tile.image.data.slice(0,4)],[255,255,255,255])
assert.ok(tile.image.data.some(value=>value<128))
quay.onBeforeRender()
assert.equal(quay.material.map,tile)
const glass=nearWall.getObjectByName('glass')
assert.ok(glass.material.transparent&&glass.material.opacity>0&&glass.material.opacity<.5)
// The glass must let readers select the moving hull through it.
canal.update(3)
canal.root.updateMatrixWorld(true)
const through=new Raycaster(new Vector3(0,.14,4),new Vector3(0,0,-1))
assert.equal(through.intersectObject(glass).length,0)
assert.ok(through.intersectObject(canal.targets.vessel).length)
// Keep the frame and wall fittings clear of the open gates.
for(const wall of [nearWall,canal.targets.gates]){
  const {position}=wall.children.find(o=>o.isMesh).geometry.attributes
  for(const gate of gates.filter(g=>g.parent===wall)){
    const length=Math.hypot(gate.position.z,.412)
    for(let j=0;j<position.count;j++){
      const x=gate.position.x-position.getX(j)
      if(x<0||x>length+.01||Math.abs(position.getY(j))>1.1)continue
      assert.ok(Math.abs(position.getZ(j))>1.26,'Fitting obstructs open gate at '+position.getX(j))
    }
  }
}
const waterline=b=>b.position.y+b.scale.y/2
// The visible ripples must meet the moving waterline, even at the V-shaped ends.
for(const pool of [upper,middle,lower]){
  const sheet=pool.getObjectByName('ripples')
  const {position,color,normal}=sheet.geometry.attributes
  canal.update(0)
  const first=color.array.slice(),tilt=normal.array.slice()
  canal.update(1)
  assert.notDeepEqual(color.array,first)
  assert.notDeepEqual(normal.array,tilt)
  canal.update(12+1.5e-7)
  assert.deepEqual(color.array,first)
  assert.deepEqual(normal.array,tilt)
  for(let j=0;j<position.count;j++)close(position.getY(j),.5)
}
// Camera-only redraws reuse the water buffers. Switching to a cutaway
// at the same instant removes the front leaves and their contact shadows.
{
  const {color,normal}=middle.getObjectByName('ripples').geometry.attributes
  canal.update(3,'water')
  const frame=color.array.slice(),versions=[color.version,normal.version]
  canal.update(3,'water')
  assert.deepEqual([color.version,normal.version],versions)
  canal.update(3,'vessel')
  assert.notDeepEqual(color.array,frame)
  canal.update(3,'water')
  assert.deepEqual(color.array,frame)
  canal.update(3.5,'water')
  assert.notDeepEqual(color.array,frame)
  canal.update(3,'water')
  assert.deepEqual(color.array,frame)
}
// Once the leaves fold back, the V-shaped shadow must clear the channel.
// Both meshes sample the same waves where the two pools meet.
for(const [pool,openTime] of [[upper,6],[lower,0]]){
  const outside=pool.getObjectByName('ripples').geometry
  const inside=middle.getObjectByName('ripples').geometry
  const edge=(geo,right)=>{
    const {widthSegments:n,heightSegments:m}=geo.parameters
    return Array.from({length:m+1},(_,j)=>j*(n+1)+(right?n:0))
  }
  const a=edge(outside,pool===upper),b=edge(inside,pool===lower)
  const light=()=>outside.attributes.color.getY(a[(a.length-1)/2])
  canal.update(openTime,'gates')
  const clear=light()
  for(let j=0;j<a.length;j++){
    close(outside.attributes.color.getY(a[j]),inside.attributes.color.getY(b[j]))
  }
  canal.update(openTime+canal.interval,'gates')
  assert.ok(clear>1.3*light(),'Open gate still casts a shadow across the channel')
}
const hull=canal.targets.vessel.children[0]
// At the lowest water level the near wall must not hide the hull.
canal.update(0)
canal.root.updateMatrixWorld(true)
const beamEdge=new Box3().setFromObject(hull).max.z
for(const detail of ['vessel','water']){
  canal.update(0,detail)
  const visible=[]
  canal.targets.gates.traverseVisible(o=>{if(o.isMesh)visible.push(o)})
  const {yaw,pitch}=canal.view(detail)
  const direction=new Vector3().setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
  const ray=new Raycaster(new Vector3(0,waterline(middle),beamEdge),direction)
  assert.equal(ray.intersectObjects(visible).length,0,detail+' view of waterline')
}
// Each open pair and both halfway points must be reachable without autoplay.
const floor=canal.targets.water.getObjectByName('chamberFloor')
const wet=[middle.material,middle.getObjectByName('ripples').material]
// At each gate, the yellow bar spans the actual difference between the
// two adjacent water surfaces. It disappears at equal levels, even before
// the leaves start moving. Changing views at the same time must hide it.
const gaps=nearWall.getObjectsByProperty('name','levelGap')
assert.equal(gaps.length,2)
for(let i=0;i<=120;i++){
  const t=i/10
  canal.update(t,'water')
  canal.root.updateMatrixWorld(true)
  const h=waterline(middle)
  for(const mark of gaps){
    const other=waterline(mark.position.x<0?upper:lower)
    assert.equal(mark.visible,Math.abs(other-h)>1e-6)
    const bounds=new Box3().setFromObject(mark)
    close(bounds.min.y,Math.min(h,other))
    close(bounds.max.y,Math.max(h,other))
  }
  close(gaps[0].scale.y+gaps[1].scale.y,waterline(upper)-waterline(lower))
  canal.update(t,['','vessel','gates'][i%3])
  assert.ok(gaps.every(mark=>!mark.visible))
}
canal.update(0)
canal.root.updateMatrixWorld(true)
const draft=waterline(middle)-new Box3().setFromObject(hull).min.y
assert.ok(draft>0)
const guide=canal.targets.vessel.getObjectByName('draftGuide')
const white=guide.getObjectByName('draft'),yellow=guide.getObjectByName('clearance')
assert.ok(!guide.visible)
for(let i=0;i<240;i++){
  const t=i/10,next=canal.nextStep(t,'vessel')
  assert.ok(t<next&&next<=t+6)
  assert.equal(next%3,0)
  canal.update(t,'vessel')
  const before=waterline(middle)
  canal.update(next,'vessel')
  assert.ok(Math.abs(before-waterline(middle))>1e-7)
}
for(let step=0;step<=8;step++){
  canal.update(step*canal.interval,'vessel')
  canal.root.updateMatrixWorld(true)
  const h=waterline(middle)
  assert.ok(!nearWall.visible&&stripe.visible&&guide.visible)
  assert.equal(direction.visible,step===2||step===6)
  if(direction.visible)close(direction.rotation.z,step===2?0:Math.PI)
  close(new Box3().setFromObject(stripe).min.y,h)
  assert.ok(floor.visible&&wet.every(m=>m.transparent&&m.opacity>0&&m.opacity<1))
  const bottom=new Box3().setFromObject(hull).min.y
  close(h-bottom,draft)
  const line=new Box3().setFromObject(white),gap=new Box3().setFromObject(yellow)
  close(line.max.y,h)
  close(line.min.y,bottom)
  close(gap.max.y,bottom)
  close(gap.min.y,new Box3().setFromObject(floor).max.y)
  assert.ok(bottom>new Box3().setFromObject(floor).max.y)
  // The same halfway level occurs twice. The direction must distinguish
  // the ascent from the descent, including when playback is paused.
  canal.update((step+1e-7)*canal.interval,'water')
  assert.ok(!guide.visible&&!floor.visible&&wet.every(m=>!m.transparent&&m.opacity===1&&m.depthWrite))
  const phase=[4,0,1,2,7,2,3,0,4][step]
  assert.equal(canal.status(step*canal.interval),phase)
  assert.equal(direction.visible,step===2||step===6)
  assert.equal(passage.visible,direction.visible)
  close(direction.position.y,waterline(middle))
  if(direction.visible)close(direction.rotation.z,step===2?0:Math.PI)
  else close(h,waterline(phase===0||phase===4?lower:upper))
  canal.update(step*canal.interval)
  assert.ok(nearWall.visible&&stripe.visible)
  for(const pool of [upper,middle,lower]){
    const mark=pool.getObjectByName('level')
    assert.ok(mark.visible)
    close(mark.getWorldPosition(new Vector3()).y,waterline(pool))
    close(new Box3().setFromObject(mark).getSize(new Vector3()).y,.044)
  }
  if(step%4===2)close(h,(waterline(upper)+waterline(lower))/2)
  if(step%4===0)close(h,waterline(step===4?upper:lower))
  for(const gate of gates){
    const open=gate.position.x<0?step===4:step%8===0
    close(Math.abs(gate.rotation.y),open?Math.PI:Math.PI-Math.atan2(1.254,.412))
    const leaf=gate.getObjectByName('leaf')
    if(!open){
      // Both corners of the beveled end meet on the center plane.
      const p=leaf.geometry.attributes.position
      for(let j=0;j<p.count;j++)if(p.getX(j)>0){
        close(leaf.localToWorld(new Vector3().fromBufferAttribute(p,j)).z,0)
      }
    }else if(gate.parent===nearWall){
      // Looking through the glass, the folded panel must cover the pool face.
      const eye=new Vector3(gate.position.x-.62,-.84,3)
      const ray=new Raycaster(eye,new Vector3(0,0,-1))
      const hits=ray.intersectObjects([leaf,upper,middle,lower],false)
      assert.ok(hits.length>=2)
      assert.ok(hits[0].object===leaf)
    }
  }
}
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
  // Check the caption against the hinge angle, including between Steps.
  const status=canal.status(t)
  for(const g of gates){
    const high=g.position.x<0,angle=Math.abs(g.rotation.y)
    const open=high?7:4
    // A moving gate must have equal water levels on its two sides.
    if(angle>Math.PI-Math.atan2(1.254,.412)+1e-7)close(h,waterline(high?upper:lower))
    if(Math.abs(angle-Math.PI)<1e-7)assert.equal(status,open)
    else if(angle>Math.PI-Math.atan2(1.254,.412)+1e-7){
      const opening=high?t<6:t>6
      assert.equal(status,open+(opening?1:2))
    }else assert.ok(status<open||status>open+2)
  }
  wave.update(t)
  const marker=wave.targets.marker.children[0].position
  close(marker.y,0)
  close(marker.z,0)
  assert.ok(Math.abs(marker.x)<=.203)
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
