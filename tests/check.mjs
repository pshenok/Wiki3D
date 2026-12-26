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

await MeshoptDecoder.ready
const {frontPoints,frontLabels,rearLabels,markerInsets}=await import('../docs/anatomy-labels.js')
// A nearby heart target must not intercept a tap on the aorta.
{
  const aorta={x:156,y:92},heart={x:158,y:110},other={x:130,y:95}
  const markers=[aorta,heart,other]
  assert.deepEqual(markerInsets(aorta,markers),[0,0,11,7])
  assert.deepEqual(markerInsets(heart,markers),[11,0,0,6])
  assert.deepEqual(markerInsets(other,markers),[0,7,0,0])
  assert.deepEqual(markerInsets(aorta,[aorta,{x:196,y:92}]),[0,0,0,0])
}
// A translucent rib must not intercept a visible vessel, but the rib is
// still selectable in the gap beside the vessel.
{
  const {pick}=await import('../docs/renderer.js')
  const view={rot:[1,0,0,0,1,0,0,0,1],center:[0,0,0]}
  function triangle(key,z,r){
    const part=sceneParts('vessels','').find(d=>d.key===key)
    return {...part,min:[-r,-r,z],max:[r,r,z],indices:[0,1,2],
      vertices:[-r,-r,z,0,0,1,1, r,-r,z,0,0,1,1, 0,r,z,0,0,1,1]}
  }
  const ribs=triangle('ribs',.15,.2),heart=triangle('heart',.04,.1)
  const branch=triangle('arteries',.08,.03)
  for(const parts of [[ribs,branch,heart],[heart,branch,ribs]]){
    assert.equal(pick(parts,view,0,0,'vessels'),'arteries')
    assert.equal(pick(parts,view,0,.06,'vessels'),'heart')
    assert.equal(pick(parts,view,0,.12,'vessels'),'ribs')
    assert.equal(pick(parts,view,0,.25,'vessels'),'')
    assert.equal(pick(parts,view,0,0,'skeleton'),'ribs')
  }
}
const landmarks=new Set()
for(const labels of [frontLabels,rearLabels])for(const [layer,rows] of Object.entries(labels)){
  const visible=sceneParts(layer,'')
  for(const row of rows){
    const [key,side]=row
    assert.ok(articles.human[key]&&visible.some(m=>m.key===key),key)
    assert.ok(side===1||side===-1)
    if(labels===frontLabels)assert.ok(frontPoints[key],key)
    else landmarks.add([key,row[3]])
  }
}
for(const [key,point] of Object.entries(frontPoints))landmarks.add([key,point])
for(const [filename,field] of [['model','bytes'],['lite','lite']]){
  const buffer=await fs.readFile(new URL('../docs/'+filename+'.bin',import.meta.url))
  for(const [name,part] of Object.entries(meshes)){
    const [start,v,i,n,m]=part[field]
    assert.ok(start+v+i<=buffer.length,name)
    const indices=new Uint8Array(m*2)
    const raw=new Uint8Array(n*12)
    MeshoptDecoder.decodeVertexBuffer(raw,n,12,buffer.subarray(start,start+v))
    if(field==='bytes'){
      // Each label marker must be within 0.1 mm of its own mesh.
      const data=new DataView(raw.buffer)
      for(const row of landmarks){
        const [key,[x,y,z]]=row
        if(key!==part.key)continue
        for(let j=0;j<raw.length;j+=12){
          const dx=data.getInt16(j,true)/36000-x
          const dy=data.getInt16(j+2,true)/36000+.86-y
          const dz=data.getInt16(j+4,true)/36000-z
          if(dx*dx+dy*dy+dz*dz<1e-8){landmarks.delete(row);break}
        }
      }
    }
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
  }
  console.log(filename+'.bin — '+Object.keys(meshes).length+' meshes decoded')
}
assert.deepEqual([...landmarks],[],'Unmatched anatomy labels')
// Highlighting a label must leave the neighbouring tissue unchanged.
{
  const {software}=await import('../docs/software.js')
  let frame
  const engine=software({width:8,height:4,getContext:()=>({
    createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:image=>{frame=image.data.slice()}
  })})
  const tile=x=>({style:[1,'bc3543',1,0],group:'vessels',indices:[0,1,2,2,1,3],
    vertices:[x-2,-2,0,0,0,1,1, x+2,-2,0,0,0,1,1,
              x-2, 2,0,0,0,1,1, x+2, 2,0,0,0,1,1]})
  const parts=[tile(-2),tile(2)]
  const view={rot:[1,0,0,0,1,0,0,0,1],center:[0,0,0],extent:[.25,.5]}
  engine.draw(parts,view)
  const original=frame
  parts[0].hover=1
  engine.draw(parts,view)
  assert.ok(frame[2]>original[2]&&frame[1]>original[1])
  for(let i=16;i<frame.length;i+=32)assert.deepEqual(frame.slice(i,i+16),original.slice(i,i+16))
  parts[0].hover=0
  engine.draw(parts,view)
  assert.deepEqual(frame,original)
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
