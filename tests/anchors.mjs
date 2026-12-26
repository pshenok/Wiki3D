import * as T from '../docs/lib/three.module.min.js'
import {topics} from '../docs/topics.js'
import assert from 'node:assert/strict'
// Recreate the initial camera for each aspect ratio. Verify the point of
// interest stays in the frame in the overview and in the detail views.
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
   n++
   v.fromArray(node.userData.anchor||[0,0,0]).applyMatrix4(node.matrixWorld).project(cam)
   const m=Math.max(Math.abs(v.x),Math.abs(v.y))
   assert.ok(Number.isFinite(m)&&m<=1, [key,focus||'overview',part,t,ratio,v.x,v.y].join(' '))
  }
 }
}
console.log(n+' camera and label samples across four aspect ratios OK')

// The T. rex mandible carries the lower crowns while both edges of
// each mouth fold stay attached through the swing and after a reset.
{
  const rex=(await import('../docs/trex/index.js')).create()
  const head=rex.targets.jaws,jaw=head.getObjectByName('mandible')
  const folds=head.children.filter(m=>m.name==='jaw fold')
  const crowns=[]
  head.traverse(m=>{if(m.name==='crowns')crowns.push(m)})
  assert.equal(crowns.length,2)
  assert.equal(folds.length,2)
  const lower=jaw.getObjectByName('crowns'),upper=crowns.find(m=>m!==lower)
  const point=(m,i)=>new T.Vector3().fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld)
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
