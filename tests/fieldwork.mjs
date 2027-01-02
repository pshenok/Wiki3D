import assert from 'node:assert/strict'
import {create as humanEye,seekSignal,signalPercent} from '../docs/eye/index.js'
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
import {create as lock,waterStages,gateStages,upperStage,gateQuestions,gateChoiceKey,gateStep,advanceGate,gateResultTime,gateResultText,gatePlan,gateElevation,gateClue,gateHint,matchingGate} from '../docs/lockchamber/index.js'
import {create as speaker} from '../docs/speaker/index.js'
import {create as sound} from '../docs/soundwave/index.js'
import {create as pore} from '../docs/stoma/index.js'
import {Box3,Raycaster,Vector3} from '../docs/lib/three.module.min.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,[a,b].join(' vs '))
// The optional marker must reach the hillside, join the displayed stream
// and return to its starting sea position without changing the full overview.
{
  const {create,stopSeconds}=await import('../docs/watercycle/index.js')
  const w=create(),marker=w.root.getObjectByName('guided water parcel')
  assert.ok(marker,'the water cycle has a guided parcel')
  const river=w.targets.runoff.children.find(o=>o.geometry?.type==='TubeGeometry').geometry.parameters.path
  const at=t=>{w.update(t,'parcel');return marker.position.clone()}
  w.update(17,'')
  assert.equal(marker.visible,false)
  const start=at(0),cloud=at(stopSeconds),rain=at(2*stopSeconds)
  const land=at((2+.12+.88*.66)*stopSeconds),stream=at(3*stopSeconds)
  assert.ok(start.x<-.9&&start.y<.4&&cloud.y>3&&rain.y>2.2&&land.y<rain.y-1)
  close(rain.x,land.x);close(rain.z,land.z)
  const ray=new Raycaster(new Vector3(land.x,10,land.z),new Vector3(0,-1,0))
  w.root.updateMatrixWorld(true)
  const hillside=ray.intersectObjects(w.root.children.filter(o=>o.geometry?.type==='BufferGeometry'))[0]
  assert.ok(hillside&&Math.abs(land.y-hillside.point.y-.17)<.03)
  close(stream.x,land.x);assert.ok(stream.z>land.z+.2)
  const halfway=at(2.4*stopSeconds)
  assert.ok(land.y<halfway.y&&halfway.y<rain.y)
  // A route through the centre of an opaque cloud loses its only marker.
  const {pitch,yaw}=w.view('parcel',1.4),towardViewer=new Vector3().setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
  for(let i=0;i<=32;i++){
    const position=at((1+i/32)*stopSeconds)
    w.root.updateMatrixWorld(true);ray.set(position,towardViewer)
    assert.equal(ray.intersectObject(w.targets.condensation,true).length,0,'cloud hides the marker')
  }
  // At least half the final stop tracks the actual curve, not a straight
  // chord that cuts across its meander. The samples must move downstream.
  let hits=0,previousU=0
  for(let i=0;i<=80;i++){
    const point=at((3+i/80)*stopSeconds)
    const u=(river.getPoint(0).x-point.x)/(river.getPoint(0).x-river.getPoint(1).x)
    if(u<0||u>1)continue
    const riverPoint=river.getPoint(u)
    if(Math.abs(riverPoint.z-point.z)<.002&&point.y>riverPoint.y&&point.y-riverPoint.y<.3){
      assert.ok(u>=previousU-1e-8);previousU=u;hits++
    }
  }
  assert.ok(hits>40&&previousU>.94)
  close(start.distanceTo(at(4*stopSeconds)),0)
  assert.ok(start.distanceTo(at(4*stopSeconds-.001))<.012)
  for(const id of ['', 'condensation', 'precipitation','runoff','evaporation']){
    w.update(9,id);assert.equal(marker.visible,false)
  }
}
for(const s of [-1,1]){
  const [x,y,z]=triangle(s)
  close(Math.hypot(x,y,z),3)
  close(Math.hypot(x-3,y,z),3)
}
// Follow the actual light markers through the aperture and both faces
// of the lens. No ray may finish beyond the inner retinal surface.
{
  const model=humanEye()
  const retina=model.targets.retina
  const disc=retina.getObjectByName('optic disc')
  const vessels=retina.children.filter(m=>m.name==='retinal vessel')
  assert.ok(disc&&vessels.length)
  // Keep the entire branching network inside the lining and away from
  // the light path in the exposed plane, including after tapering.
  const vertex=new Vector3()
  for(const mesh of [disc,...vessels]){
    const {position}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++){
      vertex.fromBufferAttribute(position,i)
      assert.ok(vertex.length()>2.08&&vertex.length()<2.16&&vertex.z<0)
    }
  }
  for(const mesh of vessels){
    const {position}=mesh.geometry.attributes
    const stride=mesh.geometry.parameters.radialSegments+1
    const width=i=>vertex.fromBufferAttribute(position,i).distanceTo(
      new Vector3().fromBufferAttribute(position,i+Math.floor(stride/2)))
    assert.ok(width(position.count-stride)<width(0))
  }
  const beam=model.root.getObjectByName('light path')
  const markers=beam.children.filter(m=>m.name==='light marker')
  assert.equal(markers.length,3)
  for(let frame=0;frame<500;frame++){
    const t=frame*model.interval/100
    model.update(t)
    const phase=model.status(t)
    assert.equal(phase,Math.floor(frame/100))
    for(const {position:{x,y,z}} of markers){
      close(z,0)
      assert.ok(x<=2.16+1e-7)
      if(frame%100<45){
        if(phase===0)close(x,-3.48)
        if(phase===1)close(x,-2.86+.84*(y/1.465)**2)
        if(phase===2){close(x,-2.06);assert.ok(Math.abs(y)<.4)}
        if(phase===3)close(x,-1.07)
        if(phase===4){close(x,2.16);close(y,0)}
      }
    }
  }
  // Only the pupil changes size. The outer rim stays anchored and
  // switching back to the light path restores the original geometry.
  const iris=model.targets.iris
  const edge=name=>iris.getObjectByName(name).geometry.attributes.position
  const outer=edge('iris edge').array.slice()
  const inner=edge('pupil edge'),original=inner.array.slice()
  const radius=()=>Math.hypot(inner.getY(0),inner.getZ(0))
  const resting=radius()
  model.update(0,'iris')
  const narrow=radius()
  assert.ok(narrow<resting)
  assert.equal(beam.visible,false)
  const dim=model.nextStep(0,'iris')
  const bright=model.nextStep(dim,'iris')
  let previous=narrow
  for(let i=1;i<=200;i++){
    const t=bright*i/200
    model.update(t,'iris')
    const r=radius()
    assert.ok(t<=dim?r>=previous:r<=previous)
    if(t===dim)assert.ok(r>resting)
    previous=r
    assert.deepEqual(edge('iris edge').array,outer)
  }
  close(radius(),narrow)
  model.update(dim,'iris')
  model.update(dim)
  assert.deepEqual(inner.array,original)
  assert.equal(model.nextStep(dim,''),undefined)
  // Both ends of each zonule remain embedded as the lens thickens.
  const lens=model.targets.lens
  const crystal=lens.getObjectByName('crystalline lens')
  const muscle=lens.getObjectByName('ciliary body')
  const fibers=lens.children.filter(o=>o.name==='zonule')
  const near=model.nextStep(0,'lens')
  const far=model.nextStep(near,'lens')
  const originalScale=crystal.scale.clone()
  const lengths=fibers.map(f=>f.scale.y)
  assert.ok(fibers.length>0)
  for(let i=0;i<=100;i++){
    const t=far*i/100
    model.update(t,'lens')
    const {x,y,z}=crystal.scale
    close(x*y*z,originalScale.x*originalScale.y*originalScale.z)
    if(i===50){
      assert.ok(x>originalScale.x&&y<originalScale.y&&muscle.scale.y<1)
      assert.ok(fibers.every((f,j)=>f.scale.y<lengths[j]))
    }
    for(const f of fibers){
      const start=f.position.clone().divide(muscle.scale)
      assert.ok(Math.hypot(start.x+1.65,Math.hypot(start.y,start.z)-1.39)<.184)
      const end=new Vector3(0,f.scale.y,0).applyQuaternion(f.quaternion).add(f.position)
      const r=end.sub(crystal.position).divide(crystal.scale).length()
      assert.ok(r>.98&&r<=1)
    }
  }
  assert.deepEqual(crystal.scale,originalScale)
  model.update(near,'lens')
  assert.ok(fibers.some(f=>!f.visible))
  // Both exposed cuts must meet each bundle all the way around its rim.
  const bundles=model.targets.nerve.children.filter(m=>m.geometry?.type==='TubeGeometry')
  assert.ok(bundles.length>1)
  for(const bundle of bundles){
    const {radialSegments:n,tubularSegments:length}=bundle.geometry.parameters
    assert.equal(bundle.children.length,2)
    bundle.children.forEach(({geometry},end)=>{
      const {color,position}=geometry.attributes
      assert.equal(color.count,position.count)
      assert.ok(color.array.every(v=>v>0&&v<=1))
      const reds=Array.from({length:color.count},(_,i)=>color.getX(i))
      assert.ok(Math.max(...reds)-Math.min(...reds)>.2)
      const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
      const rim=Array.from({length:n},(_,i)=>new Vector3().fromBufferAttribute(bundle.geometry.attributes.position,end*length*(n+1)+i))
      for(const edge of rim)assert.ok(points.some(point=>point.equals(edge)))
      // Every peripheral cut must clear the core, even on the inside of the bend.
      if(bundle!==bundles[0]){
        const core=bundles[0].geometry.parameters.path
        const center=core.getPoint(end),outward=core.getTangent(end).multiplyScalar(end?1:-1)
        for(const point of rim)assert.ok(point.clone().sub(center).dot(outward)>.001)
      }
      const triangleArea=(a,b,c)=>b.clone().sub(a).cross(c.clone().sub(a)).length()/2
      const expected=rim.slice(2).reduce((area,p,i)=>area+triangleArea(rim[0],rim[i+1],p),0)
      const index=geometry.index.array
      let area=0
      for(let i=0;i<index.length;i+=3)area+=triangleArea(points[index[i]],points[index[i+1]],points[index[i+2]])
      assert.ok(Math.abs(area-expected)<1e-6)
      assert.ok(index.length/3<400)
    })
  }
  const signal=model.targets.nerve.getObjectByName('optic signal')
  assert.ok(model.stepInArticle('nerve')&&!model.stepInArticle('retina'))
  for(const id of ['','nerve']){
    let lastX=0
    for(let frame=0;frame<300;frame++){
      const t=((id?0:4)+frame/100)*model.interval
      model.update(t,id)
      // Keep the close-up legible and leave room to rotate the bundle.
      if(id && frame%25===0){
        const {center,span}=model.view(id)
        const target=new Vector3(...center)
        model.root.updateMatrixWorld(true)
        let radius=0
        model.targets.nerve.traverseVisible(mesh=>{
          if(!mesh.isMesh)return
          const {position}=mesh.geometry.attributes
          for(let i=0;i<position.count;i++){
            vertex.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)
            radius=Math.max(radius,vertex.distanceTo(target))
          }
        })
        assert.ok(radius>span*.44&&radius<span*.47)
      }
      assert.equal(signal.visible,!!id||frame>=45)
      assert.equal(beam.visible,!id&&frame<100)
      if(!signal.visible)continue
      const {x,y,z}=signal.position
      const u=(x-2.08)/1.7
      assert.ok(x>=lastX&&u>0&&u<1)
      lastX=x
      close(y,-.47-.62*u+.106*Math.sin(Math.PI*u))
      close(z,-.39-.21*u)
      const axis=new Vector3(1,0,0).applyQuaternion(signal.quaternion)
      const tangent=new Vector3(1.7,-.62+.106*Math.PI*Math.cos(Math.PI*u),-.21)
      close(axis.dot(tangent.normalize()),1)
    }
    close(lastX,2.08+1.7*.93)
  }
  // The label sits below the nerve on narrow phones. Keep its reserved
  // margin clear of the moving ring in the opening camera projection.
  const {anchor,labelClearance}=model.targets.nerve.userData
  const {yaw,pitch}=model.view('')
  const up=new Vector3(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch))
  const pin=new Vector3(...anchor).dot(up)
  const ringVertex=new Vector3()
  for(const step of [4.46,5,5.5,5.75,6]){
    model.update(step*model.interval)
    model.root.updateMatrixWorld(true)
    for(const band of signal.children){
      const positions=band.geometry.attributes.position
      for(let i=0;i<positions.count;i++){
        ringVertex.fromBufferAttribute(positions,i).applyMatrix4(band.matrixWorld)
        assert.ok(Math.abs(ringVertex.dot(up)-pin)<labelClearance)
      }
    }
  }
  for(let percent=0;percent<=100;percent++){
    const t=seekSignal(percent)
    assert.equal(signalPercent(t),percent)
    assert.equal(signalPercent(t+3*model.interval),percent)
    if(percent)assert.ok(t>seekSignal(percent-1))
    if(percent%50===0)close(t,percent/50*model.interval)
    model.update(t,'nerve')
    const point=signal.position.clone()
    model.update(model.timeForView(t,'nerve',''))
    close(signal.position.distanceTo(point),0)
  }
  // The ring settles before a reading stop and accelerates out of it.
  // Do not announce the next caption while it is still approaching.
  for(const stage of [0,1]){
    const x=u=>{
      model.update((stage+.45+.55*u)*model.interval,'nerve')
      return signal.position.x
    }
    const middle=x(.51)-x(.50)
    assert.ok(middle>0)
    assert.ok(x(.01)-x(0)<middle*.05)
    assert.ok(x(1)-x(.99)<middle*.05)
    assert.equal(signalPercent((stage+.999)*model.interval),stage*50+49)
    assert.equal(signalPercent((stage+1)*model.interval),stage*50+50)
  }
  // A paused signal must stay on the same nerve fibers when zooming in.
  for(const cycle of [0,1,5])for(const step of [4,4.75,5,5.8,6,6.99]){
    const t=(7*cycle+step)*model.interval
    model.update(t)
    const position=signal.position.clone()
    const local=model.timeForView(t,'','nerve')
    close(local,(step-4)*model.interval)
    model.update(local,'nerve')
    if(step>4)close(signal.position.distanceTo(position),0)
    close(model.timeForView(local+cycle*3*model.interval,'nerve',''),step*model.interval)
  }
  close(model.timeForView(2*model.interval,'','nerve'),0)
  // Pausing at the cornea must not open a flat lens marked Up close.
  const lensStart=model.timeForView(model.interval,'','lens')
  close(lensStart,0)
  close(model.nextStep(lensStart,'lens'),near)
  // A comparison can be paused halfway through its response. Keep the
  // two settings independent of each other and of the optic nerve clock.
  const savedSignal=5.75*model.interval
  const rounding=1.5*model.interval
  close(model.timeForView(rounding,'lens',''),model.interval)
  const irisStart=model.timeForView(savedSignal,'','iris')
  close(irisStart,0)
  model.update(irisStart,'iris')
  close(radius(),narrow)
  close(model.timeForView(dim,'iris','lens'),rounding)
  close(model.timeForView(rounding,'lens','nerve'),1.75*model.interval)
  close(model.timeForView(1.75*model.interval,'nerve','iris'),dim)
  close(model.timeForView(0,'iris',''),savedSignal)
  close(model.timeForView(3*model.interval,'','iris'),0)
  close(model.timeForView(0,'iris',''),3*model.interval)
  model.update(5*model.interval,'retina')
  assert.ok(!signal.visible&&!beam.visible)
  model.update(7*model.interval)
  assert.ok(!signal.visible)
  assert.deepEqual(crystal.scale,originalScale)
  assert.ok(fibers.every(f=>f.visible))
  assert.equal(beam.visible,true)
  assert.equal(model.status(5*model.interval),5)
  assert.equal(model.status(6*model.interval),6)
  assert.equal(model.status(7*model.interval),0)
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
// Compare the same horizontal waterline at each step, even on the next cycle.
for(const aspect of [.7,2]){
  const initial=canal.view('',aspect)
  assert.equal(initial.yaw,0)
  for(let step=1;step<=16;step++){
    canal.update(step*canal.interval)
    assert.deepEqual(canal.view('',aspect),initial)
  }
}
canal.update(0)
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
// Direct comparisons preserve both open-gate poses and reverse flow
// at exactly the same water and vessel heights.
const poses=waterStages.map(([,t])=>{
  canal.update(t,'water')
  return [canal.status(t),middle.position.y,canal.targets.vessel.userData.anchor[1]]
})
assert.deepEqual(poses.map(p=>p[0]),[4,1,7,3])
for(const i of [1,2]){
  close(poses[1][i],poses[3][i])
  assert.ok(poses[0][i]<poses[1][i]&&poses[1][i]<poses[2][i])
}
// Both stage panels have four stops. The quiz has only three answers.
for(const stages of [waterStages,gateStages]){
  const n=stages.length
  assert.equal(gateChoiceKey(0,'ArrowLeft',n),3)
  assert.equal(gateChoiceKey(3,'ArrowRight',n),0)
  assert.equal(gateChoiceKey(1,'End',n),3)
  assert.equal(gateChoiceKey(2,'Home',n),0)
  assert.equal(gateChoiceKey(2,'Tab',n),undefined)
}
for(const i of [0,1,2]){
  assert.equal(gateChoiceKey(i,'Home'),0)
  assert.equal(gateChoiceKey(i,'End'),2)
  assert.equal(gateChoiceKey(i,'ArrowLeft'),[2,0,1][i])
  assert.equal(gateChoiceKey(i,'ArrowRight'),[1,2,0][i])
  for(const key of ['Tab','Enter',' ','ArrowUp','ArrowDown'])assert.equal(gateChoiceKey(i,key),undefined)
}
// The challenge must hide the answer in the gate pose, even at equal levels.
const closedPose=gateQuestions.map(t=>{
  canal.update(t,'water')
  assert.ok(canal.status(t)<4)
  const height=middle.position.y
  const match=height===poses[0][1]?'Lower':height===poses[2][1]?'Upper':'Neither'
  assert.equal(matchingGate(t),match)
  return gates.map(g=>g.rotation.y)
})
assert.deepEqual(gateQuestions.map(matchingGate),['Neither','Upper','Neither','Lower'])
for(const pose of closedPose)assert.deepEqual(pose,closedPose[0])
// Scrubbing the result can change the water level or swing the gate,
// never both. The boat follows the water throughout.
assert.deepEqual(gateQuestions.map(t=>gateClue(t).match(/rising|highest|falling|lowest/)[0]),
  ['rising','highest','falling','lowest'])
