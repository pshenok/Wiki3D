import assert from 'node:assert/strict'
import {solution} from '../docs/hanoi/index.js'
import {word} from '../docs/graycode/index.js'
import {swim} from '../docs/heap/index.js'
import {passes} from '../docs/insert/index.js'
import {combine} from '../docs/merge/index.js'
import {traverse} from '../docs/breadth/index.js'
import {connect} from '../docs/kruskal/index.js'
import {frame} from '../docs/geodesic/index.js'
import {distances} from '../docs/viviani/index.js'

for(let n=1;n<=6;n++){
  const plan=solution(n),tower=Array.from({length:n},(_,i)=>n-i-1)
  const posts=[tower.slice(),[],[]]
  assert.equal(plan.length,2**n-1)
  for(const {pose,disk,from,to,height} of plan){
    assert.deepEqual(posts,pose)
    assert.equal(posts[from].pop(),disk)
    assert.equal(posts[to].length,height)
    assert.ok(height===0||posts[to].at(-1)>disk)
    posts[to].push(disk)
  }
  assert.deepEqual(posts,[[],[],tower])
}
const words=Array.from({length:8},(_,i)=>word(i))
assert.equal(new Set(words).size,8)
for(const [i,x] of words.entries()){
  assert.ok(x>=0&&x<8)
  assert.ok([1,2,4].includes(x^words[(i+1)%8]))
}
const order=(a,b)=>a-b
for(let key=0;key<10;key++){
  const data=[8,6,7,2,4,1]
  const heap=swim(data,key).at(-1)
  assert.ok(heap.every((x,i)=>!i||x<=heap[(i-1)>>1]))
  assert.deepEqual(heap.slice().sort(order),[...data,key].sort(order))
}
for(const data of [[5,2,7,4,1,6,3],[3,2,1],[2,2,2,1],[1],[]]){
  for(const {a,i} of passes(data)){
    assert.deepEqual(a.slice(0,i),data.slice(0,i).sort(order))
    assert.deepEqual(a.slice(i),data.slice(i))
  }
}
const merged=combine([1,4,6,9],[2,3,6,8])
assert.deepEqual(merged.map(p=>p[2]),[1,2,3,4,6,6,8,9])
assert.deepEqual(merged.slice(4,6).map(p=>p[0]),[0,1])
const trace=traverse()
assert.deepEqual(trace.at(-1).parent,[0,0,0,1,1,2,3])
assert.deepEqual(trace[2].queue,[2,3,4])
assert.deepEqual(trace.map(f=>f.v),[0,1,2,3,4,5,6,-1])
assert.deepEqual(connect().map(f=>f.keep),[[1],[1,2],[1,2],[1,2,4],[1,2,4,5]])
console.log('Seven discrete demonstrations OK')

for(let f=1;f<=3;f++){
  const {vertices,edges}=frame(f)
  assert.equal(vertices.length,10*f*f+2)
  assert.equal(edges.length,30*f*f)
  assert.equal(vertices.length-edges.length+20*f*f,2)
  for(const v of vertices)assert.ok(Math.abs(Math.hypot(...v)-1.23)<1e-6)
}
const h=3*Math.sqrt(3)
for(let k=0;k<360;k++){
  const lines=distances(k/29)
  assert.ok(Math.abs(lines.reduce((s,v)=>s+v.d,0)-h)<1e-10)
  lines.forEach(({x,y,d,end:[u,v]},i)=>{
    assert.ok(d>0&&Math.abs(Math.hypot(x-u,y-v)-d)<1e-10)
    assert.ok(Math.abs([v,v-h+Math.sqrt(3)*u,v-h-Math.sqrt(3)*u][i])<1e-10)
  })
}
console.log('Geodesic frames and 360 Viviani distance sums OK')

const {create:rings}=await import('../docs/ringforms/index.js')
for(const [id,target] of Object.entries(rings().targets)){
  const points=target.children.slice(0,6).map(m=>m.position)
  for(let i=0;i<6;i++){
    const a=points[(i+5)%6].clone().sub(points[i])
    const b=points[(i+1)%6].clone().sub(points[i])
    assert.ok(Math.abs(a.length()-1)<1e-10)
    assert.ok(Math.abs(a.dot(b)+(id==='flat'?.5:1/3))<1e-10)
  }
}
const {create:modes}=await import('../docs/vibrations/index.js')
const w=modes()
for(let i=0;i<60;i++){
  w.update(i/13)
  for(const g of Object.values(w.targets)){
    const [c,left,,,right]=g.children
    const sum=c.position.clone().multiplyScalar(12)
    sum.addScaledVector(left.position,16).addScaledVector(right.position,16)
    assert.ok(sum.length()<1e-10)
  }
}
console.log('Ring angles and CO₂ center of mass OK')

// Cast a ray through the first blue key before and after it lands.
const {picker}=await import('../docs/lib/picking.js')
const {Raycaster,Vector3}=await import('../docs/lib/three.module.min.js')
const {create:merge}=await import('../docs/merge/index.js')
const scene=merge(),pick=picker(scene.targets)
const rayAt=(x,y)=>new Raycaster(new Vector3(x,y,10),new Vector3(0,0,-1))
scene.update(0)
scene.root.updateMatrixWorld(true)
assert.equal(pick(rayAt(-3.81,1.63)),'left')
scene.update(scene.interval)
scene.root.updateMatrixWorld(true)
assert.equal(pick(rayAt(-3.5,-.96)),'output')
assert.equal(pick(rayAt(-3.81,1.63)),'')
scene.targets.output.visible=false
assert.equal(pick(rayAt(-3.5,-.96)),'')
console.log('Picking follows moving tiles and ignores hidden groups OK')
