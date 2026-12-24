// Smoke test for standard mesh scenes at a narrow viewport.
// Sample mesh centers and points near the surface using the viewer's picker.
import * as T from '../docs/lib/three.module.min.js'
import {picker} from '../docs/lib/picking.js'
import {software} from '../docs/software-scene.js'
import {topics} from '../docs/topics.js'
import assert from 'node:assert/strict'

const ids=[...new Set(process.argv.slice(2))]
assert.ok(ids.length,'Usage: node tools/portrait.mjs led squid')
let views=0,hits=0
for(const id of ids){
  assert.ok(Object.hasOwn(topics,id)&&id!=='human','Expected a standard mesh scene: '+id)
  const w=(await import('../docs/'+id+'/index.js')).create()
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,300)
  scene.add(w.root)
  const pick=picker(w.targets),found=new Set(),ray=new T.Raycaster(),v=new T.Vector3()
  const setup=(t,key,width,height)=>{
    const aspect=width/height
    w.update(t,key,aspect)
    scene.updateMatrixWorld(true)
    const {center,span,pitch,yaw}=w.view(key,aspect)
    const k=.5*span/Math.min(width,height),c=new T.Vector3(...center)
    cam.left=-width*k
    cam.right=width*k
    cam.top=height*k
    cam.bottom=-height*k
    cam.position.setFromSphericalCoords(100,Math.PI/2-pitch,yaw).add(c)
    cam.lookAt(c)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  for(const key of ['',...Object.keys(w.targets)]){
    const width=320,height=key?273:603
    setup(1.08,key,width,height)
    let count=0,edge=0
    const renderer=software({getContext:()=>({
      createImageData:()=>({data:new Uint8ClampedArray(width*height*4)}),
      putImageData:({data})=>{
        for(let i=0;i<width*height;i++){
          if(!data[i*4+3])continue
          count++
          if(i<width||i>=width*(height-1)||i%width===0||i%width===width-1)edge++
        }
      }
    })},scene,cam)
    renderer.setSize(width,height)
    renderer.render()
    assert.ok(count>500,id+'/'+key+' has too few visible pixels')
    if(!key)assert.equal(edge,0,id+' touches the frame')
    views++
  }
  for(const t of [0,1.08,3,6,10,13]){
    setup(t,'',320,603)
    function sample(){
      v.project(cam)
      if(Math.abs(v.x)>1||Math.abs(v.y)>1)return
      ray.setFromCamera(v,cam)
      const label=pick(ray)
      if(label)found.add(label)
    }
    for(const [key,g] of Object.entries(w.targets)){
      if(found.has(key))continue
      let n=0
      v.fromArray(g.userData.anchor||[0,0,0]).applyMatrix4(g.matrixWorld)
      sample()
      g.traverseVisible(m=>{
        if(!m.isMesh||found.has(key)||n++>=32)return
        if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()
        const center=m.geometry.boundingSphere.center,a=m.geometry.attributes.position
        v.copy(center).applyMatrix4(m.matrixWorld)
        sample()
        for(let i=0;i<6&&!found.has(key);i++){
          v.fromBufferAttribute(a,Math.floor(a.count*i/6)).lerp(center,.075).applyMatrix4(m.matrixWorld)
          sample()
        }
      })
    }
    if(found.size===Object.keys(w.targets).length)break
  }
  for(const key of Object.keys(w.targets))assert.ok(found.has(key),id+'/'+key+' needs a manual hit check')
  hits+=found.size
}
console.log(ids.length+' scenes, '+views+' portrait views and '+hits+' selectable details OK')
