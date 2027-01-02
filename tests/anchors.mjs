import {locatePart} from '../docs/locator.js'
import * as T from '../docs/lib/three.module.min.js'
import {grip} from '../docs/octopus/grip.js'
import {topics} from '../docs/topics.js'
import assert from 'node:assert/strict'
// Recreate the initial camera for each aspect ratio. Verify the point of
// interest stays in the frame in the overview and in the detail views.
// The two tentacles extend from the head while the gripping ends stay rigid.
{
  const squid=(await import('../docs/squid/index.js')).create()
  const {arms,clubs}=squid.targets
  assert.equal(arms.children.filter(m=>m.name==='arm').length,8)
  const tips=clubs.children.filter(m=>m.name==='club')
  const stalks=clubs.children.filter(m=>m.name==='stalk')
  assert.equal(tips.length,2)
  assert.equal(stalks.length,2)
  const reach=[]
  for(const aspect of [.434,1.8])for(let i=0;i<=120;i++){
    const time=i*squid.interval/30
    squid.update(time,'',aspect)
    assert.equal(squid.status(time),Math.floor((i+15)/30)%4)
    const scale=stalks[0].scale.x
    assert.equal(scale,stalks[1].scale.x)
    if(i<=15||i>=105)assert.equal(scale,.875)
    else if(i>=45&&i<=75)assert.equal(scale,1.125)
    else assert.ok(i<45?tips[0].position.x<reach.at(-1):tips[0].position.x>reach.at(-1))
    squid.root.updateMatrixWorld(true)
    reach.push(tips[0].position.x)
    tips.forEach((tip,j)=>{
      assert.equal(tip.scale.x,1)
      const stalk=stalks[j].children[0]
      const end=stalk.geometry.parameters.path.getPointAt(1).applyMatrix4(stalk.matrixWorld)
      assert.ok(end.distanceTo(tip.getWorldPosition(new T.Vector3()))<1e-6)
    })
    const marker=new T.Vector3(...clubs.userData.anchor)
    assert.ok(marker.distanceTo(tips[1].position)<.6)
  }
  assert.ok(Math.max(...reach)-Math.min(...reach)>.6)
  squid.update(0,'arms')
  assert.ok(arms.visible&&!clubs.visible)
  squid.update(0,'clubs')
  assert.ok(!arms.visible&&clubs.visible)
}

let n=0
for(const key of Object.keys(topics).filter(k=>k!=='human')){
 const s=(await import('../docs/'+key+'/index.js')).create(), v=new T.Vector3()
 const cam=new T.OrthographicCamera(-1,1,1,-1,.01,300),c=new T.Vector3()

 for(const focus of ['',...Object.keys(s.targets)])for(let ratio of [.434,.75,1.2,2.52])for(let t of [0,.5,1.23,3.42,6.195,9.42,13.04]){
  s.update(t,focus,ratio)
  s.root.updateMatrixWorld(true)
  const {center,span,pitch,yaw}=s.view(focus,ratio),k=span/Math.min(ratio,1)*.5
  c.fromArray(center)
  cam.left=-ratio*k;cam.right=ratio*k;cam.top=k;cam.bottom=-k
  cam.position.setFromSphericalCoords(100,Math.PI/2-pitch,yaw).add(c)
  cam.lookAt(c)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  for(let [part,node] of Object.entries(s.targets)){
   if(focus&&part!==focus)continue
   if(!focus){
     locatePart(v,key,node,cam)
     assert.ok(Math.abs(v.x)<=1&&Math.abs(v.y)<=1,[key,part,'locator',t,ratio].join(' '))
     if(key==='molecules')assert.ok(v.equals(new T.Vector3().setFromMatrixPosition(node.matrixWorld).project(cam)))
   }
   n++
   v.fromArray(node.userData.anchor||[0,0,0]).applyMatrix4(node.matrixWorld).project(cam)
   const m=Math.max(Math.abs(v.x),Math.abs(v.y))
   assert.ok(Number.isFinite(m)&&m<=1, [key,focus||'overview',part,t,ratio,v.x,v.y].join(' '))
  }
 }
}
console.log(n+' camera and label samples across four aspect ratios OK')

