import * as T from '../docs/lib/three.module.min.js'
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
   n++
   v.fromArray(node.userData.anchor||[0,0,0]).applyMatrix4(node.matrixWorld).project(cam)
   const m=Math.max(Math.abs(v.x),Math.abs(v.y))
   assert.ok(Number.isFinite(m)&&m<=1, [key,focus||'overview',part,t,ratio,v.x,v.y].join(' '))
  }
 }
}
console.log(n+' camera and label samples across four aspect ratios OK')