for(const time of gateQuestions){
  for(const choice of ['Upper','Lower','Neither']){
    const correct=matchingGate(time)
    if(choice===correct)continue
    const hint=gateHint(time,choice)
    const {gap,match,y}=gateElevation(time,choice)
    assert.equal(match,correct)
    if(choice==='Neither')assert.equal(gap,null)
    else{
      assert.deepEqual(gap,choice==='Upper'?{x:9,canal:8}:{x:55,canal:32})
      close(Math.abs(gap.canal-y),correct==='Neither'?12:24)
    }
    if(correct==='Neither'){
      assert.match(hint,choice==='Upper'?/below the upper/:/above the lower/)
      assert.match(hint,time<6?/Rising/:/Falling/)
    }else{
      if(choice==='Neither'){
        assert.match(hint,correct==='Upper'?/top/:/bottom/)
        assert.match(hint,/One end matches/)
      }else assert.match(hint,choice==='Upper'?/below the upper/:/above the lower/)
    }
  }
}
// Resume at the scrubbed position, stop exactly at the outcome and replay.
assert.deepEqual([0,25,50,75,100].map(gateStep),[25,50,75,100,0])
assert.deepEqual([.5,24.99,37,63,99.99].map(gateStep),[25,25,50,75,100])
assert.equal(advanceGate(37,.08),39)
assert.equal(advanceGate(99,.125),100)
assert.equal(advanceGate(100,0),0)
for(const [round,t] of gateQuestions.entries()){
  assert.equal(gateClue(gateResultTime(round,100)),gateClue(round<2?6:0))
  const lift=matchingGate(t)==='Neither'
  let previous
  for(let percent=0;percent<=100;percent++){
    const time=gateResultTime(round,percent)
    if(!percent)assert.equal(time,t)
    canal.update(time,'water')
    const y=middle.position.y
    const boat=canal.targets.vessel.userData.anchor[1]
    close(boat-poses[0][2],2*(y-poses[0][1]))
    const text=gateResultText(time)
    const reading=Number(text.match(/([0-9]+)%/)?.[1])
    if(lift){
      const travel=(y-poses[0][1])/(poses[2][1]-poses[0][1])
      if(percent===100)assert.match(text,/levels match/)
      else{
        assert.ok(Math.abs(reading-100*(round===0?travel:1-travel))<1)
        assert.ok(text.includes(round===0?'way up':'way down'))
        assert.ok(reading<100)
      }
      const level=gateElevation(time)
      close(level.y,32-24*travel)
      assert.equal(level.direction,percent===100?null:round===0?'up':'down')
      if(level.direction==='up')assert.ok(level.y+13<40)
      if(level.direction==='down')assert.ok(level.y-18>=2-1e-9)
      if(percent===100)assert.equal(level.gap,null)
      else{
        assert.equal(level.gap.x,round===0?9:55)
        close(Math.abs(level.gap.canal-level.y),24*(round===0?1-travel:travel))
      }
      assert.equal(level.match,percent<100?'Neither':round===0?'Upper':'Lower')
      assert.deepEqual(gates.map(g=>g.rotation.y),closedPose[round])
      if(percent)assert.ok(round===0?y>previous:y<previous)
      previous=y
    }else{
      close(y,round===1?poses[2][1]:poses[0][1])
      assert.equal(matchingGate(time),matchingGate(t))
      for(const [i,gate] of gates.entries()){
        const moving=(gate.position.x<0)===(round===1)
        if(moving){
          // The top view uses 15 pixels for half the channel width.
          // Compare its endpoints with the actual rotating gate leaves.
          const {x,dy,opening}=gatePlan(time)
          close(opening,Math.max(0,(36-dy-1.5)-(6+dy+1.5)))
          if(percent===0)assert.equal(opening,0)
          if(percent===100)close(opening,27)
          if(percent)assert.ok(opening>=gatePlan(gateResultTime(round,percent-1)).opening)
          const scale=15/Math.abs(gate.position.z)
          const length=gate.getObjectByName('leaf').geometry.parameters.width*scale
          close(x-36,length*Math.cos(gate.rotation.y))
          close(dy,length*Math.abs(Math.sin(gate.rotation.y)))
          if(percent===0)close(dy,15)
          if(percent===100)close(dy,0)
          const shut=Math.abs(closedPose[round][i])
          const swing=(Math.abs(gate.rotation.y)-shut)/(Math.PI-shut)
          if(percent===0)assert.match(text,/levels match/)
          else if(percent===100)assert.match(text,/boat can pass/)
          else{
            assert.ok(reading>0&&reading<100&&Math.abs(reading-100*swing)<1)
            // Halfway through the swing the tips still block the boat.
            const fits=opening>1.113*scale
            if(percent===50)assert.equal(fits,false)
            if(percent===75)assert.equal(fits,true)
            assert.match(text,fits?/The gap is wider than the boat/:/The gap is too narrow/)
            assert.doesNotMatch(text,/boat can pass/)
          }
        }
        if(!moving)close(gate.rotation.y,closedPose[round][i])
        else if(percent===100)close(Math.abs(gate.rotation.y),Math.PI)
        else if(percent)assert.ok(Math.abs(gate.rotation.y)>Math.abs(closedPose[round][i]))
      }
    }
  }
  assert.equal(canal.status(gateResultTime(round,100)),[2,7,0,4][round])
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
// The gate comparison shows the same water level and the same opening
// angle in both swing directions, with the arrows reversed.
const angles=gateStages.map(([,time],i)=>{
  canal.update(time,'gates')
  assert.equal(upperStage(time),i)
  assert.equal(canal.status(time),[2,8,7,9][i])
  return gates.map(g=>g.rotation.y)
})
assert.notDeepEqual(angles[0],angles[1])
assert.notDeepEqual(angles[1],angles[2])
angles[1].forEach((a,i)=>close(a,angles[3][i]))
for(let i=0;i<=2400;i++){
  const time=i/100
  assert.equal(upperStage(time),({7:2,8:1,9:3})[canal.status(time)]??0)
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
// Both dashed tracks follow the outer edges of the hull. At the halfway
// stops they still hit the leaves, even though a gap is already visible.
{
  const guide=canal.targets.gates.getObjectByName('boatWidth')
  const upper=gates.filter(g=>g.position.x<0)
  assert.equal(upper.length,2)
  const edge=new Box3().setFromObject(hull.children[0]).max.z
  const p=guide.children[0].geometry.attributes.position
  for(const [i,[,time]] of gateStages.entries()){
    canal.update(time,'gates')
    canal.root.updateMatrixWorld(true)
    assert.ok(guide.visible)
    for(const sign of [-1,1]){
      const side=new Box3()
      for(let j=0;j<p.count;j++)if(sign*p.getZ(j)>0){
        side.expandByPoint(guide.children[0].localToWorld(new Vector3().fromBufferAttribute(p,j)))
      }
      const center=side.getCenter(new Vector3())
      close(center.z,sign*edge)
      assert.ok(side.min.y>waterline(middle)&&side.max.y<waterline(middle)+.05)
      const path=new Raycaster(new Vector3(side.max.x,center.y,center.z),new Vector3(-1,0,0),0,side.max.x-side.min.x)
      assert.equal(path.intersectObjects(upper).length===0,i===2)
    }
  }
  // Pause anywhere in either swing. The caption must change exactly
  // when the hull paths clear the actual beveled gate meshes.
  for(let i=0;i<=200;i++){
    canal.update(5+i/100,'gates')
    const clear=canal.clearsHull()
    canal.root.updateMatrixWorld(true)
    for(const sign of [-1,1]){
      const path=new Raycaster(new Vector3(0,waterline(middle)+.03,sign*edge),new Vector3(-1,0,0),0,4)
      assert.equal(clear,path.intersectObjects(upper).length===0,'Gate clearance at '+i)
    }
  }
  for(const [time,id] of [[6,'water'],[6,'vessel'],[6,''],[3,'gates'],[9,'gates']]){
    canal.update(time,id)
    assert.equal(guide.visible,false)
  }
}
// At phone height keep the passage arrows and cabin in frame, including
// just before the flow stops and the passage disappears.
{
  const {center,pitch,span}=canal.view('water',320/98)
  const point=new Vector3()
  let extent=0
  for(const t of [0,1.63,3,4.37,6,7.63,9,10.37]){
    canal.update(t,'water')
    canal.root.updateMatrixWorld(true)
    canal.root.traverseVisible(mesh=>{
      if(!mesh.isMesh)return
      const vertices=mesh.geometry.attributes.position
      for(let i=0;i<vertices.count;i++){
        point.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld)
        const y=(point.y-center[1])*Math.cos(pitch)-(point.z-center[2])*Math.sin(pitch)
        extent=Math.max(extent,Math.abs(y))
      }
    })
  }
  assert.ok(extent/span>.44&&extent/span<.47)
}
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
// the leaves start moving. The overview and water lesson share the
// same cues. Switching to the boat or gate detail hides both bars.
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
  canal.update(t,i%2?'vessel':'gates')
  assert.ok(gaps.every(mark=>!mark.visible))
  canal.update(t)
  for(const mark of gaps){
    const other=waterline(mark.position.x<0?upper:lower)
    assert.equal(mark.visible,Math.abs(other-h)>1e-6)
    close(mark.scale.y,Math.abs(other-h))
    close(mark.position.y,(other+h)/2)
  }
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
  const fraction=(h-waterline(lower))/(waterline(upper)-waterline(lower))
  const lengths=canal.vesselMeasurements(fraction)
  close(lengths.draft,line.max.y-line.min.y)
  close(lengths.gap,gap.max.y-gap.min.y)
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
  const {create,pitchStops}=await import('../docs/ear/index.js')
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
  const chamber=ear.targets.balance.getObjectByName('vestibule')
  const normals=loops.map(loop=>{
    // Both open ends of the tube must disappear into the chamber.
    const {position}=loop.geometry.attributes
    const ring=loop.geometry.parameters.radialSegments+1
    for(const start of [0,position.count-ring])for(let i=0;i<ring;i++){
      const p=new Vector3().fromBufferAttribute(position,start+i)
      assert.ok(p.sub(chamber.position).divide(chamber.scale).length()<1)
    }
    const path=loop.geometry.parameters.path.getPoints(96)
    const area=path.reduce((sum,p,i)=>sum.add(p.clone().cross(path[(i+1)%path.length])),new Vector3())
    assert.ok(Math.abs(area.dot(eye))/2>.5)
    return area.normalize()
  })
  for(let i=0;i<3;i++)assert.ok(Math.abs(normals[i].dot(normals[(i+1)%3]))<.05)
  // At each pause only one loop is edge-on. A full tour restores the
  // starting camera, and other ear articles retain the fine time step.
  let stop=0
  for(const edge of [0,2,1]){
    stop=ear.nextStep(stop,'balance')
    ear.update(stop,'balance')
    const view=ear.view('balance')
    const direction=new Vector3().setFromSphericalCoords(1,Math.PI/2-view.pitch,view.yaw)
    normals.forEach((normal,i)=>{
      const projection=Math.abs(normal.dot(direction))
      assert.ok(i===edge?projection<.01:projection>.4)
    })
    ear.update(stop+.5,'balance')
    assert.deepEqual(ear.view('balance'),view)
  }
  stop=ear.nextStep(stop,'balance')
  ear.update(stop,'balance')
  close(ear.view('balance').yaw,yaw)
  close(ear.view('balance').pitch,pitch)
  assert.equal(ear.nextStep(stop,'cochlea'),undefined)
  ear.update(8*ear.interval,'balance')
  close(ear.root.rotation.y,0)
  ear.update(0,'')
  assert.deepEqual(colors(),overview)
  const membrane=ear.root.getObjectByName('membrane')
  const bones=ear.root.getObjectByName('boneChain')
  const parts=['malleus','incus','stapes'].map(name=>bones.getObjectByName(name))
  const original=parts.map(o=>o.material)
  // Cast from both sides of a contact point. The actual bone surface
  // must enclose it, even when the two parts are viewed edge-on.
  function touches(mesh,point){
    for(const sign of [-1,1]){
      const dir=new Vector3(0,0,sign)
      const ray=new Raycaster(point.clone().sub(dir),dir,0,1)
      assert.ok(ray.intersectObject(mesh).length>0,mesh.name)
    }
  }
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
      if(id==='ossicles'){
        touches(parts[0],center)
        const joint=bones.localToWorld(new Vector3(-.097,.59,.032))
        const stirrup=bones.localToWorld(new Vector3(.61,-.13,.105))
        touches(parts[0],joint)
        touches(parts[1],joint)
        touches(parts[1],stirrup)
        touches(parts[2],stirrup)
      }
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
  const trail=ear.targets.cochlea.getObjectByName('coilTrail')
  assert.ok(!guide.visible&&!trail.visible)
  const spiral=[]
  for(let i=0;i<34;i++){
    ear.update(i*ear.interval,'cochlea')
    assert.ok(ear.targets.cochlea.visible&&!ear.targets.nerve.visible&&guide.visible)
    close(ear.root.rotation.y,0)
    assert.ok(trail.visible)
    const {index,drawRange}=trail.geometry
    assert.equal(drawRange.count,index.count*(i%17)/16)
    if(i<17)spiral.push(guide.position.clone())
    else close(spiral[i-17].distanceTo(guide.position),0)
  }
  const radius=p=>Math.hypot(p.x-2.62,(p.y+.97)/.98)
  assert.ok(radius(spiral[0])>1.2&&radius(spiral[16])<.024)
  for(let i=1;i<=16;i++)assert.ok(radius(spiral[i])<radius(spiral[i-1]))
  const [[,high],[,low]]=pitchStops
  assert.ok(radius(spiral[high])>1&&radius(spiral[low])<.4)
  for(const i of [low,high,low]){
    ear.update(i*ear.interval,'cochlea')
    close(guide.position.distanceTo(spiral[i]),0)
    assert.equal(trail.geometry.drawRange.count,trail.geometry.index.count*i/16)
  }
  ear.update(0,'')
  assert.ok(!guide.visible&&!trail.visible)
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

// The software renderer must honor the same triangle ranges as WebGL,
// including an empty trail and a range starting partway into a mesh.
{
  const {software}=await import('../docs/software-scene.js')
  const T=await import('../docs/lib/three.module.min.js')
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=2
  camera.updateMatrixWorld()
  const plane=new T.PlaneGeometry(1,1)
  for(const geometry of [plane,plane.toNonIndexed()]){
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
    let pixels
    const context={
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:frame=>{pixels=frame.data}
    }
    const renderer=software({getContext:()=>context},mesh,camera)
    renderer.setSize(32,32)
    function coverage(start,count){
      geometry.setDrawRange(start,count)
      renderer.render()
      return pixels.filter((c,i)=>i%4===3&&c>0).length
    }
    const all=coverage(0,Infinity)
    assert.ok(all>0)
    assert.equal(coverage(0,0),0)
    assert.equal(coverage(6,3),0)
    for(const half of [coverage(0,3),coverage(3,Infinity)])assert.ok(half>0&&half<all)
  }
}
