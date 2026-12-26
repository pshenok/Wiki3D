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
const {advanceBeat,beatFrame,squeezed,beatPercent,slowBeatMs,flowNote,vesselArrow,vesselLabel,vesselInView,nextBeatStop}=await import('../docs/heartbeat.js')
for(const [side,oxygen,from,to] of [['Right','oxygen-poor','body','lungs'],['Left','oxygen-rich','lungs','aorta']]){
  const filling=flowNote(side,false,false).toLowerCase()
  assert.ok(filling.includes(oxygen)&&filling.includes(from))
  assert.ok(flowNote(side,true,false).includes(to))
  assert.ok(flowNote(side,false,true).includes(oxygen))
  assert.equal(flowNote(side,true,true),flowNote(side,false,true))
}
assert.equal(slowBeatMs*squeezed,3000)
// One beat ends on the fully refilled pose even if a frame overshoots.
for(const slow of [true,false]){
  let phase=0
  const duration=slow?slowBeatMs:850
  for(let ms=0;ms<duration;ms+=97){
    phase=advanceBeat(phase,97,slow,true)
    assert.ok(Math.abs(phase-Math.min(1,(ms+97)/duration))<1e-12)
  }
  assert.equal(phase,1)
  assert.equal(advanceBeat(phase,97,slow,true),1)
  assert.ok(advanceBeat(phase,97,slow,false)<.12)
}
assert.equal(advanceBeat(0,2000,true,true),160/slowBeatMs)
assert.ok(slowBeatMs*(1-squeezed)>=3000)
for(let i=0;i<=100;i++)assert.equal(beatPercent(i/100),i)
for(let i=0;i<=1000;i++){
  const phase=i/1000,shown=beatPercent(phase)/100
  assert.equal(beatFrame(shown).out,beatFrame(phase).out)
  assert.equal(nextBeatStop(shown),nextBeatStop(phase))
  assert.ok(Math.abs(phase-shown)<.01)
}
assert.deepEqual([0,.22,.39,.4,.41,.87,1].map(nextBeatStop),[.4,.4,.4,1,1,1,.4])
for(let percent=0;percent<=100;percent++){
  const phase=percent/100
  assert.notEqual(beatFrame(phase).pulse,beatFrame(nextBeatStop(phase)).pulse)
}
const fullBeat=beatFrame(0),emptyBeat=beatFrame(squeezed)
assert.equal(fullBeat.out,false)
assert.equal(emptyBeat.out,true)
assert.ok(emptyBeat.pulse<fullBeat.pulse)
assert.deepEqual(beatFrame(1),fullBeat)
for(const [start,end] of [[0,squeezed],[squeezed,1]]){
  let previous=beatFrame(start)
  for(let i=1;i<=20;i++){
    const frame=beatFrame(start+(end-start)*i/20)
    assert.equal(frame.out,start===0)
    assert.ok(frame.out?frame.pulse<previous.pulse:frame.pulse>previous.pulse)
    if(i>1)assert.ok(frame.travel>previous.travel)
    previous=frame
  }
}
const front=[1,0,0,0,1,0,0,0,1]
const face=([x,y])=>[x*1000,-y*1000]
// Labels stay still as the flow arrow moves, clear of the camera buttons.
const beatPhone={w:320,h:267,mobile:true,scale:1000}
const vesselAnchor=[160,70]
for(const [side,x] of [['Right',119],['Left',146]]){
  const tag=vesselLabel(side,[x,65],vesselAnchor,beatPhone)
  assert.deepEqual(vesselLabel(side,[x+2,78],vesselAnchor,beatPhone),tag)
  assert.ok(side==='Right'?tag.tx>=80&&tag.tx<x-24:tag.tx<=215&&tag.tx>x+24)
  assert.equal(vesselLabel(side,[x,-1],vesselAnchor,beatPhone),null)
  assert.equal(vesselLabel(side,[x,210],[160,210],beatPhone),null)
}
assert.equal(vesselLabel('Right',[86,70],vesselAnchor,beatPhone),null)
assert.equal(vesselLabel('Left',[210,70],vesselAnchor,beatPhone),null)
for(const side of ['Right','Left']){
  const centered=([x,y])=>[160+1000*(x-.024),90-1000*(y-1.365)]
  assert.ok(vesselInView(side,centered,front,beatPhone))
  assert.ok(!vesselInView(side,centered,[...front.slice(0,8),.8],beatPhone))
  assert.ok(!vesselInView(side,face,front,beatPhone))
}
assert.equal(vesselArrow('',fullBeat,false,face,front),null)
for(const side of ['Left','Right']){
  const left=side==='Left',vessel=meshes[left?'arch':'vena_cava_superior']
  assert.equal(vesselArrow(side,fullBeat,false,face,[...front.slice(0,8),-1]),null)
  assert.equal(vesselArrow(side,fullBeat,false,()=>[0,0],front),null)
  const active=left?emptyBeat:fullBeat,idle=left?fullBeat:emptyBeat
  const arrow=vesselArrow(side,active,false,face,front)
  assert.ok(arrow.opacity>vesselArrow(side,idle,false,face,front).opacity)
  assert.ok(left?arrow.angle<0:arrow.angle>0)
  let lastY
  for(let i=1;i<=40;i++){
    const frame=beatFrame(left?squeezed*i/40:squeezed+(1-squeezed)*i/40)
    const {centre:[x,y]}=vesselArrow(side,frame,false,face,front)
    const unpulse=(v,c)=>(v+frame.pulse*c)/(1+frame.pulse)
    for(const [j,v] of [unpulse(x/1000,.024),unpulse(-y/1000,1.306)].entries())
      assert.ok(v>=vessel.min[j]&&v<=vessel.max[j])
    if(lastY!==undefined)assert.ok(left?y<lastY:y>lastY)
    lastY=y
  }
}
const heartParts=sceneParts('organs','heart')
assert.ok(heartParts.some(d=>d.name==='coronary_arteries'&&tissue(d)===5))
assert.ok(heartParts.some(d=>d.name==='heart'&&tissue(d)===7))
assert.notEqual(tissue(meshes.skull),tissue(meshes.brain))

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
