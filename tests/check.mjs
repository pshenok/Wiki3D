import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {sections, database, urlFor, bridges} from '../docs/sections.js'
import {mergeLocale} from '../docs/locale.js'
import {meshes} from '../docs/model.js'
import {bounds,articleLayer,sceneParts} from '../docs/renderer.js'
import {MeshoptDecoder} from '../docs/lib/meshopt.js'
import {matches} from '../docs/library.js'
import {featured} from '../docs/topics.js'
import {paths} from '../docs/icons.js'
import {ui,articles} from '../docs/locale.js'

assert.deepEqual(Object.keys(articles).sort(),Object.keys(sections).sort())
for(const [id,s] of Object.entries(sections)){
  assert.match(id,/^[a-z][a-z0-9]*$/)
  assert.ok(s.title && s.field && ui.discover.filters[s.category] && paths[s.icon], id)
  assert.match(s.tint,/^#[0-9a-f]{6}$/i)
  const image=await fs.readFile(new URL('../docs/covers/'+id+'.webp',import.meta.url))
  assert.equal(image.subarray(0,4).toString(),'RIFF',id)
  assert.equal(image.subarray(8,12).toString(),'WEBP',id)
  assert.ok(image.length>1000)
  const list=matches('',id)
  assert.equal(list.length,Object.keys(s.articles).length,id)
  assert.ok(list.every(item=>item.k===id && item.a))
  assert.equal(matches(s.title,'','topics')[0]?.path,id,'Find model by title: '+s.title)
}
assert.ok(featured.length>0 && featured.every(id=>sections[id] && ui.discover.featureText[id]))
for(const [term,target] of [['LED','led'],['solar','solar'],['p-n junction','junction'],['CO2','molecules/co2'],['CO₂','molecules/co2'],['CO2 vibrations','vibrations'],['DNA','dna'],['Nucleus','cell/nucleus'],['HEART','human/heart'],["Newton's cradle",'pendulum']]){
  assert.equal(matches(term)[0]?.path,target,term)
}
assert.equal(matches('','', 'topics').length,Object.keys(sections).length)
assert.equal(matches('','', 'articles').length,Object.keys(database).length)
assert.deepEqual(matches('zzzzzzzzzz'),[])
assert.equal(new Set(bridges.map(pair=>pair.slice().sort().join('|'))).size,bridges.length)
assert.ok(bridges.every(([a,b])=>database[a].group!==database[b].group))
console.log(Object.keys(sections).length+' topics, previews, taxonomy and search OK')

// Every topic should be reachable by following references from the body.
const neighbors = new Map(Object.keys(sections).map(k=>[k,new Set()]))
for(const [a,b] of bridges){
  const x=database[a].group,y=database[b].group
  neighbors.get(x).add(y)
  neighbors.get(y).add(x)
}
const reached=new Set(['human'])
for(const id of reached)for(const other of neighbors.get(id))reached.add(other)
assert.deepEqual([...neighbors.keys()].filter(id=>!reached.has(id)),[],'Disconnected topics')
assert.equal(new Set(Object.values(sections).map(s=>s.title)).size,neighbors.size,'Repeated title')
console.log(reached.size+' unique models reachable from the Human body topic')

const ids = Object.keys(database)
const link = (k,id)=>k+'/'+id
for(const [key,article] of Object.entries(database)){
  const {group,id,name,related,source,url,body,summary,detail,fact}=article
  assert.match(id,/^[a-z][a-z0-9-]*$/)
  assert.ok(name && source && (body || (summary && detail && fact)),key)
  assert.ok(body ? article.subtitle : article.latin,key)
  assert.equal(new URL(url).protocol,'https:',key)
  assert.equal(new Set(related).size,related.length,key)
  assert.equal(new URL(urlFor(group,id),'https://example.org/atlas/').hash,'#'+id)
  assert.ok(article.links.length>0,key)
  for(const dest of article.links){
    assert.ok(key!==dest && Object.hasOwn(database,dest),key+' to '+dest)
  }
  for(const value of [name,body,summary,detail,fact,url,article.subtitle,source]){
    if(value)assert.doesNotMatch(value,/[<>]/,key)
  }
  if(group==='human'){
    const box=bounds(id)
    assert.ok(box.size.every(n=>Number.isFinite(n)&&n>0),key)
    assert.ok(sceneParts(articleLayer(id),id,false).length,key)
  }
}
for(const [a,b] of bridges)assert.ok(database[a].links.includes(b)&&database[b].links.includes(a))
const found=new Set(['human'])
for(const group of found)for(const [a,b] of bridges){
  if(database[a].group===group)found.add(database[b].group)
  if(database[b].group===group)found.add(database[a].group)
}
assert.deepEqual([...found].sort(),Object.keys(sections).sort(),'Every section needs a link to another section')
assert.deepEqual(mergeLocale({a:{b:1,c:2}},{a:{b:5}}),{a:{b:5,c:2}})
console.log(ids.length+' articles, '+bridges.length+' bidirectional cross-topic links, locale fallback OK')

// Lower teeth belong to the skull mesh. Show the jaw that supports them
// in the skull close-up without changing the standalone mandible article.
const skullParts=sceneParts('skeleton','skull')
assert.deepEqual(skullParts.map(d=>d.name).sort(),['mandible','skull','teeth'])
assert.deepEqual(sceneParts('skeleton','mandible').map(d=>d.name),['mandible'])
const skullBounds=bounds('skull')
for(const part of skullParts)for(let i=0;i<3;i++){
  const extent=skullBounds.size[i]/2+1e-6
  assert.ok(part.min[i]>=skullBounds.mid[i]-extent&&part.max[i]<=skullBounds.mid[i]+extent)
}
const {tissue,smoothArch}=await import('../docs/anatomy-light.js')
const heartParts=sceneParts('organs','heart')
assert.ok(heartParts.some(d=>d.name==='coronary_arteries'&&tissue(d)===5))
assert.ok(heartParts.some(d=>d.name==='heart'&&tissue(d)===7))
assert.notEqual(tissue(meshes.skull),tissue(meshes.brain))

const {stepTarget,stepIndex}=await import('../docs/anatomy-motion.js')
const {centre,wave,swallowScene,swallowMotion,ringSection}=await import('../docs/swallow.js')
assert.deepEqual([0,.11,.4,.8,.93,1].map(p=>stepTarget(swallowMotion.steps,p,1)),[.4,.4,.8,.93,1,0])
assert.deepEqual(swallowMotion.steps.map(({at})=>ringSection(at)),[
  {opening:0,slice:0},{opening:0,slice:0},{opening:1,slice:0},
  {opening:1,slice:1},{opening:0,slice:0}
])
for(let i=0;i<=1000;i++){
  const {opening,slice}=ringSection(i/1000)
  assert.ok(opening>=0&&opening<=1&&slice>=0&&slice<=opening)
}
assert.deepEqual(centre(1.18),[.055,1.18,.035])
assert.deepEqual(centre(1.34),[.001,1.34,-.029])
for(let k=1;k<=274;k++){
  const point=centre(1.454-k*.001),previous=centre(1.454-(k-1)*.001)
  assert.ok(Math.hypot(...point.map((n,i)=>n-previous[i]))<.003)
}
assert.ok(wave(1.32,1.32)>1)
assert.ok(wave(1.349,1.32)<.5)
assert.ok(Math.abs(wave(1.25,1.32)-1)<.001)
const wallPoint=new Float32Array([.008,1.32,-.028,1,0,0,1])
const originalWall=wallPoint.slice()
const demo=swallowScene({vertices:wallPoint},{})
const [bite,,wall]=demo.items
assert.ok(bite.indices.every(i=>i<bite.vertices.length/7))
for(let step=0;step<=100;step++){
  const t=step/100
  demo.move(t)
  assert.ok(wall.vertices.every(Number.isFinite)&&bite.vertices.every(Number.isFinite))
  const point=centre(1.454-.274*t)
  const organ=t<.9?meshes.esophagus:meshes.stomach
  point.forEach((n,k)=>assert.ok(n>=organ.min[k]&&n<=organ.max[k]))
}
assert.deepEqual(wall.vertices,originalWall)
assert.deepEqual(wallPoint,originalWall)
demo.move(.4)
const pausedBite=bite.vertices.slice(),pausedWall=wall.vertices.slice()
demo.move(.93)
demo.move(.4)
assert.deepEqual(bite.vertices,pausedBite)
assert.deepEqual(wall.vertices,pausedWall)

const {elbowMotion,elbowScene,elbow,wrist,wristAt,wristTrail}=await import('../docs/elbow.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(elbowMotion.steps,p,1)),[.25,.5,.75,1,0])
const point=(key,position)=>({key,vertices:new Float32Array([...position,0,1,0,1])})
const upper=point('humerus',elbow),lower=point('forearm',wrist),hand=point('hands',[.28,.74,.08])
const arm=elbowScene([upper,lower,hand])
const distance=(a,b)=>Math.hypot(...[0,1,2].map(i=>a[i]-b[i]))
const reach=distance(lower.vertices,hand.vertices)
for(let i=0;i<=40;i++){
  const t=i/40
  arm.move(t)
  const [fixed,forearm,palm]=arm.items.map(d=>d.vertices)
  const trail=wristTrail(t)
  assert.ok(distance(trail.at(-1),forearm)<1e-6)
  for(let j=1;j<trail.length;j++){
    const rise=trail[j][1]-trail[j-1][1]
    assert.ok(t<=.5?rise>=0:rise<=0)
    assert.ok(Math.abs(distance(elbow,trail[j])-distance(elbow,wrist))<1e-6)
  }
  assert.deepEqual(fixed,upper.vertices)
  assert.ok(Math.abs(distance(elbow,forearm)-distance(elbow,wrist))<1e-6)
  assert.ok(Math.abs(distance(forearm,palm)-reach)<1e-6)
  assert.ok(distance(forearm,wristAt(.91*(1-Math.cos(2*Math.PI*t))))<1e-6)
  assert.ok(Math.abs(Math.hypot(...palm.slice(3,6))-1)<1e-6)
  if(i===20)assert.ok(forearm[1]>elbow[1]&&forearm[2]>wrist[2])
}
assert.ok(distance(wristTrail(.25).at(-1),wristTrail(.75).at(-1))<1e-6)
assert.ok(distance(wristTrail(.25)[0],wristTrail(.75)[0])>.3)
assert.deepEqual(arm.items[1].vertices,lower.vertices)
assert.deepEqual(arm.items[2].vertices,hand.vertices)

const {jawMotion,jawScene,jawMask,jawPose}=await import('../docs/jaw.js')
assert.deepEqual([0,.25,.5,.75,1].map(p=>stepTarget(jawMotion.steps,p,1)),[.25,.5,.75,1,0])
// A point on the joint axis translates without swinging around it.
const restPose=jawPose(0),widePose=jawPose(.5)
assert.deepEqual(jawPose(1),restPose)
assert.ok(widePose.z>restPose.z&&widePose.y<restPose.y)
const joints=jawScene([{
  name:'mandible',indices:new Uint16Array(),
  vertices:new Float32Array([-.045,restPose.y,restPose.z,1,0,0,1,.045,restPose.y,restPose.z,1,0,0,1])
}])
for(let i=0;i<=100;i++){
  const t=i/100,{y,z}=jawPose(t)
  joints.move(t)
  for(const offset of [0,7]){
    assert.ok(Math.abs(joints.items[0].vertices[offset+1]-y)<1e-6)
    assert.ok(Math.abs(joints.items[0].vertices[offset+2]-z)<1e-6)
  }
}
for(const {steps} of [jawMotion,elbowMotion,swallowMotion]){
  assert.equal(new Set(steps.map(step=>step.text)).size,steps.length)
  for(const [i,{at,from}] of steps.entries()){
    assert.equal(stepIndex(steps,at),i)
    assert.equal(stepIndex(steps,from),i)
    assert.equal(stepTarget(steps,stepTarget(steps,at,1),-1),at)
    assert.equal(stepTarget(steps,from,1),steps[(i+1)%steps.length].at)
  }
}
await MeshoptDecoder.ready
for(const [filename,field] of [['model','bytes'],['lite','lite']]){
  const buffer=await fs.readFile(new URL('../docs/'+filename+'.bin',import.meta.url))
  for(const [name,part] of Object.entries(meshes)){
    const [start,v,i,n,m]=part[field]
    assert.ok(start+v+i<=buffer.length,name)
    const indices=new Uint8Array(m*2)
    const raw=new Uint8Array(n*12)
    MeshoptDecoder.decodeVertexBuffer(raw,n,12,buffer.subarray(start,start+v))
    if(name==='arch'){
      const src=new DataView(raw.buffer),points=new Float32Array(n*7)
      for(let k=0;k<n;k++)for(let axis=0;axis<3;axis++){
        points[7*k+axis]=src.getInt16(12*k+axis*2,true)/36000+(axis===1?.86:0)
      }
      const original=points.slice()
      smoothArch(points)
      assert.ok(points.every(Number.isFinite))
      for(let k=0;k<n;k++){
        const j=k*7
        assert.equal(points[j],original[j])
        assert.equal(points[j+2],original[j+2])
        assert.ok(Math.abs(points[j+1]-original[j+1])<.001501)
      }
    }
    MeshoptDecoder.decodeIndexBuffer(indices,m,2,buffer.subarray(start+v,start+v+i))
    assert.ok(new Uint16Array(indices.buffer).every(x=>x<n),name)
    if(field==='bytes'&&(name==='mandible'||name==='teeth')){
      const source=new DataView(raw.buffer),vertices=new Float32Array(n*7)
      for(let k=0;k<n;k++)for(let axis=0;axis<3;axis++){
        vertices[k*7+axis]=source.getInt16(k*12+axis*2,true)/36000+(axis===1?.86:0)
      }
      const original=vertices.slice(),part={name,vertices,indices:new Uint16Array(indices.buffer)}
      const mask=jawMask(part),scene=jawScene([part]),moved=scene.items[0].vertices
      assert.ok(mask.includes(0)&&mask.includes(1))
      scene.move(.5)
      for(let k=0;k<n;k++){
        const j=k*7
        if(!mask[k])assert.equal(moved[j+1],original[j+1])
        if(name==='teeth'&&vertices[j+1]<1.527)assert.ok(moved[j+1]<original[j+1])
        if(name==='teeth'&&vertices[j+1]>1.55)assert.equal(mask[k],0)
      }
      for(let k=0;k<m;k+=3){
        const [a,b,c]=part.indices.subarray(k,k+3)
        assert.equal(mask[a],mask[b])
        assert.equal(mask[b],mask[c])
      }
      scene.move(1)
      assert.deepEqual(moved,original)
      assert.deepEqual(vertices,original)
    }
  }
  console.log(filename+'.bin — '+Object.keys(meshes).length+' meshes decoded')
}
for(const [group,data] of Object.entries(sections)){
  if(!data.load)continue
  const scene=(await data.load()).create()
  const targets=Object.keys(scene.targets)
  assert.deepEqual(targets.sort(), Object.keys(data.articles).sort(),group)
  for(const aspect of [.48,1,1.77]){
    for(const time of [0,2.5,5,7.5,9.6]){
      for(const id of ['',...targets]){
        scene.update(time,id,aspect)
        scene.root.updateMatrixWorld(true)
        const {center,span,yaw,pitch}=scene.view(id,aspect)
        assert.ok([span,yaw,pitch,...center].every(Number.isFinite)&&span>0,link(group,id))
        assert.equal(center.length,3)
        if(id){
          const node=scene.targets[id]
          assert.ok(node.visible&&node.matrixWorld.elements.every(Number.isFinite),link(group,id))
        }
      }
    }
  }
  if(group==='engine'){
    const phases=new Set()
    for(let i=0;i<=480;i++){
      scene.update(i/50,'',1)
      phases.add(scene.status(i/50))
      const r=scene.targets.rod.position
      const h=scene.targets.piston.position.y
      assert.ok(Math.abs(Math.hypot(r.x,h-r.y)-3.94)<1e-5,'Connecting rod length')
    }
    assert.equal(phases.size,4)
  }
  console.log(group+' — '+targets.length+' interactive targets, camera and motion OK')
}

import {routes,stepURL,resolveStop} from '../docs/journeys.js'
assert.ok(routes.length>0)
assert.equal(new Set(routes.map(r=>r.id)).size,routes.length)
assert.equal(resolveStop('human/heart','?journey=missing'),null)
for(const route of routes){
  const {id,cover,steps,prompts,title,description,quiz}=route
  assert.match(id,/^[a-z][a-z0-9-]*$/)
  assert.ok(Object.hasOwn(sections,cover)&&title&&description,id)
  assert.equal(new Set(steps).size,steps.length,id)
  assert.ok(new Set(steps.map(k=>k.split('/')[0])).size>1,id)
  assert.equal(steps.length,prompts.length,id)
  for(const [i,path] of steps.entries()){
    assert.ok(database[path] && prompts[i],path)
    const url=new URL(stepURL(route,i),'https://example.org/atlas/')
    const target=url.searchParams.get('section')+'/'+url.hash.slice(1)
    assert.equal(target,path)
    assert.deepEqual(resolveStop(target,url.search),{route,i})
  }
  assert.ok(quiz.ask && quiz.choices.length===3 && quiz.choices.every(Boolean),id)
  assert.ok(quiz.choices[quiz.correct] && Number.isInteger(quiz.correct),id)
  assert.ok(quiz.hints.length===quiz.choices.length&&quiz.hints.every(Boolean),id)
}
console.log(routes.length+' journeys, prompts, deep links and quizzes OK')


import {filterJourneys,routeSubjects} from '../docs/journeys.js'
const start = new Map()
const oldStore=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>start.get(k)??null}, configurable:true})
try {
  assert.deepEqual(filterJourneys('', 'new'), routes)
  for(const r of routes){
    for(const subject of routeSubjects(r))assert.ok(filterJourneys(subject).includes(r))
    start.set('wiki3d-route-'+r.id, JSON.stringify({path:r.steps[1]}))
    assert.deepEqual(filterJourneys('','resume'),[r])
    start.set('wiki3d-route-'+r.id, JSON.stringify({path:r.steps.at(-1),done:true}))
    assert.ok(filterJourneys('', 'done').includes(r))
  }
  assert.equal(filterJourneys('','new').length,0)
  assert.deepEqual(filterJourneys('','done'),routes)
} finally {
  if(oldStore)Object.defineProperty(globalThis,'localStorage',oldStore)
  else delete globalThis.localStorage
}
console.log('Subject and progress filters OK')
