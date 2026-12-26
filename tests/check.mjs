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
// Breathing illustrates a moving dome under both lungs, with a fixed airway.
const {breathingScene,domeGuide,flowGuide,bronchialTree,branchFlow,airway,airflow,expansion,phaseForExpansion,breathTransform,nextStep,previousStep,advanceBreath,breathEnd,phaseAt,timeAt,breathStage,breathingParts}=await import('../docs/breathing.js')
assert.deepEqual([0,.25,.5,.75].map(nextStep),[.25,.5,.75,0])
assert.deepEqual([.25,.5,.75,0].map(previousStep),[0,.25,.5,.75])
assert.deepEqual([.05,.42,.5,.51,.99,0].map(breathStage),[1,1,2,3,3,4])
assert.deepEqual([.05,.42,.5,.51,.99,0].map(nextStep),[.5,.5,.75,0,0,.25])
for(let ms=0;ms<12000;ms+=17){
  const phase=phaseAt(ms)
  assert.ok(Math.abs(phaseAt(timeAt(phase))-phase)<1e-10)
  if(ms>=3000&&ms<6000)assert.equal(phase,.5)
  if(ms>=9000)assert.equal(phase,0)
}
assert.equal(advanceBreath(breathEnd-10,32,true),breathEnd)
assert.equal(advanceBreath(breathEnd,32,true),breathEnd)
assert.equal(advanceBreath(breathEnd-10,32,false),breathEnd+22)
assert.equal(advanceBreath(0,1000,true),180)
assert.equal(breathStage(phaseAt(breathEnd-1)),3)
assert.equal(breathStage(phaseAt(breathEnd)),4)
assert.equal(expansion(phaseAt(breathEnd)),0)
assert.deepEqual([1500,3000,7500,9000,12000].map(phaseAt),[.25,.5,.75,0,0])
for(const start of [3000,9000]){
  const stage=breathStage(phaseAt(start))
  for(const offset of [1,1500,2999])assert.equal(breathStage(phaseAt(start+offset)),stage)
  assert.notEqual(breathStage(phaseAt(start+3001)),stage)
}
assert.equal(phaseForExpansion(0,.25),0)
assert.equal(phaseForExpansion(100,.75),.5)
for(let value=1;value<100;value++){
  const up=phaseForExpansion(value,0),down=phaseForExpansion(value,.5)
  assert.ok(up<.5&&down>.5)
  assert.ok(Math.abs(expansion(up)-value/100)<1e-10)
  assert.ok(Math.abs(expansion(up)-expansion(down))<1e-10)
  assert.equal(phaseForExpansion(value,down),down)
}
assert.equal(expansion(0),expansion(1))
assert.equal(expansion(.5),1)
const height=(key,y,phase)=>{
  const [,scale,offset]=breathTransform(key,expansion(phase))
  return y*scale+offset
}
for(const [key,fixed,moving] of [['lungs',1.435,1.20],['diaphragm',1.064,1.27]]){
  assert.ok(Math.abs(height(key,fixed,.5)-fixed)<1e-8)
  assert.ok(height(key,moving,.5)<height(key,moving,.25))
  assert.ok(height(key,moving,.25)<height(key,moving,0))
  assert.ok(Math.abs(height(key,moving,.25)-height(key,moving,.75))<1e-8)
}
assert.deepEqual(breathTransform('trachea',1),[1,1,0])
for(const key of breathingParts)assert.ok(bounds(breathingParts).size[1]>=bounds(key).size[1])

{
  const solid=breathingScene(sceneParts,false)
  const inside=breathingScene(sceneParts,true)
  const order=items=>items.map(d=>d.name).sort()
  assert.deepEqual(order(solid),order(inside))
  assert.ok(solid.every(d=>d.style[2]===1))
  assert.ok(inside.every(d=>d.key==='lungs'?d.style[2]<.2:d.style[2]===1))
  assert.equal(inside.at(-1).key,'lungs')
  assert.deepEqual(breathingScene(sceneParts,false),solid)
  assert.ok(sceneParts('organs','lungs').every(d=>d.style[2]===1))
}
for(const point of airway)point.forEach((n,i)=>assert.ok(n>=meshes.trachea.min[i]&&n<=meshes.trachea.max[i]))
for(const point of bronchialTree)point.forEach((n,i)=>assert.ok(n>=meshes.bronchi.min[i]&&n<=meshes.bronchi.max[i]))
const fork=[[0,0],[-13,12],[17,14]]
for(const phase of [.25,.75]){
  const [a,b]=branchFlow(phase,fork)
  const direction=phase===.25?1:-1
  assert.ok(Math.cos(a.angle)*direction<0&&Math.cos(b.angle)*direction>0)
  assert.ok(Math.sin(a.angle)*direction>0&&Math.sin(b.angle)*direction>0)
}
assert.deepEqual(branchFlow(.25,[[0,0],[1,24],[2,26]]),[null,null])
assert.deepEqual(branchFlow(.5,fork),[null,null])
// Follow the dome through a full breath. At equal lung sizes the
// position matches but the direction reverses.
{
  const front=([x,y])=>[200+500*x,820-500*y]
  const windpipe=phase=>flowGuide(phase,front,400,340)
  assert.deepEqual([.25,.5,.75,0].map(t=>windpipe(t).text),['Air in','No airflow','Air out','No airflow'])
  assert.deepEqual({...windpipe(.25),text:'Air out'},windpipe(.75))
  const small=([x,y])=>[160+400*x,630-400*y]
  assert.equal(flowGuide(.25,small,320,267).y,66)
  assert.equal(flowGuide(.25,small,190,267),null)
  assert.equal(flowGuide(.25,small,320,110),null)
  assert.equal(flowGuide(.25,()=>[160,100],320,267),null)
  const guide=phase=>domeGuide(phase,front,400,340)
  const start=guide(0),low=guide(.5)
  assert.equal(start.rest,start.y)
  assert.equal(low.rest,start.y)
  assert.ok(low.y>start.y)
  assert.equal(low.direction,'')
  assert.equal(start.direction,'')
  for(let i=1;i<50;i++){
    const down=guide(i/100),up=guide(1-i/100)
    assert.ok(Math.abs(down.y-up.y)<1e-8)
    assert.ok(down.y>guide((i-1)/100).y)
    assert.equal(down.direction,'↓')
    assert.equal(up.direction,'↑')
  }
  assert.equal(domeGuide(.25,front,140,340),null)
  assert.equal(domeGuide(.25,front,400,140),null)
}
const wind=phase=>airflow(phase,[20,20],[20,100])
assert.equal(wind(0),null)
assert.equal(wind(.5),null)
assert.ok(wind(.125).y<wind(.375).y)
assert.ok(wind(.625).y>wind(.875).y)
assert.ok(Math.sin(wind(.25).angle)>0&&Math.sin(wind(.75).angle)<0)
assert.equal(airflow(.25,[0,0],[0,5]),null)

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