// Each arm and its two rows of cups must move together. The overview
// labels should track those structures through the entire motion.
{
  // Contact precedes suction. Pressure equalizes before the rim lifts.
  for(let i=0;i<400;i++){
    const {index,lift,pressure}=grip(i/100)
    assert.ok(index>=0&&index<4&&lift>=0&&lift<=1&&pressure>=0&&pressure<=1)
    if(lift>0)assert.equal(pressure,0)
  }
  assert.deepEqual([0,1,2,3,4].map(grip),[
    {index:0,lift:1,pressure:0},{index:1,lift:0,pressure:0},
    {index:2,lift:0,pressure:1},{index:3,lift:1,pressure:0},{index:0,lift:1,pressure:0}
  ])
  const {create,pumpFrame,armIndex,armKey,pupilFrame,responseTime,responsePercent,aperture}=await import('../docs/octopus/index.js')
  for(let i=0;i<8;i++){
    assert.equal(armKey(i,'ArrowRight'),i===7?0:i+1)
    assert.equal(armKey(i,'ArrowLeft'),i===0?7:i-1)
    for(const key of ['ArrowUp','ArrowDown'])assert.equal(armKey(i,key),i<4?i+4:i-4)
    assert.equal(armKey(i,'Home'),0)
    assert.equal(armKey(i,'End'),7)
    for(const key of ['Tab','Enter','Escape',' '])assert.equal(armKey(i,key),undefined)
  }
  const octopus=create()
  // Preserve both paused stages and fractional progress across articles.
  const switchArticle=octopus.timeForArticle
  assert.equal(switchArticle(3,'','eyes'),0)
  assert.equal(switchArticle(0,'eyes',''),3)
  assert.equal(switchArticle(4.9,'suckers','eyes'),0)
  assert.equal(switchArticle(2.7,'eyes','suckers'),4.9)
  assert.equal(switchArticle(5.1,'suckers','mantle'),5.1)
  assert.equal(switchArticle(5.1,'mantle','eyes'),2.7)
  assert.equal(switchArticle(3,'eyes','arms'),5.1)
  for(const dim of [true,false]){
    for(let percent=0;percent<=100;percent++){
      const t=responseTime(dim,percent)
      assert.equal(responsePercent(t),percent)
      assert.equal(pupilFrame(t).dim,dim)
      assert.equal(responsePercent(t+2*octopus.interval),percent)
      if(percent<100)assert.equal(octopus.nextStep(t,'eyes'),responseTime(dim,100))
    }
    assert.equal(pupilFrame(responseTime(dim,0)).openness,Number(!dim))
    assert.equal(pupilFrame(responseTime(dim,100)).openness,Number(dim))
  }
  // During a light change, Step should reach the shape described by
  // the current caption before switching the light back.
  for(let tick=0;tick<2400;tick++){
    const t=tick/100,frame=pupilFrame(t)
    const moving=frame.openness!==Number(frame.dim)
    const next=octopus.nextStep(t,'eyes')
    assert.equal(next,octopus.nextStep(t,'','eyes'))
    assert.ok(next>t&&next<=t+octopus.interval)
    const dim=moving?frame.dim:!frame.dim
    assert.deepEqual(pupilFrame(next),{dim,openness:Number(dim)})
    assert.equal(octopus.nextStep(next,'eyes'),next+octopus.interval)
  }
  // Step must change the displayed stage even during the transition
  // before a key pose, including on the last stage of either cycle.
  for(const id of ['','siphon','mantle','suckers','arms']){
    const stage=id==='arms'?armIndex:id==='suckers'?t=>grip(t/octopus.interval).index:octopus.status
    const count=id==='arms'?8:id==='suckers'?4:2
    for(let i=0;i<=2400;i++){
      const t=i/100,next=octopus.nextStep(t,id)
      if(id==='suckers')assert.equal(octopus.nextStep(t,'',id),next)
      assert.ok(next>t&&next<=t+2*octopus.interval)
      assert.equal(next%octopus.interval,0)
      assert.equal(stage(next),(stage(t)+1)%count)
      assert.equal(octopus.nextStep(next,id),next+octopus.interval)
    }
  }
  const {arms,suckers,eyes,siphon}=octopus.targets
  const limbs=arms.children.filter(g=>g.isGroup)
  assert.equal(limbs.length,8)
  assert.equal(suckers.children.length,8)
  // Compare local coordinates so rotating a rigid arm cannot pass.
  const point=(mesh,i)=>new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i)
  const tip=limb=>point(limb.children[0],limb.children[0].geometry.attributes.position.count-1)
  // A tap on either surface should resolve to the same numbered arm.
  // Aim through a ring near the middle of each curved limb.
  for(const t of [0,3,5.4]){
    octopus.update(t,'arms')
    octopus.root.updateMatrixWorld(true)
    for(const sign of [-1,1]){
      const hit=p=>octopus.pickArm(new T.Raycaster(
        p.clone().add(new T.Vector3(0,10*sign,0)),new T.Vector3(0,-sign,0)))
      assert.equal(hit(new T.Vector3()),-1)
      assert.equal(hit(new T.Vector3(8,0,8)),-1)
      limbs.forEach((limb,index)=>{
        const mesh=limb.children[0],{radialSegments,tubularSegments}=mesh.geometry.parameters
        const start=Math.floor(.48*tubularSegments)*(radialSegments+1)
        const center=new T.Vector3()
        for(let i=0;i<radialSegments;i++)center.add(point(mesh,start+i))
        assert.equal(hit(center.divideScalar(radialSegments).applyMatrix4(mesh.matrixWorld)),index)
      })
    }
  }
  // A near miss at a curled tip should count only within the pointer
  // allowance. Use the deformed ring so a fixed rest pose cannot pass.
  limbs.forEach((limb,index)=>{
    const mesh=limb.children[0],n=mesh.geometry.parameters.radialSegments
    const start=mesh.geometry.attributes.position.count-n-1
    const center=new T.Vector3()
    for(let i=0;i<n;i++)center.add(point(mesh,start+i))
    center.divideScalar(n).applyMatrix4(mesh.matrixWorld)
    for(let j=0;j<12;j++){
      const angle=j*Math.PI/6
      const origin=center.clone().add(new T.Vector3(.26*Math.cos(angle),10,.26*Math.sin(angle)))
      const ray=new T.Raycaster(origin,new T.Vector3(0,-1,0))
      if(octopus.pickArm(ray)!==-1)continue
      assert.equal(octopus.pickArm(ray,.25),-1)
      assert.equal(octopus.pickArm(ray,.27),index)
      assert.equal(octopus.pickArm(ray,10),-1)
      return
    }
    assert.fail('Expected clear space beside arm '+(index+1))
  })
  // Whole model uses the arm camera during counting. Check that the
  // moving mantle never covers a curled tip at the sampled poses.
  {
    const {pitch,yaw}=octopus.view('arms')
    const toward=new T.Vector3().setFromSphericalCoords(1,Math.PI/2-pitch,yaw)
    for(const t of [0,.5,1.23,3.42,6.195,9.42,13.04]){
      octopus.update(t,'',1,'arms')
      octopus.root.updateMatrixWorld(true)
      limbs.forEach((limb,index)=>{
        const mesh=limb.children[0],n=mesh.geometry.parameters.radialSegments
        const start=mesh.geometry.attributes.position.count-n-1
        const p=point(mesh,start).lerp(point(mesh,start+n/2),.5).applyMatrix4(mesh.matrixWorld)
        const ray=new T.Raycaster(p.addScaledVector(toward,10),toward.clone().negate())
        assert.equal(octopus.pickArm(ray,.01),index,'Arm '+(index+1)+' at '+t)
      })
    }
  }
  // Aim through the mantle at an arm. Only the isolated arms view
  // should accept this tap. A straight overhead tap works in both.
  for(const id of ['arms','']){
    octopus.update(0,id)
    octopus.root.updateMatrixWorld(true)
    const mesh=limbs[0].children[0]
    const {radialSegments,tubularSegments}=mesh.geometry.parameters
    const start=Math.floor(tubularSegments*.6)*(radialSegments+1)
    const p=new T.Vector3()
    for(let i=0;i<radialSegments;i++)p.add(point(mesh,start+i))
    p.divideScalar(radialSegments).applyMatrix4(mesh.matrixWorld)
    const through=dir=>octopus.pickArm(new T.Raycaster(p.clone().addScaledVector(dir,-10),dir))
    assert.equal(through(new T.Vector3(0,-1,0)),0)
    assert.equal(through(p.clone().sub(new T.Vector3(0,2.3,0)).normalize()),id?0:-1)
  }
  // At this angle arm 8 covers the end of arm 1. A tap just outside
  // the silhouette should not jump to the hidden tip.
  {
    const mesh=limbs[0].children[0],n=mesh.geometry.parameters.radialSegments
    const start=mesh.geometry.attributes.position.count-n-1
    const center=point(mesh,start).lerp(point(mesh,start+n/2),.5).applyMatrix4(mesh.matrixWorld)
    const direction=new T.Vector3(1,-.2,0).normalize()
    const origin=center.addScaledVector(direction,-10)
    assert.equal(octopus.pickArm(new T.Raycaster(origin,direction)),7)
    origin.z-=.2
    const near=new T.Raycaster(origin,direction)
    assert.equal(octopus.pickArm(near),-1)
    assert.equal(octopus.pickArm(near,.22),-1)
  }
  const rest=limbs.map(tip),travel=limbs.map(()=>0)
  const pairWidth=cups=>{
    const mesh=cups.children[0],pair=mesh.geometry.attributes.position.count/20
    return point(mesh,8*pair).distanceTo(point(mesh,8.5*pair))
  }
  const widths=suckers.children.map(pairWidth)
  const visited=new Set()
  for(let i=0;i<60;i++){
    octopus.update(i/10,'')
    octopus.root.updateMatrixWorld(true)
    limbs.forEach((limb,j)=>{
      const cups=suckers.children[j]
      travel[j]=Math.max(travel[j],tip(limb).distanceTo(rest[j]))
      assert.ok(Math.abs(pairWidth(cups)-widths[j])<1e-6)
      assert.ok(cups.matrixWorld.equals(limb.matrixWorld))
      assert.ok(cups.children[0].geometry.attributes.color)
    })
    const mark=suckers.children[0].userData.mark.clone().applyMatrix4(suckers.children[0].matrixWorld)
    assert.ok(mark.distanceTo(new T.Vector3(...suckers.userData.anchor).applyMatrix4(suckers.matrixWorld))<1e-6)
    visited.add(siphon.children.filter(m=>m.visible).length)
  }
  assert.ok(travel.every(distance=>distance>.2))
  octopus.update(0,'')
  assert.deepEqual(limbs.map(tip),rest)
  assert.ok(visited.size>1)
  // The outflow should read as four distinct points even on a narrow phone.
  const {center,span,pitch,yaw}=octopus.view('siphon',.434)
  const camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.01,300)
  const target=new T.Vector3(...center)
  camera.position.setFromSphericalCoords(100,Math.PI/2-pitch,yaw).add(target)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  const bulb=octopus.targets.mantle.children[0]
  // The same pattern must return after scrubbing. Pigment stays attached
  // to the vertices, and only the skin moves, not the water markers.
  const {relief,pigmentControl}=await import('../docs/octopus/skin.js')
  const surface=bulb.children[0].geometry.clone()
  const {position,normal,color}=surface.attributes
  const smooth=position.array.slice(),pigment=color.array.slice()
  const setHeight=relief(surface)
  setHeight(1)
  const rough=position.array.slice()
  assert.ok(normal.array.every(Number.isFinite))
  let raised=0
  for(let i=0;i<rough.length;i+=3){
    const d=Math.hypot(rough[i]-smooth[i],rough[i+1]-smooth[i+1],rough[i+2]-smooth[i+2])
    assert.ok(d<=.126)
    if(d>.02)raised++
  }
  assert.ok(raised>position.count*.05)
  setHeight(.5)
  assert.ok(position.array.every((x,i)=>Math.abs(x-(smooth[i]+rough[i])/2)<1e-6))
  setHeight(0)
  assert.deepEqual(position.array,smooth)
  setHeight(1)
  assert.deepEqual(position.array,rough)
  assert.deepEqual(color.array,pigment)
  const shade=pigmentControl(surface)
  shade(0)
  const pale=color.array.slice()
  shade(1)
  assert.ok(color.array.every((v,i)=>v>=0&&v<=pigment[i]&&v<=pale[i]&&pale[i]<=1))
  assert.ok(color.array.some((v,i)=>pale[i]-v>.5))
  assert.deepEqual(position.array,rough)
  const revision=color.version
  shade(1)
  assert.equal(color.version,revision)
  setHeight(0)
  shade(0)
  assert.deepEqual(color.array,pale)
  shade(.5)
  assert.deepEqual(color.array,pigment)
  // The cutaway and the moving mantle must always agree on the stroke.
  for(let i=0;i<120;i++){
    const t=octopus.interval*i/60
    const {q,rate}=pumpFrame(t)
    octopus.update(t,'mantle')
    assert.ok(q>=0&&q<=1)
    assert.equal(bulb.scale.x,1-.074*q)
    assert.equal(octopus.status(t),rate>0?0:1)
    if(Math.abs(rate)>.001)assert.equal(pumpFrame(t+.001).q>q,rate>0)
  }
  const pumpWidths=[]
  for(let i=0;i<6;i++){
    const time=i*octopus.interval
    octopus.update(time,'siphon')
    pumpWidths.push(bulb.scale.x)
    assert.equal(octopus.status(time),i%2)
    const dots=siphon.children.filter(m=>m.geometry.type==='SphereGeometry'&&m.visible)
    assert.equal(dots.length,i%2?0:4)
    octopus.update(time+.01,'siphon')
    assert.equal(bulb.scale.x<pumpWidths[i],i%2===0)
    if(i%2)assert.ok(pumpWidths[i]>pumpWidths[i-1])
  }
  for(const t of [0,.25,5.5,6,12]){
    octopus.update(t,'siphon')
    octopus.root.updateMatrixWorld(true)
    const points=siphon.children.filter(m=>m.visible&&m.geometry.type==='SphereGeometry')
      .map(m=>m.getWorldPosition(new T.Vector3()).project(camera).x).sort((a,b)=>a-b)
    assert.equal(points.length,4)
    points.forEach((x,i)=>{
      assert.ok(Math.abs(x)<.95)
      if(i)assert.ok(x-points[i-1]>.15)
    })
  }
  // The paused mantle view must show where water enters or exits.
  const water=octopus.targets.mantle.getObjectByName('mantle-flow')
  assert.equal(water.children.length,4)
  for(let step=0;step<8;step++){
    const t=step*octopus.interval
    octopus.update(t,'mantle')
    assert.ok(water.visible&&eyes.visible&&siphon.visible)
    const positions=water.children.map(m=>m.position.clone())
    const width=bulb.scale.x
    const out=octopus.status(t)===0
    assert.ok(positions.every(p=>out?p.z>.96:p.z<-.67))
    assert.ok(siphon.children.every(m=>m.geometry.type!=='SphereGeometry'||!m.visible))
    octopus.update(t+.01,'mantle')
    assert.equal(bulb.scale.x<width,out)
    water.children.forEach((marker,i)=>{
      const direction=new T.Vector3(0,1,0).applyQuaternion(marker.quaternion)
      const travel=marker.position.clone().sub(positions[i]).normalize()
      assert.ok(direction.dot(travel)>.999)
      assert.ok(marker.scale.x>.7)
    })
    octopus.update(t,'mantle')
    water.children.forEach((m,i)=>assert.ok(m.position.equals(positions[i])))
  }
  octopus.update(0,'siphon')
  assert.ok(!water.visible)
  octopus.update(0,'eyes')
  assert.ok(eyes.visible&&!arms.visible&&!suckers.visible)
  const pupils=eyes.getObjectsByProperty('name','pupil')
  assert.equal(pupils.length,2)
  const heights=()=>pupils.map(mesh=>{
    mesh.geometry.computeBoundingBox()
    return mesh.geometry.boundingBox.getSize(new T.Vector3()).y
  })
  const highlights=eyes.getObjectsByProperty('name','eye reflection')
  assert.equal(highlights.length,2)
  const irises=eyes.getObjectsByProperty('name','iris')
  assert.equal(irises.length,2)
  const initial=irises.map(m=>m.geometry.attributes.position.array.slice())
  // Keep the opening legible against the amber band, with the same
  // pigment attached to each vertex as the iris stretches.
  const irisPigment=irises.map(mesh=>{
    const {color}=mesh.geometry.attributes
    let inner=0,band=0
    for(let i=0;i<color.count;i+=15){
      inner+=color.getY(i)
      band+=color.getY(i+5)
    }
    assert.ok(band>2*inner)
    return color.array.slice()
  })
  const pupilColors=pupils.map(mesh=>mesh.geometry.attributes.color.array.slice())
  const narrow=heights()
  assert.equal(pupilFrame(0).dim,false)
  for(let i=0;i<=60;i++){
    const t=i*octopus.interval/30
    octopus.update(t,'eyes')
    const [a,b]=heights()
    assert.equal(a,b)
    assert.ok(Math.abs(a-(.066+.16*pupilFrame(t).openness))<1e-6)
    const reference=aperture(pupilFrame(t).openness)
    assert.ok(Math.abs(a-2*reference.height)<1e-6)
    assert.ok(Math.abs(pupils[0].geometry.boundingBox.getSize(new T.Vector3()).x-2*reference.width)<1e-6)
    if(i===30)assert.ok(a>3*narrow[0])
    // The colored surface meets the aperture at every light level.
    // Its outer rim stays fixed and the pigment returns without drift.
    for(const [eye,iris] of irises.entries()){
      const pos=iris.geometry.attributes.position
      const width=.168-.044*pupilFrame(t).openness
      // The soft sky reflection follows the eye surface. Keep enough
      // contrast to read the opening and restore it exactly on replay.
      const colors=pupils[eye].geometry.attributes.color.array
      if(i===30){
        assert.notDeepEqual(colors,pupilColors[eye])
        assert.ok(Math.max(...colors)<.2&&Math.max(...colors)-Math.min(...colors)>.09)
      }
      if(i===60)assert.deepEqual(colors,pupilColors[eye])
      // The soft reflection stays on the pupil dome through dilation.
      const glint=highlights[eye].geometry.attributes.position
      for(let j=0;j<glint.count;j++){
        const x=glint.getX(j),y=glint.getY(j)
        assert.ok(Math.hypot(x/width,y/(a/2))<1)
        const surface=.159+.157*Math.sqrt(1-(x/.237)**2-(y/.208)**2)
        const offset=glint.getZ(j)-surface
        assert.ok(offset>0&&offset<.001)
      }
      for(let j=0;j<pos.count;j+=15){
        const edge=Math.hypot(pos.getX(j)/(width-.003),pos.getY(j)/(a/2-.002))
        assert.ok(Math.abs(edge-1)<1e-5)
        for(let k=0;k<3;k++)assert.equal(pos.array[3*(j+14)+k],initial[eye][3*(j+14)+k])
      }
      if(i===30||i===60)assert.deepEqual(iris.geometry.attributes.color.array,irisPigment[eye])
      if(i===60)assert.deepEqual(pos.array,initial[eye])
    }
  }
  // The whole-model toggle keeps the lighting experiment active.
  // Closing the article restores the normal overview at the same time.
  const pose=()=>[octopus.root.rotation.y,bulb.scale.x,...arms.userData.anchor,...suckers.userData.anchor]
  // Opening the eye comparison mid-stroke must not reset the body
  // to the first swimming frame, even when the light changes twice.
  octopus.update(4.9,'')
  const still=pose()
  const light=switchArticle(4.9,'','eyes')
  octopus.update(light,'',1,'eyes')
  assert.deepEqual(pose(),still)
  for(const t of [0,2.25,3,5.25]){
    octopus.update(t,'eyes')
    // Orbit around the pupil surface at every light level.
    octopus.root.updateMatrixWorld(true)
    const eyeCenter=new T.Vector3().fromArray(octopus.view('eyes').center)
    const dome=pupils.find(p=>p.parent.position.x>0)
    const apex=new T.Vector3().fromBufferAttribute(dome.geometry.attributes.position,0)
    assert.ok(eyeCenter.distanceTo(apex.applyMatrix4(dome.matrixWorld))<1e-6)
    const expected=heights()
    octopus.update(t,'',1,'eyes')
    assert.ok(eyes.visible&&arms.visible&&suckers.visible)
    assert.deepEqual(heights(),expected)
    assert.deepEqual(pose(),still)
    // The zoom pivot should land on the pupil dome even as it widens.
    octopus.root.updateMatrixWorld(true)
    const pivot=new T.Vector3().fromArray(eyes.userData.anchor).applyMatrix4(eyes.matrixWorld)
    const near=pupils.find(p=>p.parent.position.x>0)
    const center=new T.Vector3().fromBufferAttribute(near.geometry.attributes.position,0).applyMatrix4(near.matrixWorld)
    assert.ok(pivot.distanceTo(center)<1e-6)
    assert.ok(!siphon.children.some(m=>m.geometry.type==='SphereGeometry'&&m.visible))
  }
  octopus.update(switchArticle(5.25,'eyes',''),'')
  assert.deepEqual(pose(),still)
  octopus.update(octopus.interval,'')
  assert.notDeepEqual(pose(),still)
  assert.deepEqual(heights(),narrow)
  octopus.update(0,'suckers')
  assert.ok(arms.visible&&suckers.visible&&!eyes.visible)
}
// The T. rex mandible carries the lower crowns while both edges of
// each mouth fold stay attached through the swing and after a reset.
{
  const {create,biteTime,jawViews}=await import('../docs/trex/index.js')
  const rex=create()
  const head=rex.targets.jaws,jaw=head.getObjectByName('mandible')
  const folds=head.children.filter(m=>m.name==='jaw fold')
  const crowns=[]
  head.traverse(m=>{if(m.name==='crowns')crowns.push(m)})
  assert.equal(crowns.length,2)
  assert.equal(folds.length,2)
  const lower=jaw.getObjectByName('crowns'),upper=crowns.find(m=>m!==lower)
  const point=(m,i)=>new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld)
  rex.root.updateMatrixWorld(true)
  // The two rows wrap around the snout. Sample the first four tips
  // on either side and check symmetry and the gap at the narrow pose.
  const stride=14*11
  for(const [row,perSide] of [[upper,16],[lower,14]]){
    assert.equal(row.geometry.attributes.position.count,2*perSide*stride)
    for(let i=0;i<4;i++){
      const a=point(row,i*stride+10),b=point(row,(i+perSide)*stride+10)
      assert.ok(Math.abs(a.z+b.z)<1e-6&&Math.abs(a.x-b.x)<1e-6)
      assert.ok(Math.abs(a.z)<.04+.06*i)
    }
  }
  // Frame both rows throughout the bite, including on a square canvas.
  const {center,span}=rex.view('jaws')
  const origin=new T.Vector3().fromArray(center)
  for(let percent=0;percent<=100;percent++){
    rex.update(biteTime(percent,rex.interval),'jaws')
    rex.root.updateMatrixWorld(true)
    for(const {yaw,pitch,zoom} of Object.values(jawViews)){
      for(const row of crowns){
        for(let i=10;i<row.geometry.attributes.position.count;i+=stride){
          const p=point(row,i).sub(origin).applyAxisAngle(new T.Vector3(0,1,0),-yaw)
          p.applyAxisAngle(new T.Vector3(1,0,0),pitch)
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))*zoom<span*.45)
        }
      }
    }
    assert.ok(Math.abs(jaw.rotation.z-(.498-.288*percent/100))<1e-8)
    for(let i=0;i<4;i++)assert.ok(point(upper,i*stride+10).y>point(lower,i*stride+10).y)
  }
  rex.update(0)
  rex.root.updateMatrixWorld(true)
  const tooth=point(lower,10),fixed=point(upper,10)
  const local=jaw.worldToLocal(tooth.clone())
  const edges=folds.map(m=>[point(m,0),jaw.worldToLocal(point(m,12))])
  for(let i=0;i<=80;i++){
    const t=rex.interval*i/20
    rex.update(t)
    rex.root.updateMatrixWorld(true)
    const stage=rex.status(t)
    assert.equal(rex.status(rex.nextStep(t,'jaws')),(stage+1)%4)
    if(i%20===0)assert.equal(stage,i/20%4)
    if(stage===0)assert.equal(jaw.rotation.z,.354+.144)
    if(stage===2)assert.equal(jaw.rotation.z,.354-.144)
    if(i>0&&i<80){
      const angle=jaw.rotation.z
      rex.update(t+.001)
      if(stage===1)assert.ok(jaw.rotation.z<angle)
      if(stage===3)assert.ok(jaw.rotation.z>angle)
      rex.update(t)
    }
    assert.ok(point(upper,10).distanceTo(fixed)<1e-6)
    assert.ok(point(lower,10).distanceTo(jaw.localToWorld(local.clone()))<1e-6)
    if(i===40)assert.ok(point(lower,10).y>tooth.y+.35)
    folds.forEach((m,j)=>{
      assert.ok(point(m,0).distanceTo(edges[j][0])<1e-6)
      assert.ok(point(m,12).distanceTo(jaw.localToWorld(edges[j][1].clone()))<1e-6)
      assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite))
    })
  }
  assert.ok(point(lower,10).distanceTo(tooth)<1e-6)
}

// Step counts matching digits on both sides together, then clears the guide.
{
  const rex=(await import('../docs/trex/index.js')).create()
  const jaw=rex.targets.jaws.getObjectByName('mandible')
  const resting=jaw.rotation.z
  for(const [id,count] of [['arms',2],['legs',3]]){
    const digits=rex.targets[id].children.filter(m=>m.material?.name.startsWith(id+' digit '))
    assert.equal(digits.length,count)
    const original=digits[0].material.color.clone()
    for(let i=0;i<=count+1;i++){
      rex.update(rex.interval*i,id)
      assert.equal(jaw.rotation.z,resting)
      assert.ok(rex.targets[id].visible)
      if(id==='legs')assert.ok(!rex.targets.jaws.visible&&!rex.targets.arms.visible)
      assert.equal(rex.nextStep(rex.interval*i,id),rex.interval*(i+1))
      assert.equal(digits.filter(m=>!m.material.color.equals(original)).length,i%(count+1))
    }
    rex.update(rex.interval,id)
    rex.update(rex.interval,'')
    assert.ok(Object.values(rex.targets).every(part=>part.visible))
    assert.ok(digits.every(m=>m.material.color.equals(original)))
  }
}
