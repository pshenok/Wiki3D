import {sharedSpineCloseup,spineAt,spineTurnRadius,fitSpineTurn} from '../docs/anatomy-detail.js'
import {elbowScene,elbow} from '../docs/elbow.js'
import {ankleScene,ankle} from '../docs/ankle.js'
import {bowelStudy,bowelOpacity,bowelLandmark} from '../docs/anatomy-detail.js'
import {wristScene} from '../docs/wrist.js'
import {wrist} from '../docs/hinge.js'
import {kneeScene,knee} from '../docs/knee-motion.js'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {checkJawMesh,checkLimbMuscle,checkSwallowMesh} from './anatomy-motion.mjs'
import {sections, database, urlFor, bridges} from '../docs/sections.js'
import {mergeLocale} from '../docs/locale.js'
import {rounds,subdivide,splitEdge} from '../docs/anatomy-surface.js'
import {meshes} from '../docs/model.js'
import {male,female,prostateBytes} from '../docs/reference-data.js'
import {motionGeometry,decodeParts,referenceFor,bounds,articleLayer,sceneParts,surfacePoint} from '../docs/renderer.js'
import {Ray,Vector3} from '../docs/lib/three.module.min.js'
import {MeshoptDecoder} from '../docs/lib/meshopt.js'
import {matchingLobe,pickLobe,highlightLobe,lobeCenter,lungViewport,studySuffix,sharedStudy,sharedBody,pelvicOrgans,pairedContext,pairedArticles,detailView,spineRegions,vesselRegions,heartbeat} from '../docs/anatomy-detail.js'
import {urineFrame,urinePoint,urineTime} from '../docs/urinary-flow.js'
import {projectedUrineTrail,urineArrowScale,ureterInset,ureterWave,urineStep,urinePercent,urineDirection,urineSqueeze,urineLabel,urineTrail,urineZoomLimit,urineZoomStep,urineZoomOrigin,urinePan,urineStartFits,sharedUrinaryBody,urinaryBodySuffix} from '../docs/urinary-flow.js'
import {organLessons,sharedLesson} from '../docs/anatomy-motion.js'
import {matches,motionMatches} from '../docs/library.js'
import {featured} from '../docs/topics.js'
import {paths} from '../docs/icons.js'
import {ui,articles} from '../docs/locale.js'

{
  const root=await fs.mkdtemp(join(tmpdir(),'wiki3d-bridges-'))
  try{
    const source=await fs.readFile(new URL('../docs/sections.js',import.meta.url),'utf8')
    const locale='export const ui={human:{},cell:{}}, articles={human:{heart:{related:[]}},cell:{nucleus:{related:[]}}}, languages={}, language="en"'
    async function loadBridge(name,a,b){
      const dir=join(root,name)
      await fs.mkdir(dir)
      await Promise.all([
        fs.writeFile(join(dir,'package.json'),'{"type":"module"}'),
        fs.writeFile(join(dir,'sections.js'),source),
        fs.writeFile(join(dir,'locale.js'),locale),
        fs.writeFile(join(dir,'topics.js'),'export const topics={human:["life","Heart","#000"],cell:["life","Cell","#000"]}, bridges='+JSON.stringify([[a,b]])),
      ])
      return import(pathToFileURL(join(dir,'sections.js')).href)
    }
    for(const [label,a,b,missing] of [
      ['first','human/haert','cell/nucleus','human/haert'],
      ['second','human/heart','cell/nucleuz','cell/nucleuz'],
    ]){
      await assert.rejects(loadBridge(label,a,b),{message:`Cannot link "${a}" and "${b}": article "${missing}" does not exist.`},
        'bridge diagnostic must name the missing endpoint and its partner')
    }
    const {database: fixture}=await loadBridge('valid','human/heart','cell/nucleus')
    assert.deepEqual(fixture['human/heart'].links,['cell/nucleus'])
    assert.deepEqual(fixture['cell/nucleus'].links,['human/heart'])
  }finally{
    await fs.rm(root,{recursive:true,force:true})
  }
}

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
const octopusResults = matches('octopuses', '', 'topics').slice(0, 20)
assert.ok(
  octopusResults.some(result => result.path === 'octopus'),
  'Searching for octopuses should find the octopus model on the first page'
)
for(const [term,target] of [['teeth','tooth'],['leaves','leaf'],['What are octopuses?','octopus']]){
  assert.equal(matches(term,'','topics')[0]?.path,target,term)
}
assert.equal(matches('teeth','','articles')[0]?.path,'zipper/teeth')
for(const [term,id] of [['artery','arteries'],['ovary','ovaries'],['bronchus','bronchi'],
  ['lung','lungs'],['kidney','kidneys'],['rib','ribs'],['vein','veins'],['hearts','heart'],['skulls','skull']]){
  assert.equal(matches(term,'human')[0]?.path,'human/'+id,term)
  assert.equal(matches('my '+term)[0]?.path,'human/'+id,term)
}
for(const [term,id] of [['hands','hands'],['feet','feet'],['bladder','bladder'],['jaw','mandible']]){
  assert.equal(matches(term,'human')[0]?.path,'human/'+id,term)
  assert.equal(matches('my '+term)[0]?.path,'human/'+id,term)
}
assert.deepEqual(matches('my intestines').slice(0,2).map(r=>r.path).sort(),['human/colon','human/small'])
for(const [term,ids] of [
  ['arms',['forearm','upperarm']],['legs',['calf','shin','thigh']],
  ['lower arms',['forearm']],['upper leg',['thigh']],['lower legs',['calf','shin']],
  ['calves',['calf']],['calf muscles',['calf']],['toes',['feet']],['fingers',['hands']]
]){
  for(const rows of [matches(term,'human'),matches('Where are my '+term+'?')]){
    assert.deepEqual(rows.slice(0,ids.length).map(r=>r.path).sort(),ids.map(id=>'human/'+id),term)
  }
}
for(const term of ['arms','legs','toes','fingers'])assert.notEqual(matches(term)[0]?.k,'human')
assert.equal(matches('calves')[0]?.path,'human/calf')
assert.ok(matches('feet')[0].k!=='human')
assert.equal(matches('What is my ovary?')[0]?.path,'human/ovaries')
assert.equal(matches('ovary')[0]?.path,'flower/ovary')
assert.equal(matches('my ears')[0]?.path,'ear')
assert.equal(matches('my heart')[0]?.path,'human/heart')
for(const [term,id] of [
  ['Where is my heart?','heart'],['Where are my kidneys located?','kidneys'],
  ['Where’s my stomach?','stomach'],['Where is the small intestine?','small'],
  ['Where are your ribs?','ribs'],['Where is my spine?','spine']
]){
  for(const scope of ['','human']){
    const first=matches(term,scope)[0]
    assert.equal(first?.path,'human/'+id,term)
    assert.equal(first.locate,true)
  }
}
assert.ok(!matches('Where are your ribs?').some(row=>row.k!=='human'&&row.locate))
assert.ok(!matches('my heart')[0].locate)
assert.equal(matches('kidney')[0]?.path,'kidney')
for(const [term,target] of [
  ['How does my heart work?', 'human/heart'],['How do our lungs work?', 'human/lungs'],
  ['How do my eyes work?', 'eye'],['How do your ears work?', 'ear'],
  ['How does my body work?', 'human'],['What’s a black hole?', 'blackhole'],
  ["What's a rainbow?", 'rainbow'],['How do airplanes work?', 'airplane'],['What are solar eclipses?', 'eclipse'],
  ['volcanoes','volcano'],['galaxies','galaxy'],['black holes','blackhole'],
  ['How do pulleys work?', 'pulley'],['canal locks','lockchamber'],
  ['How do gears work?', 'gears'],['How do lungs work?', 'human/lungs']
]){
  assert.equal(matches(term)[0]?.path,target,term)
}
for(const [query,term] of [
  ['How does a canal lock work?', 'canal lock'],['What is a solar eclipse?', 'solar eclipse'],
  ['How do gears work?', 'gears'],['What are moon phases?', 'moon phases'],
  ['“Moon   phases”', 'moon phases'],['T. rex', 't rex'],['CO₂?', 'CO2'],['p‑n junction', 'p-n junction']
]){
  assert.deepEqual(matches(query).map(r=>r.path),matches(term).map(r=>r.path),query)
}
for(const [query,key] of [['heartbeat','heart'],['blood circulation','heart'],['diaphragm movement','lungs'],['inhale','lungs'],['ureters','kidneys'],['urine flow','kidneys']]){
  const results=motionMatches(query,organLessons)
  assert.equal(results.length,1,query)
  assert.equal(organLessons[results[0].motion].article,key)
  assert.ok(articles.human[key])
}
const lessons=[{label:'Move jaw',terms:'mouth mandible'},{label:'Bend elbow',terms:'forearm flexion'}]
assert.deepEqual(motionMatches(' animation ',lessons).map(d=>d.motion),[0,1])
assert.deepEqual(motionMatches('ELBOW be',lessons).map(d=>d.motion),[1])
assert.deepEqual(motionMatches('mouth movement',lessons).map(d=>d.motion),[0])
assert.equal(motionMatches('3D animations',lessons).length,2)
for(const query of ['','a','an','arm','jaw flexion'])assert.deepEqual(motionMatches(query,lessons),[])
const firstBridgeEntry=new Map()
for(const [index,[a,b]] of bridges.entries()){
  const pair=[a,b].sort().join('|')
  const firstEntry=firstBridgeEntry.get(pair)
  const entry=index+1
  if(firstEntry!==undefined){
    assert.fail(`Duplicate cross-topic link: ${a} ↔ ${b} (entries ${firstEntry} and ${entry} in docs/topics.js)`)
  }
  firstBridgeEntry.set(pair,entry)
}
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

// The center between shoulder blades belongs to neither of them.
// A nearby background structure must not capture the article locator.
{
  const part=(key,x)=>({key,vertices:new Float32Array([x,1,0,0,1,0,1,x,2,0,0,1,0,1])})
  const parts=[part('scapula',-.1),part('spine',0),part('scapula',.1)]
  for(const side of [-1,1]){
    const point=surfacePoint(parts,'scapula',[side*.01,1.9,0])
    assert.deepEqual(point,new Float32Array([side*.1,2,0]))
  }
  assert.equal(surfacePoint([{key:'scapula'}],'scapula'),undefined)
  for(const side of [-1,1]){
    const x=.12*side,edge=.10*side
    const cap={key:'patella',min:[x-.02,.49,.02],max:[x+.02,.53,.04],
      vertices:new Float32Array([edge,.51,.03,0,0,1,1,x,.51,.04,0,0,1,1,x,.51,.02,0,0,-1,1])}
    assert.deepEqual(surfacePoint([cap],'patella'),new Float32Array([x,.51,.04]))
    assert.deepEqual(surfacePoint([cap],'patella',[edge,.51,.03]),new Float32Array([edge,.51,.03]))
  }
}

// Lower teeth belong to the skull mesh. Show the jaw that supports them
// in the skull close-up without changing the standalone mandible article.
// Breathing illustrates a moving dome under both lungs, with a fixed airway.
const {expansionPercent,comparisonLabel,compareBreath,breathPosition,breathingScene,domeGuide,flowGuide,bronchialTree,branchFlow,airflowOpacity,airway,airwayZoomOrigin,airflow,expansion,phaseForExpansion,breathTransform,nextStep,previousStep,advanceBreath,breathEnd,phaseAt,timeAt,breathStage,breathingParts}=await import('../docs/breathing.js')
assert.deepEqual([0,.25,.5,.75].map(nextStep),[.25,.5,.75,0])
assert.deepEqual([.25,.5,.75,0].map(previousStep),[0,.25,.5,.75])
for(const phase of [0,.001,.499,.5,.501,.999]){
  assert.equal(comparisonLabel(phase),'Compare halfway')
  assert.equal(compareBreath(phase,false),.25)
  assert.equal(compareBreath(phase,true),.75)
}
// Switching direction at a chosen expansion keeps the same readout.
for(let percent=1;percent<100;percent++){
  const inhale=phaseForExpansion(percent,0)
  const exhale=compareBreath(inhale,true)
  assert.equal(comparisonLabel(inhale),'Compare at '+percent+'% expansion')
  assert.equal(comparisonLabel(exhale),comparisonLabel(inhale))
}
for(let i=1;i<50;i++){
  const phase=i/100
  for(const start of [phase,1-phase]){
    const inward=compareBreath(start,false),outward=compareBreath(start,true)
    assert.ok(inward<.5&&outward>.5)
    assert.ok(Math.abs(expansion(start)-expansion(inward))<1e-12)
    assert.ok(Math.abs(expansion(start)-expansion(outward))<1e-12)
  }
}
for(const key of breathingParts)for(const branches of [false,true]){
  for(let i=0;i<1000;i++){
    const phase=i/1000
    const {percent,suffix}=breathPosition(phase,branches)
    assert.equal(expansionPercent(phase),percent)
    if(percent>0&&percent<100){
      assert.equal(expansionPercent(1-phase),percent)
      assert.equal(phaseForExpansion(percent,phase),phase)
      assert.notEqual(breathStage(phase),breathStage(1-phase))
      assert.ok(Math.abs(expansion(phase)-expansion(1-phase))<1e-12)
    }
    const saved=sharedLesson('#'+key+'@'+percent+suffix,key)
    assert.equal(saved.once,false)
    assert.equal(saved.branches,branches)
    assert.equal(saved.guided,true)
    const plain=breathPosition(phase,branches,false)
    assert.deepEqual(sharedLesson('#'+key+'@'+plain.percent+plain.suffix,key),{...saved,guided:false})
    const single=breathPosition(phase,branches,false,true,timeAt(phase))
    assert.deepEqual(sharedLesson('#'+key+'@'+single.percent+single.suffix,key),{...saved,guided:false,once:true})
    const restored=phaseForExpansion(saved.percent,saved.exhaling ? .5 : 0)
    assert.equal(breathStage(restored),breathStage(phase))
    assert.ok(Math.abs(expansion(restored)-expansion(phase))<.011)
  }
}
for(const starting of [true,false]){
  const rest=starting?previousStep(.25):nextStep(.75)
  const elapsed=timeAt(rest,{once:true,starting})
  assert.equal(elapsed,starting?0:breathEnd)
  assert.equal(breathPosition(rest,false,true,true,elapsed).suffix,starting?'-in-once':'-out-once')
  assert.equal(timeAt(rest,{once:false,starting}),0)
  assert.equal(timeAt(.75,{once:true,starting}),7500)
}
assert.equal(previousStep(0,{starting:true}),null)
assert.equal(previousStep(0,{starting:false}),.75)
assert.equal(nextStep(0),.25)
assert.equal(breathPosition(0,false,true,true,0).suffix,'-in-once')
assert.equal(breathPosition(0,false,true,true,breathEnd).suffix,'-out-once')
for(const key of ['kidneys','bladder']){
  assert.deepEqual(sharedLesson('#'+key+'@urinary',key),{still:true})
  assert.equal(sharedLesson('#'+key+'@urinary-flow',key),null)
  assert.equal(sharedLesson('#'+key+'@urinary',key==='kidneys'?'bladder':'kidneys'),null)
  for(let percent=0;percent<=100;percent++){
    assert.deepEqual(sharedLesson('#'+key+'@'+percent+'-flow',key),{percent})
  }
}
for(const side of ['','Left','Right']){
  const suffix=side?'-'+side.toLowerCase():''
  for(const slow of [true,false])for(const once of [true,false]){
    const hash='#heart@40-beat'+suffix+(once?'-once':'')+(slow?'':'-normal')
    assert.deepEqual(sharedLesson(hash,'heart'),{percent:40,side,once,slow})
  }
}
for(const hash of ['#heart@40-beat-normal-normal','#heart@40-beat-normal-once','#lungs@40-beat-normal']){
  assert.equal(sharedLesson(hash,hash.slice(1,6)),null)
}
for(let percent=0;percent<=100;percent++){
  assert.deepEqual(sharedLesson('#lungs@'+percent+'-beat','lungs'),{percent,withHeart:true})
  assert.deepEqual(sharedLesson('#lungs@'+percent+'-beat@heart','lungs'),{percent,withHeart:true})
  for(const sex of ['male','female']){
    const expected={percent,withHeart:true,sex}
    const beat='#lungs@'+percent+'-beat'
    assert.deepEqual(sharedLesson(beat+'-'+sex,'lungs'),expected)
    assert.deepEqual(sharedLesson(beat+'@body-'+sex+'-both','lungs'),expected)
  }
}
for(const hash of ['#lungs@40-beat-plain','#lungs@40-beat-once','#lungs@40-beat-left','#bronchi@40-beat','#heart','#heart@40-beat-once-once','#lungs@50-in-once-plain','#kidneys@50-flow-once','#heart@urinary','#heart@40','#heart@10-beat-lungs','#heart@01-beat','#lungs@101-out',
  '#lungs@60-in-left','#heart@40-beat-plain','#lungs@50-out-plain-plain','#kidneys@50-flow-plain','#lungs@50-out-airways-more','#kidneys@50-flow-','#bladder@100-beat','#hands@25-flow']){
  assert.equal(sharedLesson(hash,hash.slice(1).split('@')[0]),null)
}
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
  for(const part of [...solid,...inside]){
    assert.equal(part.surfaceKey,'breathing')
    assert.equal(rounds(part),{lungs:0,diaphragm:1,trachea:2,bronchi:2}[part.key])
    if(part.key==='lungs'){
      assert.equal(rounds(part,{extent:[5,6]}),0)
      assert.equal(rounds(part,{extent:[8,10],breathing:true}),0)
      assert.equal(rounds(part,{extent:[8,10]}),part.cutaway?0:1)
    }
  }
  for(const key of breathingParts)assert.ok(sceneParts('organs',key).every(d=>!d.surfaceKey))
  assert.ok(solid.every(d=>d.style[2]===1))
  assert.ok(inside.every(d=>d.key==='lungs'?d.cutaway&&d.style[2]<.2:d.style[2]===1))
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
// Keep both branches legible at the start of inhalation and end of exhalation.
for(const phase of [.1,.9]){
  const [a,b]=branchFlow(phase,fork)
  assert.ok(a.opacity>.95&&b.opacity>.95)
  assert.ok(b.x-a.x>(a.size+b.size)/2)
  assert.ok(a.y>0&&a.y<branchFlow(.25,fork)[0].y)
}
assert.deepEqual(branchFlow(.25,[[0,0],[1,24],[2,26]]),[null,null])
assert.deepEqual(branchFlow(.5,fork),[null,null])
// Follow the dome through a full breath. At equal lung sizes the
// position matches but the direction reverses.
{
  const front=([x,y])=>[200+500*x,820-500*y]
  const centre=airwayZoomOrigin('trachea',front,400,340)
  for(const phase of [.25,.75]){
    const arrow=airflow(phase,...airway.map(front))
    assert.ok(Math.hypot(centre[0]-arrow.x,centre[1]-arrow.y)<1e-8)
  }
  assert.deepEqual(airwayZoomOrigin('bronchi',front,400,340),front(airway[1]))
  assert.deepEqual(airwayZoomOrigin('bronchi',()=>[-1,90],400,340),[])
  assert.deepEqual(airwayZoomOrigin('lungs',front,400,340),[])
  assert.deepEqual(airwayZoomOrigin('diaphragm',()=>[160,341],400,340),[])
  const anchor=airwayZoomOrigin('diaphragm',front,400,340)
  const close=p=>front(p).map((v,i)=>anchor[i]+6*(v-anchor[i]))
  const high=domeGuide(0,close,400,340),bottom=domeGuide(.5,close,400,340)
  assert.ok(high&&bottom)
  assert.ok(Math.abs((high.y+bottom.y)/2-anchor[1])<1e-9)
  assert.deepEqual(airwayZoomOrigin('diaphragm',close,400,340),anchor)
  const windpipe=phase=>flowGuide(phase,front,400,340)
  assert.deepEqual([.25,.5,.75,0].map(t=>windpipe(t).text),['Air in','No airflow','Air out','No airflow'])
  assert.deepEqual({...windpipe(.25),text:'Air out'},windpipe(.75))
  const small=([x,y])=>[160+400*x,630-400*y]
  assert.equal(flowGuide(.25,small,320,267).y,66)
  const upright=p=>p===airway[0]?[151,15]:[152,35]
  for(const [phase,text] of [[0,'No airflow'],[.25,'Air in'],[.75,'Air out']]){
    const tag=flowGuide(phase,upright,300,166,false,0,120)
    assert.equal(tag.text,text)
    assert.ok(tag.right&&tag.left>152&&tag.left+tag.width+66<=248)
    assert.equal(tag.y,25)
  }
  assert.equal(flowGuide(.25,upright,300,166,false,0,145),null)
  // A slightly taller viewport still has too little space to angle
  // the leader over the resting diaphragm caption on a 300px phone.
  const narrowTube=p=>p===airway[0]?[151.4,38]:[153,68]
  assert.ok(flowGuide(.25,narrowTube,300,257,false,0,81).right)
  assert.equal(flowGuide(.25,narrowTube,290,257,false,0,81),null)
  const cropped=p=>p===airway[0]?[150,-12]:p===airway[1]?[170,54]:[84,21]
  for(const phase of [0,.25,.5,.75]){
    const tag=flowGuide(phase,cropped,320,267)
    assert.equal(tag.y,66)
    assert.equal(tag.y-tag.lift,50)
    assert.ok(Math.abs(tag.left+tag.width+16-(150+20*62/66))<1e-6)
  }
  assert.equal(flowGuide(.25,p=>[160,p===airway[0]?-20:30],320,267),null)
  assert.equal(flowGuide(.25,small,190,267),null)
  assert.equal(flowGuide(.25,small,320,110),null)
  assert.equal(flowGuide(.25,()=>[160,100],320,267),null)
  // On desktop the zoom toolbar sits to the left of the magnified lungs.
  const magnified=([x,y])=>[402+2300*x,3350-2300*y]
  const enlarged=domeGuide(.5,magnified,804,724,false,90)
  assert.ok(enlarged.restLabel&&enlarged.edge>=194)
  assert.ok(flowGuide(.25,magnified,804,724,false,90).left>=194)
  // When there is no room beside the trachea, use the free space
  // above it without covering Overview or a magnified airway.
  const narrow=([x,y])=>[108+400*x,650-400*y]
  for(const phase of [0,.25,.5,.75]){
    const tag=flowGuide(phase,narrow,167,272,true,0,115)
    assert.ok(tag.above&&tag.left>=119&&tag.left+tag.width<=163)
    assert.equal(tag.text,windpipe(phase).text)
  }
  assert.equal(flowGuide(.25,narrow,167,272,true,0,120),null)
  assert.equal(flowGuide(.25,p=>[108,p===airway[0]?35:80],167,272,true,0,115),null)
  // At 780 × 320 the article leaves 410 px and the tools take 65 px.
  // Keep the full diaphragm guide on the right throughout the breath.
  for(const phase of [0,.25,.5,.75]){
    const project=([x,y])=>[196+406*x,640-406*y]
    const dome=domeGuide(phase,project,410,272,false,65)
    assert.ok(dome.edge>=dome.x+30&&dome.edge+87<=410)
    assert.equal(dome.direction,phase===.25?'↓':phase===.75?'↑':'')
  }
  // In landscape, place both labels on the side without zoom controls.
  for(const w of [250,295,333,395]){
    const landscape=([x,y])=>[w/2+400*x,630-400*y]
    for(const phase of [0,.25,.5,.75]){
      const dome=domeGuide(phase,landscape,w,272,true)
      const wind=flowGuide(phase,landscape,w,272,true)
      assert.ok(dome.edge>=dome.x+30&&dome.edge+87<=w)
      assert.ok(wind.left>w/2&&wind.left+wind.width+75<=w)
      assert.ok(wind.y<dome.rest)
      assert.equal(wind.text,windpipe(phase).text)
    }
  }
  for(const w of [167,187,208]){
    const project=([x,y])=>[w/2+22+400*x,640-400*y]
    const inhale=domeGuide(.25,project,w,272,true)
    const exhale=domeGuide(.75,project,w,272,true)
    assert.ok(inhale.compact&&!inhale.restLabel)
    assert.ok(inhale.edge<=w-23&&inhale.edge>=inhale.x+30)
    assert.equal(inhale.direction,'↓')
    assert.equal(exhale.direction,'↑')
    assert.ok(Math.abs(inhale.y-exhale.y)<1e-8)
    assert.equal(domeGuide(.5,project,w,272,true).direction,'')
    assert.equal(domeGuide(.25,()=>[40,130],w,272,true),null)
    assert.equal(domeGuide(.25,()=>[98,212],w,272,true),null)
  }
  const guide=phase=>domeGuide(phase,front,400,340)
  const start=guide(0),low=guide(.5)
  assert.equal(start.restLabel,false)
  assert.equal(low.restLabel,true)
  assert.equal(start.rest,start.y)
  assert.equal(low.rest,start.y)
  assert.ok(low.y>start.y)
  assert.equal(low.direction,'')
  assert.equal(start.direction,'')
  for(let i=1;i<50;i++){
    const down=guide(i/100),up=guide(1-i/100)
    assert.ok(Math.abs(down.y-up.y)<1e-8)
    assert.ok(down.y>guide((i-1)/100).y)
    assert.equal(down.restLabel,up.restLabel)
    if(down.restLabel)assert.ok(down.y-down.rest+down.lift>=21)
    assert.equal(down.direction,'↓')
    assert.equal(up.direction,'↑')
  }
  assert.equal(domeGuide(.25,front,140,340),null)
  assert.equal(domeGuide(.25,front,400,140),null)
}
// At high zoom Overview can cover just one of the bronchial arrows.
const obstacles=[[6,6,115,43],[6,84,45,198]]
const visibleFlow=(x,y)=>airflowOpacity({x,y,size:28,opacity:.8},obstacles)
assert.equal(visibleFlow(109,35),0)
assert.equal(visibleFlow(186,32),.8)
assert.equal(visibleFlow(115,60),.4)
assert.equal(visibleFlow(40,120),0)
assert.equal(visibleFlow(65,120),.8)
// Moving one branch out of the frame must leave the opposite arrow intact.
for(const width of [167,390,804])for(const size of [12,20,28]){
  const opacity=x=>airflowOpacity({x,y:180,size,opacity:.8},[],width)
  for(const edge of [d=>d,d=>width-d]){
    assert.equal(opacity(edge(-2)),0)
    assert.equal(opacity(edge(size/2)),0)
    assert.equal(opacity(edge(size/2+3)),.4)
    assert.equal(opacity(edge(size/2+6)),.8)
    assert.equal(opacity(edge(60)),.8)
  }
}
const wind=phase=>airflow(phase,[20,20],[20,100])
assert.equal(wind(0),null)
assert.equal(wind(.5),null)
assert.ok(wind(.125).y<wind(.375).y)
assert.ok(wind(.625).y>wind(.875).y)
assert.ok(Math.sin(wind(.25).angle)>0&&Math.sin(wind(.75).angle)<0)
assert.equal(airflow(.25,[0,0],[0,5]),null)
// The visible segment must stay on the same tilted tube in both directions.
for(const phase of [.08,.25,.42,.58,.75,.92]){
  const point=airflow(phase,[10,-100],[160,200],20,120)
  assert.ok(point.y>=14&&point.y<=106)
  assert.ok(Math.abs(point.x-(60+point.y/2))<1e-8)
  assert.equal(Math.sin(point.angle)>0,phase<.5)
  assert.deepEqual(airflow(phase,[20,20],[20,100],20,120),wind(phase))
}
assert.equal(airflow(.25,[0,-80],[0,0],20,120),null)
assert.deepEqual(branchFlow(.25,[[50,130],[10,180],[90,180]],120),[null,null])

const {structureContext}=await import('../docs/anatomy-detail.js')
const skullParts=sceneParts('skeleton','skull')
assert.deepEqual(skullParts.map(d=>d.name).sort(),['mandible','skull','teeth'])
assert.deepEqual(sceneParts('skeleton','mandible').map(d=>d.name),['mandible'])
const skullBounds=bounds('skull')
for(const part of skullParts)for(let i=0;i<3;i++){
  const extent=skullBounds.size[i]/2+1e-6
  assert.ok(part.min[i]>=skullBounds.mid[i]-extent&&part.max[i]<=skullBounds.mid[i]+extent)
}
{
  const original=skullParts.map(d=>d.style.slice())
  const whole=detailView(skullParts,'skull','',false)
  assert.equal(new Set(whole.parts.map(d=>d.style[1])).size,3)
  const context=sceneParts('skeleton','skull',true)
  const styles=context.map(d=>d.style.slice())
  assert.equal(structureContext(context,'skull',''),null)
  for(const name of ['jaws','teeth']){
    const {parts}=detailView(skullParts,'skull',name,false)
    assert.deepEqual(parts.map(d=>d.name).sort(),name==='jaws'?['mandible','teeth']:['teeth'])
    for(const part of parts)assert.deepEqual(part.style,whole.parts.find(d=>d.name===part.name).style)
    assert.ok(bounds('skull',parts).size[1]<skullBounds.size[1]/2)
    const located=structureContext(context,'skull',name)
    assert.deepEqual(located.selected.map(d=>d.name),parts.map(d=>d.name))
    for(const part of parts)assert.deepEqual(located.parts.find(d=>d.name===part.name).style,part.style)
    assert.equal(located.parts.length,context.length)
    assert.deepEqual(context.map(d=>d.style),styles)
    for(const sex of ['male','female']){
      const source=sceneParts('skeleton','skull',true,sex)
      const study=structureContext(source,'skull',name)
      const painted=study.parts.filter(d=>d.paintedBone)
      assert.deepEqual(painted.map(d=>d.name).sort(),['mandible','skull','teeth'])
      for(const d of painted){
        const selected=parts.find(p=>p.name===d.name)
        assert.equal(d.style[1],selected?.style[1]??'738595')
      }
      assert.ok(!source.some(d=>d.paintedBone))
    }
    const body=detailView(context,'skull',name,true)
    assert.equal(body.parts,context)
    assert.equal(body.selection,'')
  }
  assert.deepEqual(skullParts.map(d=>d.style),original)
}
{
  const source=sceneParts('skeleton','spine')
  const original=source.map(d=>d.style.slice())
  const context=sceneParts('skeleton','spine',true)
  const styles=context.map(d=>d.style.slice())
  assert.equal(structureContext(context,'spine',''),null)
  const whole=detailView(source,'spine','',false)
  assert.deepEqual(whole.parts.map(d=>d.name),source.map(d=>d.name))
  assert.equal(new Set(whole.parts.map(d=>d.style[1])).size,3)
  assert.ok(!whole.parts.some(rounds))
  for(const sex of ['female','male']){
    assert.deepEqual(sharedSpineCloseup('#spine@'+sex),{sex,selection:''})
    const closeup=sceneParts('skeleton','spine',false,sex)
    const body=sceneParts('skeleton','spine',true,sex)
    const all=detailView(body,'spine','',true).parts
    const painted=all.filter(d=>d.paintedBone)
    assert.equal(painted.length,3)
    for(const region of Object.keys(spineRegions)){
      const link='#spine'+studySuffix('spine',region,sex)
      assert.equal(link,'#spine@body-'+sex+'-'+region)
      assert.deepEqual(sharedBody(link,'spine'),{sex,selection:region})
      const bone=painted.find(d=>d.name==='spine_'+region)
      assert.equal(bone.style[1],spineRegions[region])
      assert.equal(bone.vertices,body.find(d=>d.name===bone.name).vertices)
      assert.equal(!!bone.referenceGeo,sex==='female')
      assert.deepEqual(sharedSpineCloseup('#spine@'+sex+'-'+region),{sex,selection:region})
      const [isolated]=detailView(closeup,'spine',region,false).parts
      assert.equal(isolated.vertices,bone.vertices)
      assert.equal(isolated.indices,bone.indices)
      assert.equal(rounds(isolated),1)
    }
    assert.ok(body.every(d=>!d.paintedBone))
  }
  for(const hash of ['#spine@female-legs','#spine@male-lumbar-extra','#spine@body-female','#spine@cervical']){
    assert.equal(sharedSpineCloseup(hash),undefined)
  }
  assert.equal(sharedBody('#spine@body-female-legs','spine'),undefined)
  assert.equal(sharedBody('#spine@body-male-lumbar-extra','spine'),undefined)
  const overview=detailView(context,'spine','',true).parts
  assert.deepEqual(overview.filter(d=>d.paintedBone).map(d=>d.style),whole.parts.map(d=>d.style))
  assert.ok(overview.every((d,i)=>d.key==='spine'?!d.surfaceKey:d===context[i]))
  assert.ok(!context.some(d=>d.paintedBone))
  assert.ok(!context.some(d=>d.surfaceKey==='spine'))
  let previous=Infinity
  for(const region of ['cervical','thoracic','lumbar']){
    const {parts}=detailView(source,'spine',region,false)
    assert.deepEqual(parts.map(d=>d.name),['spine_'+region])
    assert.equal(parts[0].style[1],spineRegions[region])
    assert.ok(parts[0].paintedBone)
    assert.equal(rounds(parts[0]),1)
    assert.deepEqual(parts[0].style,whole.parts.find(d=>d.name===parts[0].name).style)
    const frame=bounds('spine',parts)
    assert.ok(frame.mid[1]<previous && frame.size[1]<bounds('spine').size[1])
    previous=frame.mid[1]
    const located=structureContext(context,'spine',region)
    assert.deepEqual(located.selected.map(d=>d.name),[parts[0].name])
    assert.equal(located.parts.length,context.length)
    assert.deepEqual(located.parts.filter(d=>d.style[1]===spineRegions[region]).map(d=>d.name),[parts[0].name])
    assert.deepEqual(located.parts.filter(d=>d.paintedBone).map(d=>d.name),[parts[0].name])
    assert.deepEqual(bounds('spine',located.selected).mid,frame.mid)
    assert.deepEqual(context.map(d=>d.style),styles)
    const body=detailView(context,'spine',region,true)
    assert.equal(body.parts,context)
    assert.equal(body.selection,'')
  }
  assert.deepEqual(source.map(d=>d.style),original)
}
{
  const phase=heartbeat()
  assert.equal(phase(0,0),null)
  assert.equal(phase(100,1),0)
  assert.equal(phase(),0)
  const full=phase(200,1)
  assert.ok(Math.abs(full-100/850)<1e-10)
  assert.equal(phase(450,0),full)
  assert.equal(phase(9000,0),full)
  assert.equal(phase(9100,.25),full)
  assert.ok(Math.abs(phase(9200,.25)-full*1.25)<1e-10)
  assert.ok(Math.abs(phase(13300,.25)-full*1.25-40/850)<1e-10)
}
{
  const source=sceneParts('organs','brain')
  const whole=detailView(source,'brain','',false).parts
  assert.deepEqual(whole.map(d=>d.name).sort(),['brain','brainstem','cerebellum'])
  for(const name of ['brainstem','cerebellum']){
    const {parts}=detailView(source,'brain',name,false)
    assert.deepEqual(parts.map(d=>d.name),[name])
    assert.deepEqual(parts[0].style,whole.find(d=>d.name===name).style)
    assert.ok(bounds('brain',parts).size[1]<bounds('brain').size[1])
  }
  const {skullLayer,skullTarget,sharedSkull}=await import('../docs/anatomy-detail.js')
  const skull=detailView(source,'brain','skull',false).parts
  assert.deepEqual(skull.slice(0,3),whole)
  assert.ok(skull.every(d=>(d.surfaceKey??d.key)==='brain'))
  assert.deepEqual(skull.filter(rounds),whole)
  assert.ok(skullParts.every(d=>!d.surfaceKey))
  assert.deepEqual(skull.slice(3).map(d=>d.name).sort(),['mandible','skull','teeth'])
  assert.ok(skull.slice(3).every(d=>d.cutaway&&d.style[2]>0&&d.style[2]<.5&&d.style[3]>0))
  const context=sceneParts('organs','brain',true)
  const body=detailView(context,'brain','skull',true)
  assert.equal(body.selection,'')
  assert.equal(structureContext(body.parts,'brain',''),null)
  const original=body.parts.map(d=>d.style.slice())
  const enclosed=structureContext(body.parts,'brain','skull').parts
  assert.deepEqual(enclosed.slice(0,3).map(d=>d.name).sort(),['brain','brainstem','cerebellum'])
  assert.ok(enclosed.slice(0,3).every(d=>d.style[2]===1))
  assert.deepEqual(enclosed.filter(d=>d.cutaway).map(d=>d.name).sort(),['mandible','skull','teeth'])
  assert.ok(enclosed.slice(3,6).every(d=>d.cutaway&&d.style[2]>0&&d.style[2]<.5))
  assert.ok(!enclosed.some(d=>d.name==='head'||d.surfaceKey))
  assert.ok(enclosed.some(d=>d.name==='spine_cervical'))
  const femaleContext=sceneParts('organs','brain',true,'female')
  for(const scene of [context,femaleContext]){
    const study=detailView(scene,'brain','',true).parts
    const cerebella=study.filter(d=>d.name==='cerebellum')
    assert.equal(cerebella.length,1)
    assert.equal(cerebella[0],scene.find(d=>d.name==='cerebellum'))
    assert.equal(!!cerebella[0].referenceGeo,scene===femaleContext)
    assert.deepEqual(cerebella[0].style.slice(2),[1,0])
    assert.equal(structureContext(study,'brain','brainstem').parts.find(d=>d.name==='cerebellum').style[2],.24)
    assert.equal(structureContext(study,'brain','cerebellum').selected[0].referenceGeo,cerebella[0].referenceGeo)
  }
  const femaleHead=structureContext(femaleContext,'brain','skull').parts
  const {sharedHeadCloseup}=await import('../docs/anatomy-detail.js')
  const sharedBrainCloseup=hash=>sharedHeadCloseup(hash,'brain')
  for(const key of ['skull','mandible','cerebellum']){
    const items=sceneParts(key==='cerebellum'?'organs':'skeleton',key,false,'female')
    for(const selection of key==='skull'?['','jaws','teeth']:['']){
      for(const sex of ['male','female']){
        const hash='#'+key+'@'+sex+(selection?'-'+selection:'')
        assert.deepEqual(sharedHeadCloseup(hash,key),{sex,selection})
      }
      const study=detailView(items,key,selection,false)
      assert.ok(study.parts.length&&study.parts.every(d=>d.referenceGeo))
      assert.deepEqual(bounds(key,study.parts),bounds(key,items.filter(d=>study.parts.some(p=>p.name===d.name))))
    }
    for(const suffix of ['-','-brainstem','-skull-45','-teeth-1','-body-male']){
      assert.equal(sharedHeadCloseup('#'+key+'@female'+suffix,key),undefined)
    }
  }
  assert.equal(sharedHeadCloseup('#mandible@female-teeth','mandible'),undefined)
  assert.equal(sharedHeadCloseup('#brain@female-body-male-skull-45','brain'),undefined)
  assert.equal(sharedHeadCloseup('#skull@female','brain'),undefined)
  assert.equal(sharedHeadCloseup('#heart@female','heart'),undefined)
  const femaleBrain=sceneParts('organs','brain',false,'female')
  for(const selection of ['','brainstem','cerebellum','skull']){
    for(const sex of ['male','female']){
      const hash='#brain@'+sex+(selection?'-'+selection:'')
      assert.deepEqual(sharedBrainCloseup(hash),{sex,selection})
    }
    const {parts}=detailView(femaleBrain,'brain',selection,false)
    assert.equal(parts.length,selection==='skull'?6:selection?1:3)
    for(const d of parts){
      assert.ok(d.referenceGeo)
      assert.equal(d.referenceGeo,femaleContext.find(part=>part.name===d.name).referenceGeo)
    }
  }
  for(const sex of ['male','female'])for(const opacity of [0,1,24,99,100]){
    assert.deepEqual(sharedBrainCloseup('#brain@'+sex+'-skull-'+opacity),{sex,selection:'skull',opacity})
  }
  for(const suffix of ['-teeth','-','-skull-01','-skull-101','-brainstem-24','-skull-']){
    assert.equal(sharedBrainCloseup('#brain@female'+suffix),undefined)
  }
  const femaleOverlay=detailView(femaleBrain,'brain','skull',false).parts
  assert.deepEqual(femaleOverlay.filter(rounds).map(d=>d.name).sort(),['brain','brainstem','cerebellum'])
  const {studyJaw}=await import('../docs/jaw.js')
  for(const study of [skull,enclosed,femaleHead,femaleOverlay]){
    const original=study.map(d=>d.style.slice())
    for(const percent of [0,1,24,36,83,99,100,99,0,100]){
      const layer=skullLayer(study,percent)
      const jaw=study===skull||study===femaleOverlay?layer.find(d=>d.name==='mandible'):undefined
      assert.equal(studyJaw(layer),jaw)
      const target=skullTarget(layer)
      assert.equal(target,percent===100?'skull':'brain')
      assert.ok(layer.some(d=>d.key===target&&d.style[2]===1))
      assert.equal(layer.some(d=>d.key==='brain'),percent<100)
      assert.equal(layer.filter(d=>d.cutaway).length,percent===0?0:3)
      if(percent===0)assert.deepEqual(layer,study.filter(d=>!d.cutaway))
      layer.forEach(d=>{
        const source=study.find(part=>part.name===d.name)
        if(!d.cutaway)return assert.equal(d,source)
        const biased=(study===femaleHead||study===femaleOverlay)&&d.name==='skull'&&percent>0&&percent<100
        assert.equal(d.frontShell,percent<100)
        assert.equal(d.depthBias,biased?.006:0)
        assert.equal(d.style[2],percent/100)
        assert.equal(d.style[3],percent===100?0:1)
        assert.equal(d.vertices,source.vertices)
      })
      assert.deepEqual(study.map(d=>d.style),original)
    }
  }
  for(const sex of [undefined,'male','female']){
    const prefix=sex?'body-'+sex+'-':''
    for(const opacity of [0,1,36,100]){
      assert.deepEqual(sharedSkull('#brain@'+prefix+'skull-'+opacity),{sex,selection:'skull',opacity})
    }
  }
  for(const hash of ['#skull@skull-50','#brain@skull-101','#brain@skull-01','#brain@skull--1','#brain@skull-3x']){
    assert.equal(sharedSkull(hash),undefined)
  }
  assert.deepEqual(body.parts.map(d=>d.style),original)
  for(const name of ['brainstem','cerebellum']){
    const {selected,parts}=structureContext(body.parts,'brain',name)
    assert.equal(parts.length,body.parts.length)
    assert.equal(selected[0],parts[0])
    assert.equal(parts[0].name,name)
    assert.equal(parts[0].style[2],1)
    assert.equal(parts.filter(d=>d.name===name).length,1)
    const shell=parts.filter(d=>d.cutaway)
    assert.equal(shell.length,2)
    assert.ok(shell.every(d=>d.style[2]>0&&d.style[2]<.5&&d.style[3]>0))
    assert.deepEqual(body.parts.map(d=>d.style),original)
  }
  assert.equal(body.parts.filter(d=>d.name==='cerebellum').length,1)
  assert.equal(body.parts.find(d=>d.name==='cerebellum').style[2],1)
  assert.equal(source.length,2)
}
for(const key of ['liver','gallbladder']){
  const source=sceneParts('organs',key)
  const pair=detailView(source,key,'together',false).parts
  const cut=detailView(source,key,'inside',false).parts
  assert.deepEqual(pair.map(d=>d.key),['gallbladder','liver'])
  assert.deepEqual(pair.map(d=>d.style[2]),[1,1])
  assert.deepEqual(bounds(key,pair),bounds(key,cut))
  assert.ok([...pair,...cut].every(d=>d.surfaceKey==='biliary'))
  assert.ok(cut[1].cutaway&&cut[1].style[2]>0&&cut[1].style[2]<.5)
  assert.deepEqual(cut[0].style,pair[0].style)
  for(const sex of ['male','female']){
    const context=sceneParts('organs',key,true,sex)
    const original=context.map(d=>d.style.slice())
    for(const [selection,close] of [['together',pair],['inside',cut]]){
      const body=structureContext(context,key,selection)
      assert.deepEqual(body.frameParts.map(d=>d.style),close.map(d=>d.style))
      assert.equal(body.parts.length,context.length)
      for(const d of body.frameParts){
        assert.equal(d.bytes,context.find(p=>p.key===d.key).bytes)
        assert.ok(!d.surfaceKey)
      }
      const link='#'+key+studySuffix(key,selection,sex)
      assert.deepEqual(sharedBody(link,key),{sex,selection})
    }
    assert.deepEqual(context.map(d=>d.style),original)
  }
}
// At high zoom prefer a visible loop over an offscreen landmark.
// Keep the preferred point if it fits or the whole organ is offscreen.
{
  const view={rot:[1,0,0,0,1,0,0,0,1],center:[0,0,0]}
  const parts=[{key:'colon',vertices:new Float32Array(7)},
    {key:'small',vertices:new Float32Array([2,0,0,0,0,0,0,1,0,0,0,0,0,0])}]
  const outside=[4,0,0],inside=[2,0,0]
  const locate=(point,scale=50)=>bowelLandmark(parts,view,scale,160,320,194,point,'small')
  assert.deepEqual([...locate(outside)],[1,0,0])
  assert.equal(locate(inside),inside)
  assert.equal(locate(outside,200),outside)
  const block={left:195,right:230,top:70,bottom:110}
  assert.deepEqual([...bowelLandmark(parts,view,50,160,320,194,outside,'small',[block])],[2,0,0])
  // In landscape the zoom buttons can cover the preferred marker even
  // though it still fits inside the canvas.
  const tools={left:250,right:285,top:70,bottom:110}
  assert.deepEqual([...bowelLandmark(parts,view,50,160,320,194,inside,'small',[tools])],[1,0,0])
  const patch=(key,z)=>({key,min:[-1,-1,z],max:[1,1,z],indices:[0,1,2],
    vertices:new Float32Array([-1,-1,z,0,0,1,1, 1,-1,z,0,0,1,1, 0,1,z,0,0,1,1])})
  const cover=z=>{const part=patch('small',z);part.vertices[15]=part.max[1]=1.5;return part}
  const restored=z=>bowelLandmark([patch('colon',0),cover(z)],view,50,160,320,194,outside,'colon')
  assert.equal(restored(1),outside)
  assert.deepEqual([...restored(-1)],[0,1,0])
  // Two folds share the middle third of the screen. Only the deeper
  // fold on the right is visible through the gap in the small intestine.
  function fold(key,x,z,size){
    const part=patch(key,z)
    for(let i=0;i<part.vertices.length;i+=7){
      part.vertices[i]=x+size*part.vertices[i]
      part.vertices[i+1]*=size
    }
    return part
  }
  const folds=[fold('colon',-.75,.5,.125),fold('colon',.75,0,.125),fold('small',-.75,1,.25)]
  const visible=bowelLandmark(folds,view,50,160,320,194,outside,'colon')
  assert.ok(visible[0]>0&&visible[0]<1)
}
for(const key of ['small','colon']){
  const source=sceneParts('organs',key)
  const context=sceneParts('organs',key,true)
  const styles=source.map(d=>d.style.slice())
  const pair=detailView(source,key,'together',false).parts
  const cut=detailView(source,key,'inside',false).parts
  assert.deepEqual(pair.map(d=>d.name),['small_intestine','colon'])
  assert.notEqual(pair[0].style[1],pair[1].style[1])
  assert.deepEqual(pair.map(d=>d.style[2]),[1,1])
  // Only crossing zero needs a new in-body landmark.
  for(const [value,changed] of [[0,true],[61,true],[100,false],[28,false]]){
    assert.equal(bowelOpacity(cut,value),changed)
    assert.equal(bowelOpacity(cut,value),false)
    assert.deepEqual(cut[1].style.slice(2),[value/100,value===100?0:1])
    assert.deepEqual(cut[0].style,pair[0].style)
    for(const sex of [undefined,'female','male']){
      const link='#'+key+studySuffix(key,'inside',sex)+'-'+value
      assert.deepEqual(bowelStudy(link,key),{sex,opacity:value})
    }
  }
  for(const suffix of ['@inside-101','@inside--1','@inside-01','@together-12','@body-x-inside-41']){
    assert.equal(bowelStudy('#'+key+suffix,key),undefined)
  }
  assert.ok([...pair,...cut].every(d=>d.surfaceKey==='intestines'))
  assert.ok(pair.every(d=>!d.cutaway))
  assert.ok(!cut[0].cutaway&&cut[1].cutaway&&cut[1].style[3]===1)
  assert.ok([...source,...context].every(d=>!d.cutaway&&!d.surfaceKey))
  assert.deepEqual(cut[0].style,pair[0].style)
  assert.ok(cut[1].style[2]>0&&cut[1].style[2]<.5)
  assert.deepEqual(bounds(key,pair),bounds(key,cut))
  assert.equal(detailView(context,key,'inside',true).parts,context)
  const original=context.map(d=>d.style.slice())
  assert.equal(structureContext(context,key,''),null)
  for(const [mode,close] of [['together',pair],['inside',cut]]){
    const body=structureContext(context,key,mode)
    assert.deepEqual(body.frameParts.map(d=>d.style),close.map(d=>d.style))
    assert.deepEqual(body.parts.slice(0,2),body.frameParts)
    assert.deepEqual(body.parts.slice(2),context.filter(d=>d.key!=='small'&&d.key!=='colon'))
    assert.equal(body.parts.length,context.length)
    assert.deepEqual(bounds(key,body.frameParts),bounds(key,close))
    assert.ok(body.frameParts.every(d=>!d.surfaceKey))
    assert.deepEqual(context.map(d=>d.style),original)
  }
  assert.deepEqual(source.map(d=>d.style),styles)
}
// Keep the current organ name away from the zoom controls on either side.
{
  const {transform,project}=await import('../docs/renderer.js')
  // A 360px landscape split leaves 187px for the urinary tract.
  // Drop the kidney name below the organ and clear the moving arrows.
  for(const yaw of [0,Math.PI]){
    const rot=transform(yaw,0),view={w:187,h:272,scale:450,rot,left:false}
    const screen=p=>project(p,{rot,center:[0,.98,0]},450,93.5,136)
    const kidney=urineLabel(0,screen,view)
    assert.ok(kidney.tx>=kidney.x&&kidney.tx+59<=187&&kidney.ty>kidney.y+35)
    const tube=urineLabel(1,screen,view)
    assert.ok(tube.tx>=tube.x+16&&tube.tx+59<=187)
    assert.equal(urineLabel(0,()=>[126,196],view),null)
    // A 321px split still needs the ureter tag to anchor its animated cutaway.
    for(const w of [167,177,184]){
      const narrow=p=>project(p,{rot,center:[0,.98,0]},450,w/2,136)
      const [organ,duct,sac]=[0,1,2].map(stage=>urineLabel(stage,narrow,{...view,w}))
      assert.ok(organ.ty>organ.y+35&&organ.tx+48<=w)
      assert.ok(duct.tx>=duct.x+16&&duct.tx+48<=w)
      assert.ok(sac.tx>=sac.x+18&&sac.tx+55<=w)
    }
  }
  for(const [w,h,scale,left] of [[320,268,470,true],[250,272,450,false],[780,700,1350,false]]){
    for(const yaw of [Math.PI-.15,0]){
      const rot=transform(yaw,0)
      const screen=p=>project(p,{rot,center:[0,.98,0]},scale,w/2,h*.45)
      const view={w,h,scale,left,rot}
      for(const progress of [0,.25,.5,.85,1]){
        const a=screen(urinePoint(0,progress)),b=screen(urinePoint(1,progress))
        assert.deepEqual(urineZoomOrigin(progress,screen,view),a.map((v,i)=>(v+b[i])/2))
      }
      assert.deepEqual(urineZoomOrigin(1,()=>[w/2,h+1],view),[])
      const close=p=>project(p,{rot,center:[0,.98,0]},scale*3,w/2,h*.45)
      assert.deepEqual(urinePan(0,1,screen,1),[0,0])
      // Restarting from a magnified bladder should reveal both kidneys.
      assert.ok(urineStartFits(screen,view))
      const bladder=urineZoomOrigin(1,screen,view)
      const magnified=p=>screen(p).map((x,i)=>bladder[i]+3*(x-bladder[i]))
      assert.ok(!urineStartFits(magnified,view))
      assert.ok(!urineStartFits(()=>[100,50],{...view,mobile:true}))
      assert.ok(!urineStartFits(()=>[w-35,80],{...view,mobile:true}))
      assert.ok(urineStartFits(()=>[w-35,80],{...view,mobile:true,topTools:true}))
      assert.ok(!urineStartFits(()=>[w-35,42],{...view,mobile:true,topTools:true}))
      assert.ok(!urineStartFits(p=>[p[0]>0?5:w/2,h/2],view))
      const shift=urinePan(0,1,close,3)
      const reverse=urinePan(1,0,close,3)
      const start=urineZoomOrigin(0,screen,view),end=urineZoomOrigin(1,screen,view)
      for(const i of [0,1]){
        assert.ok(Math.abs(shift[i]+reverse[i])<1e-9)
        assert.ok(Math.abs(shift[i]-2*(start[i]-end[i]))<1e-9)
      }
      // Zoom during the trace, then advance. The midpoint should follow
      // the same screen path as at the opening scale.
      for(const from of [0,.2,.75]){
        const anchor=urineZoomOrigin(from,screen,view)
        const zoomed=p=>screen(p).map((x,i)=>anchor[i]+3*(x-anchor[i]))
        for(const to of [from,from+.05,1]){
          const offset=urinePan(from,to,zoomed,3)
          const tracked=p=>zoomed(p).map((x,i)=>x+offset[i])
          const target=urineZoomOrigin(to,screen,view)
          const actual=urineZoomOrigin(to,tracked,view)
          assert.ok(target.every((x,i)=>Math.abs(x-actual[i])<1e-9))
        }
      }
      if(left){
        // Zooming before a seek should frame the same two markers as
        // seeking before zooming, including at the phone's zoom limit.
        const zoomAt=(progress,project,zoom,next)=>{
          const origin=urineZoomOrigin(progress,project,{...view,zoom},next)
          return p=>project(p).map((v,i)=>origin[i]+(v-origin[i])*next/zoom)
        }
        const enlarged=zoomAt(0,screen,1,6)
        assert.ok(urineStartFits(enlarged,{...view,mobile:true}))
        for(const progress of [.1,.5,.9,1]){
          const offset=urinePan(0,progress,enlarged,6,true)
          const tracked=p=>enlarged(p).map((v,i)=>v+offset[i])
          const direct=zoomAt(progress,screen,1,6)
          const restored=zoomAt(progress,tracked,6,1)
          for(const side of [0,1]){
            const p=urinePoint(side,progress)
            assert.ok(direct(p).every((v,i)=>Math.abs(v-tracked(p)[i])<1e-8))
            assert.ok(restored(p).every((v,i)=>Math.abs(v-screen(p)[i])<1e-8))
          }
        }
      }
      // A close-up at either end still labels a visible part of the tube.
      for(const progress of [.1,.9]){
        const [cx,cy]=urineZoomOrigin(progress,screen,view)
        const deep=p=>screen(p).map((v,i)=>v*4-3*(i?cy:cx))
        const tag=urineLabel(1,deep,{...view,scale:4*scale})
        if(w===250){assert.equal(tag,null);continue}
        assert.ok(tag&&tag.y===tag.ty&&tag.y>=(left?68:20)&&tag.y<=h-66,JSON.stringify({w,h,yaw,progress}))
        const near=Array.from({length:2},(_,side)=>urineTrail(side,1).map(deep))
        assert.ok(near.some(path=>path.some(([x,y],i)=>{
          if(!i)return false
          const [a,b]=path[i-1]
          return b<=tag.y&&tag.y<=y&&Math.abs(tag.x-a-(x-a)*(tag.y-b)/(y-b))<1e-6
        })))
      }
      if(w===250){
        // Pan each organ under the horizontal toolbar. The ureter leader
        // must follow the tube down to the new label row.
        for(const stage of [0,1,2]){
          const original=urineLabel(stage,screen,view)
          const shifted=p=>{
            const [x,y]=screen(p)
            return [x,y-original.y+42]
          }
          const tag=urineLabel(stage,shifted,{...view,topTools:true})
          assert.equal(tag.ty,68)
          if(stage===1)assert.equal(tag.y,tag.ty)
          assert.equal(urineLabel(stage,shifted,view).ty,42)
        }
      }
      const tags=[0,1,2].map(stage=>urineLabel(stage,screen,view))
      assert.ok(tags[0].y<tags[1].y&&tags[1].y<tags[2].y)
      for(const {x,tx,ty} of tags){
        assert.ok(left?tx<x&&tx>=69:tx>x&&tx<=w-69)
        assert.ok(ty>=20&&ty<=h-66)
      }
      assert.equal(urineLabel(1,screen,{...view,rot:transform(Math.PI/2,0)}),null)
      assert.equal(urineLabel(0,()=>[-20,100],view),null)
    }
  }
}
// Keep both arrowheads inside the clear part of a landscape viewer.
for(const [width,topTools] of [[167,false],[187,false],[239,true],[320,true]]){
  const scale=460
  const zoom=urineZoomLimit(width,scale,topTools)
  assert.ok(zoom>1&&zoom<=6)
  for(const factor of [1.2,1.27]){
    let z=1,steps=0
    while(z<zoom&&steps<12){
      z=urineZoomStep(z,factor,zoom)
      steps++
    }
    assert.equal(z,zoom)
    for(let i=0;i<steps;i++)z=urineZoomStep(z,1/factor,zoom)
    assert.ok(Math.abs(z-1)<1e-10)
    assert.equal(urineZoomStep(1,1/factor,zoom),1/factor)
  }
  for(let i=0;i<=100;i++){
    const gap=Math.abs(urinePoint(0,i/100)[0]-urinePoint(1,i/100)[0])
    assert.ok(gap*scale*zoom+32<=width-(topTools?0:52))
  }
}
assert.equal(urineZoomLimit(320,460,true),6)
// Both paths start at kidney height and finish at the bladder.
assert.deepEqual([0,2999,3000,5500,7999,8000].map(t=>urineFrame(t).stage),[0,0,1,1,1,2])
assert.equal(urineFrame(5500).progress,.5)
for(const [ms,back,next] of [[0,8000,5500],[3450,0,8000],[8000,5500,0]]){
  assert.equal(urineStep(ms,-1),back)
  assert.equal(urineStep(ms,1),next)
}
for(let ms=0;ms<=8000;ms++){
  assert.equal(urineFrame(urineTime(urinePercent(ms))).stage,urineFrame(ms).stage)
}
for(let percent=0;percent<=100;percent++){
  const frame=urineFrame(urineTime(percent))
  assert.equal(frame.progress,percent/100)
  assert.equal(frame.stage,percent===0?0:percent===100?2:1)
}
// Scale only for projected separation, including mirrored and tilted views.
assert.equal(urineArrowScale([0,0],[21,0]),1)
assert.equal(urineArrowScale([0,0],[0,0]),.65)
assert.equal(urineArrowScale([12,9],[0,0]),.75)
assert.equal(urineArrowScale([0,0],[12,9]),.75)
// Even a short split view can show both contraction arrows. The cutaway
// grows below a stationary label as more space becomes available.
for(const [w,h,tx,ty,left,mobile] of [
  [167,272,119,140,false,true],[320,234,106,88,true,true],
  [390,361,135,150,true,true],[804,724,510,300,false,false]
]){
  const layout={w,h,mobile,zoom:1},tag={tx,ty}
  const {x,y,scale}=ureterInset(tag,left,layout)
  assert.ok(x-16*scale>=2&&x+16*scale<=w-2)
  assert.ok(Math.abs(y-33*scale-ty-16)<1e-8)
  assert.ok(y+33*scale<=h-(left?58:mobile?44:8)+1e-8)
  assert.ok(scale>=1)
  assert.equal(ureterInset(tag,left,{...layout,zoom:2}),null)
  assert.equal(ureterInset({tx,ty:h-40},left,layout),null)
}
// The wide landscape layout puts Rotate and In body below the cutaway.
for(const barTop of [226,245]){
  const tag={tx:264,ty:125}
  const {y,scale}=ureterInset(tag,false,{w:410,h:272,mobile:false,zoom:1,barTop})
  assert.ok(scale>=1&&y+33*scale<=barTop-6)
}
// Keep the wave visible to the left of the label on short phones.
for(const h of [175,193]){
  const layout={w:320,h,mobile:true,zoom:1}
  const tag={tx:107,ty:68}
  const {x,y,scale}=ureterInset(tag,true,layout)
  assert.ok(x-16*scale>=4&&x+16*scale<=tag.tx-56)
  assert.ok(y-33*scale>=55&&y+33*scale<=h-58)
  const narrow=ureterInset({...tag,tx:80},true,layout)
  if(h===175)assert.equal(narrow,null)
  else assert.equal(narrow.x,52)
  assert.equal(ureterInset(tag,true,{...layout,h:150}),null)
  assert.equal(ureterInset(tag,true,{...layout,zoom:2}),null)
}
// The cutaway stays open around the drop and narrows behind it.
const pausedWave=ureterWave(.5)
for(let percent=0;percent<=100;percent++){
  const {wall,y,pinch,opacity}=ureterWave(percent/100)
  assert.ok(y>pinch&&y+7<32&&pinch-4>-32)
  assert.ok(opacity>=0&&opacity<=1)
  const narrow=wall.reduce((a,b)=>a[0]<b[0]?a:b)
  assert.ok(Math.abs(narrow[1]-pinch)<=2&&narrow[0]>0&&narrow[0]<3)
  for(const [width,v] of wall)if(Math.abs(v-y)<=7)assert.ok(width>6)
}
assert.deepEqual(ureterWave(.5),pausedWave)
assert.equal(ureterWave(0).opacity,0)
assert.equal(ureterWave(1).opacity,0)
for(const [i,side] of ['l','r'].entries()){
  const tube=meshes['ureter_'+side],kidney=meshes['kidney_'+side]
  assert.ok(urinePoint(i,0)[1]>=kidney.min[1])
  assert.ok(urinePoint(i,1)[1]<=meshes.bladder.max[1])
  const front=([x,y])=>[x*1000,-y*1000]
  for(const t of [0,.01,1])assert.equal(urineSqueeze(i,t,front,1000),null)
  assert.equal(urineSqueeze(i,.5,([x,y])=>[0,-y*1000],1000),null)
  for(const scale of [340,1000,3000]){
    const xy=([x,y])=>[x*scale,-y*scale]
    const pinch=urineSqueeze(i,.5,xy,scale)
    const [x,y]=xy(urinePoint(i,.5))
    assert.ok(pinch.y<y&&Math.cos(pinch.angle)>0)
    assert.ok(Math.hypot(x-pinch.x,y-pinch.y)>15)
    assert.ok(pinch.opacity>.7&&pinch.opacity<=1)
  }
  // Crossing the foreshortening threshold should never jump a pixel
  // or flash the chevrons on a slow scrub through a bend.
  for(const scale of [274,340,1200]){
    const xy=([x,y,z])=>[(-x*Math.cos(.15)+z*Math.sin(.15))*scale,-y*scale]
    const mark=urineSqueeze(i,.5,xy,scale)
    assert.ok(mark.opacity>.7)
    if(scale===274)assert.ok(mark.size>=.7&&mark.size<.8)
    if(scale===1200)assert.equal(mark.size,1)
    let prev
    for(let tick=0;tick<=1000;tick++){
      const next=urineSqueeze(i,tick/1000,xy,scale)
      if(prev&&next)assert.ok(Math.hypot(prev.x-next.x,prev.y-next.y)<.5)
      assert.ok(Math.abs((prev?.opacity??0)-(next?.opacity??0))<.08)
      prev=next
    }
  }
  const trace=projectedUrineTrail(i)
  let projections=0
  const countPoint=p=>{projections++;return front(p)}
  for(let j=1;j<=100;j++){
    const t=j/100
    assert.equal(trace(t,countPoint,'front',front(urinePoint(i,t))),'M'+urineTrail(i,t).map(front).join('L'))
  }
  assert.equal(projections,urineTrail(i,1).length-1)
  for(const view of [front,([x,y,z])=>[z*600+5,20-y*600],front]){
    for(const t of [1,.94,.93,.02,.4,1]){
      assert.equal(trace(t,view,view,view(urinePoint(i,t))),'M'+urineTrail(i,t).map(view).join('L'))
    }
  }
  assert.equal(urineDirection(i,0,front),null)
  assert.equal(urineDirection(i,1,front),null)
  assert.equal(urineDirection(i,.5,()=>[20,20]),null)
  for(const progress of [.01,.5,.99]){
    const angle=urineDirection(i,progress,front)
    assert.ok(angle!==null&&Math.cos(angle)>0)
    assert.equal(urineDirection(i,progress,([x,y])=>[-x*1000,-y*1000]),-angle)
  }
  let previous=Infinity
  for(let j=0;j<=100;j++){
    const point=urinePoint(i,j/100)
    const trail=urineTrail(i,j/100)
    if(j===0)assert.deepEqual(trail,[])
    else{
      assert.deepEqual(trail[0],urinePoint(i,0))
      assert.deepEqual(trail.at(-1),point)
      assert.ok(trail.every((p,k)=>!k||p[1]<trail[k-1][1]))
      const bends=urineTrail(i,(j-1)/100).slice(0,-1)
      assert.deepEqual(trail.slice(0,bends.length),bends)
    }
    assert.ok(point[1]<previous)
    assert.ok(point.every((x,k)=>x>=tube.min[k]&&x<=tube.max[k]))
    previous=point[1]
  }
}
for(const key of ['kidneys','bladder']){
  for(const sex of ['female','male']){
    const prefix='#'+key+'@body-'+sex+'-urinary'
    assert.deepEqual(sharedUrinaryBody(prefix,key),{sex,bookmark:null})
    assert.equal('#'+key+urinaryBodySuffix(sex,null),prefix)
    for(let percent=0;percent<=100;percent++){
      const bookmark={time:urineTime(percent)}
      const link='#'+key+urinaryBodySuffix(sex,bookmark)
      assert.equal(link,prefix+'-'+percent)
      assert.deepEqual(sharedUrinaryBody(link,key),{sex,bookmark})
      assert.equal(sharedUrinaryBody(link,key==='kidneys'?'bladder':'kidneys'),undefined)
      assert.equal(sharedLesson(link,key),null)
    }
    for(const suffix of ['-101','-00','-1-flow','-','-slow'])assert.equal(sharedUrinaryBody(prefix+suffix,key),undefined)
  }
  const source=sceneParts('organs',key)
  const context=sceneParts('organs',key,true)
  const {parts,selection}=detailView(source,key,'urinary',false)
  assert.equal(selection,'urinary')
  assert.ok(parts.every(d=>d.surfaceKey==='urinary'))
  assert.ok(parts.every(d=>rounds(d)===(d.key==='ureter'?1:2)))
  assert.ok([...source,...context].every(d=>!d.surfaceKey))
  assert.deepEqual(parts.map(d=>d.name).sort(),['bladder','kidney_l','kidney_r','ureter_l','ureter_r'])
  const frame=bounds(key,parts)
  assert.ok(frame.size[1]>bounds(key).size[1]*3)
  for(const side of ['l','r']){
    const kidney=parts.find(d=>d.name==='kidney_'+side)
    const tube=parts.find(d=>d.name==='ureter_'+side)
    assert.ok(tube.max[1]>=kidney.min[1]&&tube.min[1]<=bounds('bladder').mid[1]+bounds('bladder').size[1]/2)
    assert.notEqual(tube.style[1],kidney.style[1])
  }
  assert.equal(detailView(context,key,'urinary',true).parts,context)
  for(const sex of ['male','female']){
    const context=sceneParts('organs',key,true,sex)
    const original=context.map(d=>d.style.slice())
    const body=structureContext(context,key,'urinary')
    if(sex==='male')assert.deepEqual(bounds(key,body.frameParts),frame)
    assert.equal(body.frameParts.length,5)
    assert.deepEqual(body.parts.slice(5),context.filter(d=>d.group==='skeleton'||d.group==='skin'))
    assert.deepEqual(body.parts.slice(0,5),body.frameParts)
    for(const part of parts){
      const match=body.frameParts.find(d=>d.name===part.name)
      assert.deepEqual(match.style,part.style)
      assert.equal(match.min,context.find(d=>d.name===part.name).min)
      assert.ok(!match.surfaceKey)
    }
    assert.deepEqual(context.map(d=>d.style),original)
  }
}
{
  const source=sceneParts('organs','lungs')
  const context=sceneParts('organs','lungs',true)
  const {parts,selection}=detailView(source,'lungs','withHeart',false)
  assert.equal(selection,'withHeart')
  assert.deepEqual(parts.slice(0,4),sceneParts('organs','heart'))
  assert.equal(parts.length,9)
  assert.ok(parts.every(d=>d.surfaceKey==='heart'))
  assert.ok(parts.slice(4).every(d=>rounds(d)===0))
  assert.ok([...source,...context].every(d=>!d.surfaceKey))
  assert.ok(parts.slice(4).every(d=>d.cutaway&&d.name.startsWith('lobe')&&d.style[2]>0&&d.style[2]<.5&&d.style[3]>0))
  assert.ok(source.every(d=>d.style[2]===1))
  assert.deepEqual(bounds('lungs',parts),bounds('lungs'))
  assert.equal(detailView(context,'lungs','withHeart',true).parts,context)
  const original=context.map(d=>d.style.slice())
  const body=structureContext(context,'lungs','withHeart').parts
  assert.deepEqual(body.filter(d=>d.key==='lungs').map(d=>d.style),parts.slice(4).map(d=>d.style))
  assert.deepEqual(bounds('lungs',body.filter(d=>d.key==='lungs')),bounds('lungs'))
  assert.ok(body.some(d=>d.key==='ribs')&&body.some(d=>d.key==='aorta'))
  assert.equal(body.filter(d=>d.name==='arch').length,0)
  for(const name of ['heart','coronary_arteries','vena_cava_superior']){
    const matches=body.filter(d=>d.name===name)
    assert.equal(matches.length,1)
    assert.deepEqual(matches[0].style,parts.find(d=>d.name===name).style)
    assert.equal(matches[0].min,context.find(d=>d.name===name).min)
  }
  assert.ok(body.every(d=>!d.surfaceKey))
  assert.deepEqual(context.map(d=>d.style),original)
}
for(const key of ['trachea','bronchi']){
  const source=sceneParts('organs',key)
  const context=sceneParts('organs',key,true)
  assert.equal(detailView(source,key,'',false).parts,source)
  const styles=context.map(d=>d.style.slice())
  assert.equal(structureContext(context,key,''),null)
  for(const mode of ['airways','lungs']){
    for(const sex of ['female','male']){
      const link='#'+key+studySuffix(key,mode,sex)
      assert.equal(link,'#'+key+'@body-'+sex+'-'+mode)
      assert.deepEqual(sharedBody(link,key),{sex,selection:mode})
      assert.equal(sharedStudy(link,key),undefined)
      assert.equal(sharedBody(link+'-in',key),undefined)
      const reference=sceneParts('organs',key,true,sex)
      const study=structureContext(reference,key,mode)
      const landmarks=reference.filter(d=>d.group==='skeleton'||d.group==='skin')
      assert.deepEqual(study.parts.slice(mode==='lungs'?7:2),landmarks)
      for(const part of study.frameParts){
        const original=reference.find(d=>d.name===part.name)
        assert.equal(part.vertices,original.vertices)
        assert.equal(part.referenceGeo,original.referenceGeo)
      }
    }
    const {parts}=detailView(source,key,mode,false)
    assert.deepEqual(parts.slice(0,2).map(d=>d.name),['trachea','bronchi'])
    assert.ok(parts.slice(0,2).every(d=>d.style[2]===1&&d.style[3]===0))
    assert.equal(parts.length,mode==='airways'?2:7)
    assert.ok(parts.every(d=>d.surfaceKey==='airways'))
    assert.ok(parts.slice(0,2).every(d=>rounds(d)===2))
    assert.ok(parts.slice(2).every(d=>rounds(d)===0))
    assert.ok([...source,...context].every(d=>!d.surfaceKey))
    assert.ok(parts.slice(2).every(d=>d.cutaway&&d.key==='lungs'&&d.style[2]>0&&d.style[2]<.5&&d.style[3]>0))
    const {size,mid}=bounds(key,parts)
    for(const d of parts)for(let i=0;i<3;i++){
      assert.ok(d.min[i]>=mid[i]-size[i]/2-1e-6&&d.max[i]<=mid[i]+size[i]/2+1e-6)
    }
    assert.equal(detailView(context,key,mode,true).parts,context)
    const body=structureContext(context,key,mode)
    assert.deepEqual(body.parts.slice(0,2).map(d=>d.key).sort(),['bronchi','trachea'])
    assert.ok(body.parts.slice(0,2).every(d=>d.style[2]===1&&d.style[3]===0))
    assert.deepEqual(body.parts.filter(d=>d.key==='lungs').map(d=>d.name).sort(),
      parts.slice(2).map(d=>d.name).sort())
    assert.equal(body.frameParts.length,7)
    assert.deepEqual(bounds(key,body.frameParts),bounds(key,detailView(source,key,'lungs',false).parts))
    assert.equal(new Set(body.parts.map(d=>d.name)).size,body.parts.length)
    assert.deepEqual(context.map(d=>d.style),styles)
  }
}
// Reapplying zoom to another landmark must match zooming in there
// from scratch, including when the marker lies below the centre.
{
  const {regionZoomOrigin}=await import('../docs/anatomy-detail.js')
  const view={w:320,h:267,cx:160,cy:117}
  const centre=[view.cx,view.cy]
  for(const start of [[152,76],[160,64],[162,164],[125,155]]){
    let point=start,zoom=1
    for(const next of [1.27,3.3,6,6,2,1.1,.9,.5,1]){
      const origin=regionZoomOrigin(point,{...view,zoom},next)
      point=point.map((v,i)=>origin[i]+(v-origin[i])*next/zoom)
      const direct=regionZoomOrigin(start,{...view,zoom:1},next)
      point.forEach((v,i)=>{
        assert.ok(Math.abs(v-(centre[i]+(start[i]-centre[i])/Math.max(1,next)))<1e-8)
        assert.ok(Math.abs(v-(direct[i]+(start[i]-direct[i])*next))<1e-8)
      })
      zoom=next
    }
    assert.ok(point.every((v,i)=>Math.abs(v-start[i])<1e-8))
  }
  assert.deepEqual(regionZoomOrigin([152,-1],{...view,zoom:1},2),[])
}
for(const [key,regions] of Object.entries(vesselRegions)){
  const source=sceneParts('vessels',key)
  const context=sceneParts('vessels',key,true)
  assert.equal(detailView(source,key,'',false).parts,source)
  const originalStyles=context.map(d=>d.style.slice())
  assert.equal(structureContext(context,key,''),null)
  assert.equal(structureContext(context,key,'unknown'),null)
  for(const [region,names] of Object.entries(regions)){
    assert.ok(ui.vesselParts[region])
    const {parts,selection}=detailView(source,key,region,false)
    assert.equal(selection,region)
    assert.deepEqual(parts.map(d=>d.name).sort(),names.slice().sort())
    for(const d of parts){
      if(!d.name.startsWith('vena_cava_')){assert.ok(source.includes(d));continue}
      assert.equal(rounds(d),2)
      assert.equal(d.style[1],'61e5eb')
      assert.match(ui.venaCava[region],/to the heart/)
      const original=source.find(p=>p.name===d.name)
      assert.notEqual(original.style[1],d.style[1])
      assert.ok(!rounds(original))
    }
    assert.ok(bounds(key,parts).size[1]<bounds(key).size[1]*.6)
    const located=structureContext(context,key,region)
    assert.deepEqual(located.selected.map(d=>d.name).sort(),names.slice().sort())
    if(key==='veins'&&['chest','abdomen'].includes(region)){
      assert.equal(located.cava.name,region==='chest'?'vena_cava_superior':'vena_cava_inferior')
      assert.ok(located.selected.includes(located.cava))
      assert.equal(located.cava.style[1],'61e5eb')
      assert.ok(ui.venaCava[region].includes(ui.cavaLabel[region].toLowerCase()))
    }else assert.equal(located.cava,undefined)
    assert.deepEqual(located.parts.slice(0,names.length),located.selected)
    assert.ok(located.selected.every(d=>d.style[2]===1&&d.style[3]===0))
    assert.ok(located.parts.slice(names.length).filter(d=>d.key===key)
      .every(d=>d.style[2]>0&&d.style[2]<.5&&d.style[3]>0))
    assert.deepEqual(located.parts.filter(d=>d.key!==key),context.filter(d=>d.key!==key))
    assert.equal(located.parts.length,context.length)
    assert.deepEqual(context.map(d=>d.style),originalStyles)
    const body=detailView(context,key,region,true)
    assert.equal(body.parts,context)
    assert.equal(body.selection,'')
  }
  assert.equal(detailView(source,key,'unknown',false).parts,source)
}
for(const sex of ['male','female']){
  for(const key of Object.keys(articles.human)){
    if(pairedArticles.has(key))continue
    const link='#'+key+'@body-'+sex
    if(referenceFor(key)&&referenceFor(key)!==sex){
      assert.equal(sharedBody(link,key),undefined)
      continue
    }
    assert.equal('#'+key+studySuffix(key,'',sex),link)
    assert.deepEqual(sharedBody(link,key),{sex,selection:''})
    assert.equal(sharedStudy(link,key),undefined)
  }
  for(const [key,choices] of [['brain',['brainstem','cerebellum']],['skull',['jaws','teeth']]]){
    for(const selection of choices){
      const link='#'+key+studySuffix(key,selection,sex)
      assert.equal(link,'#'+key+'@body-'+sex+'-'+selection)
      assert.deepEqual(sharedBody(link,key),{sex,selection})
      assert.equal(sharedStudy(link,key),undefined)
      assert.equal(sharedBody(link+'-45',key),undefined)
    }
  }
  const organs='#pelvis'+studySuffix('pelvis',sex,sex)
  assert.equal(organs,'#pelvis@body-'+sex+'-organs')
  assert.deepEqual(sharedBody(organs,'pelvis'),{sex,selection:sex})
}
assert.equal(sharedBody('#brain@body-female-teeth','brain'),undefined)
assert.equal(sharedBody('#skull@body-male-brainstem','skull'),undefined)
assert.equal(sharedBody('#brain@body-female-skull','brain'),undefined)
assert.equal(sharedBody('#brain@body-female-organs','brain'),undefined)
assert.equal(sharedBody('#pelvis@body-male-','pelvis'),undefined)
for(const hash of ['#feet@left','#feet@25','#feet@body-female','#feet@body-other-left',
  '#feet@body-male-right-extra','#hands@body-male-both'])assert.equal(sharedBody(hash,'feet'),undefined)
for(const sex of ['male','female']){
  for(const [key,modes] of [['heart',['trace','isolated']],['arteries',Object.keys(vesselRegions.arteries)],['veins',Object.keys(vesselRegions.veins)]]){
    for(const selection of modes){
      const slug=selection==='isolated'?'coronary':selection
      const link='#'+key+studySuffix(key,selection,sex)
      assert.equal(link,'#'+key+'@body-'+sex+'-'+slug)
      assert.deepEqual(sharedBody(link,key),{sex,selection})
      assert.equal(sharedStudy(link,key),undefined)
      assert.equal(sharedBody(link+'-beat',key),undefined)
    }
  }
}
assert.equal(sharedBody('#heart@body-male-isolated','heart'),undefined)
assert.equal(sharedBody('#veins@body-female-head','veins'),undefined)
assert.equal(sharedBody('#arteries@body-female-coronary','arteries'),undefined)
assert.equal(sharedBody('#heart@body-male-left','heart'),undefined)
assert.equal(sharedBody('#ovaries@body-male-right','ovaries'),undefined)
assert.equal(pairedArticles.get('patella'),'l')
for(const [key,initial] of pairedArticles){
  for(const [selection,word] of [['l','left'],['r','right'],['','both']]){
    for(const sex of ['male','female']){
      if(referenceFor(key)&&referenceFor(key)!==sex)continue
      const link='#'+key+studySuffix(key,selection,sex)
      assert.equal(link,'#'+key+'@body-'+sex+'-'+word)
      assert.deepEqual(sharedBody(link,key),{sex,selection})
      assert.equal(sharedStudy(link,key),undefined)
    }
    const suffix=studySuffix(key,selection)
    assert.equal(suffix,selection===initial?'':'@'+word)
    assert.equal(sharedStudy('#'+key+suffix,key)??initial,selection)
  }
  assert.equal(sharedStudy('#'+key+'@60',key),undefined)
  assert.equal(studySuffix(key,'urinary'),'')
  const layer=articleLayer(key)
  const both=sceneParts(layer,key)
  assert.ok(['l','r',''].includes(initial))
  const context=sceneParts(layer,key,true)
  const original=both.map(d=>d.style.slice())
  const split=['l','r'].flatMap(side=>{
    const {parts}=detailView(both,key,side,false)
    if(key==='lungs'){
      const lobes=parts.filter(d=>d.name.startsWith('lobe'))
      assert.equal(lobes.length,side==='l'?2:3)
      assert.equal(new Set(lobes.map(d=>d.style[1])).size,lobes.length)
      const colors=parts.map(d=>d.style.slice())
      for(const target of lobes){
        const other=side==='l'?'r':'l'
        const counterpart=matchingLobe(target.name,other)
        if(target.name==='lobe86')assert.equal(counterpart,undefined)
        else{
          assert.equal(matchingLobe(counterpart,side),target.name)
          const position=studySuffix(key,target.name).split('-')[1]
          assert.equal(studySuffix(key,counterpart),(other==='l'?'@left-':'@right-')+position)
        }
        assert.equal(matchingLobe(target.name,''),undefined)
        const study=highlightLobe(parts,target.name)
        const frame=bounds(key,parts)
        assert.equal(lobeCenter(frame,4),frame.mid)
        frame.lobe=bounds(key,[target]).mid
        for(const zoom of [.5,1,1.27,3,6,1]){
          const center=lobeCenter(frame,zoom)
          if(zoom<=1)assert.equal(center,frame.mid)
          for(const [i,v] of frame.lobe.entries()){
            const offset=(v-center[i])*zoom
            assert.ok(Math.abs(offset-(v-frame.mid[i])*Math.min(zoom,1/zoom))<1e-10)
          }
        }
        assert.equal(study.length,lobes.length)
        assert.equal(study[0].name,target.name)
        assert.equal(study[0].style[1],target.style[1])
        assert.equal(study[0].style[2],1)
        assert.ok(study.slice(1).every(d=>d.cutaway&&d.style[2]<.3))
      }
      assert.equal(highlightLobe(parts,side==='l'?'lobe86':'lobe88'),parts)
      assert.deepEqual(parts.map(d=>d.style),colors)
      assert.ok(parts.some(d=>d.name==='lung_'+side))
      assert.ok(parts.every(d=>(d.min[0]+d.max[0]>0)===(side==='l')))
      assert.deepEqual(both.map(d=>d.style),original)
    }else assert.ok(parts.length && parts.every(d=>d.name.endsWith('_'+side)),key)
    assert.ok(bounds(key,parts).size[0]<bounds(key).size[0],key)
    for(const sex of ['male','female']){
      const scene=sceneParts(layer,key,true,sex)
      const pair=pairedContext(scene,key,side)
      assert.equal(pair.parts.length,scene.length)
      assert.deepEqual(pair.selected.map(d=>d.name).sort(),parts.map(d=>d.name).sort(),key)
      assert.ok(pair.selected.every(d=>d.style[2]===1))
      assert.ok(pair.parts.filter(d=>d.key===key&&!pair.selected.includes(d)).every(d=>d.style[2]<.2))
      assert.ok(scene.filter(d=>d.key===key).every(d=>d.style[2]===1))
    }
    assert.equal(detailView(context,'',side,false).parts,context,key)
    return parts
  })
  assert.deepEqual(split.map(d=>d.name).sort(),both.map(d=>d.name).sort(),key)
}
{
  const original=sceneParts('organs','heart')
  const styles=original.map(d=>d.style.slice())
  const trace=detailView(original,'heart','trace',false)
  const isolated=detailView(original,'heart','isolated',false)
  assert.deepEqual(isolated.parts.map(d=>d.name),['coronary_arteries'])
  assert.equal(trace.parts[0],isolated.parts[0])
  assert.deepEqual(trace.parts[0].style.slice(2),[1,0])
  assert.equal(trace.parts.length,original.length)
  assert.ok(trace.parts.slice(1).every(d=>d.cutaway&&d.style[2]>0&&d.style[2]<.5&&d.style[3]>0))
  assert.deepEqual(original.map(d=>d.style),styles)
  for(const sex of ['male','female']){
    const body=sceneParts('organs','heart',true,sex)
    assert.equal(detailView(body,'heart','trace',true).parts,body)
    const before=body.map(d=>d.style.slice())
    assert.equal(structureContext(body,'heart',''),null)
    for(const mode of ['trace','isolated']){
      const {parts,selected}=structureContext(body,'heart',mode)
      assert.equal(selected[0],parts[0])
      assert.equal(parts[0].name,'coronary_arteries')
      if(sex==='male')assert.deepEqual(bounds('heart',selected),bounds('heart',isolated.parts))
      const sourceArtery=body.find(d=>d.name==='coronary_arteries')
      assert.equal(selected[0].vertices,sourceArtery.vertices)
      assert.equal(selected[0].indices,sourceArtery.indices)
      assert.deepEqual(parts[0].style,isolated.parts[0].style)
      assert.deepEqual(parts.filter(d=>d.key==='heart').map(d=>d.style),
        mode==='trace'?[trace.parts.find(d=>d.key==='heart').style]:[])
      const background=body.filter(d=>d.key!=='heart'&&d.name!=='coronary_arteries')
      const shown=parts.filter(d=>!d.cutaway&&d!==selected[0])
      assert.equal(shown.length,background.length)
      shown.forEach((d,i)=>{
        const source=background[i]
        if(d.group==='skeleton'||d.group==='skin')return assert.equal(d,source)
        assert.deepEqual({...d,style:source.style},source)
        assert.deepEqual(d.style.slice(0,2),source.style.slice(0,2))
        assert.equal(d.style[3],source.style[3])
        assert.ok(d.style[2]>0&&d.style[2]<=source.style[2]*(d.key==='lungs'?.25:.5))
      })
      assert.deepEqual(body.map(d=>d.style),before)
    }
  }
  assert.equal(detailView(original,'heart','',false).parts,original)
}
const {tissue,grainStrength,smoothArch,alignArchRims}=await import('../docs/anatomy-light.js')
const {singleBeatStart,updateSingleBeat,syncBeatSlider,advanceBeat,beatAction,lungBeatCaption,beatFrame,squeezed,beatPercent,slowBeatMs,flowNote,beatGuide,vesselArrow,vesselLabel,vesselInView,vesselZoomOrigin,vesselStepPan,previousBeatStop,nextBeatStop}=await import('../docs/heartbeat.js')
{
  // Both views show the same contraction through dropped frames and wraps.
  const lungs=heartbeat()
  let time=0,heart=0
  lungs(time,1)
  for(const ms of [16,33,1200,100,160,160,160,80,100]){
    time+=ms
    heart=advanceBeat(heart,ms,false,false)
    assert.equal(lungs(time,1),heart)
  }
}
{
  const clock=heartbeat()
  assert.equal(clock(0,'once',0),0)
  for(let ms=100;ms<=slowBeatMs;ms+=100){
    assert.ok(Math.abs(clock(ms,'once')-ms/slowBeatMs)<1e-12)
  }
  assert.equal(clock(slowBeatMs+100,'once'),1)
  assert.equal(clock(0,0),1)
  assert.equal(clock(),1)
  assert.equal(clock(0,'once',0),0)
  assert.equal(clock(150,'once'),150/slowBeatMs)
  const held=clock(0,0)
  assert.equal(clock(5000,'once'),held)
  assert.equal(clock(5100,.25),advanceBeat(held,100,false,false,.25))
  const single={}
  for(const [phase,rate,action] of [[.8,0,'Finish beat'],[.8,1,'One beat'],[.4,0,'Finish beat'],[1,0,'One beat'],[0,0,'One beat']]){
    updateSingleBeat(single,phase,rate)
    assert.equal(single.textContent,action)
    assert.equal(single.ariaLabel,action+' in slow motion')
    // A drag between two interior positions leaves the action unchanged.
    const stable=Object.freeze({...single})
    updateSingleBeat(stable,action==='Finish beat'?.61:0,rate)
  }
  for(const rate of [1,.25,'once'])assert.equal(singleBeatStart(.58,rate),0)
  for(const endpoint of [0,1,null])assert.equal(singleBeatStart(endpoint,0),0)
  for(const phase of [.01234,squeezed,.58,.999]){
    clock(0,0,phase)
    const start=singleBeatStart(clock(),0)
    assert.equal(clock(0,'once',start),phase)
    for(let ms=100;ms<=slowBeatMs;ms+=100)clock(ms,'once')
    assert.equal(clock(),1)
  }
  const step=()=>clock(0,0,nextBeatStop(clock()))
  for(const stop of [squeezed,1,squeezed,1]){
    assert.equal(step(),stop)
    assert.equal(clock(),stop)
    assert.equal(clock(5000,0),stop)
    assert.equal(beatFrame(stop%1).pulse,beatFrame(stop).pulse)
    assert.equal(clock(6000,1),stop)
  }
}
for(const [side,oxygen,from,to] of [['Right','oxygen-poor','body','lungs'],['Left','oxygen-rich','lungs','aorta']]){
  const filling=flowNote(side,false,false).toLowerCase()
  assert.ok(filling.includes(oxygen)&&filling.includes(from))
  assert.ok(flowNote(side,true,false).includes(to))
  assert.ok(flowNote(side,false,true).includes(oxygen))
  assert.equal(flowNote(side,true,true),flowNote(side,false,true))
}
// A shared stop shows the same example as the original lesson, even
// when rounding a frame immediately before or after contraction.
for(let i=0;i<=1000;i++){
  const phase=i/1000,{out}=beatFrame(phase)
  const side=beatGuide('',out,true,false)
  assert.equal(side,out?'Left':'Right')
  assert.equal(beatGuide('',beatFrame(beatPercent(phase)/100).out,true,false),side)
  assert.ok(flowNote(side,out,false).includes(out?'aorta':'vena cava'))
  assert.equal(beatGuide('',out,false,false),'')
  assert.equal(beatGuide('',out,true,true),'')
  for(const pinned of ['Left','Right']){
    assert.equal(beatGuide(pinned,out,true,false),pinned)
    assert.equal(beatGuide(pinned,out,true,true),pinned)
  }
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
  assert.equal(beatAction(shown),beatAction(phase))
  assert.equal(beatFrame(shown).out,beatFrame(phase).out)
  assert.equal(previousBeatStop(shown),previousBeatStop(phase))
  assert.equal(nextBeatStop(shown),nextBeatStop(phase))
  assert.ok(Math.abs(phase-shown)<.01)
}
assert.deepEqual([0,.2,.4,.7,1].map(beatAction),['Filled','Squeezing','Squeezed','Filling','Filled'])
assert.equal(lungBeatCaption(null,0),null)
for(const phase of [0,.2,squeezed,.7,1]){
  assert.equal(lungBeatCaption(phase,1),null)
  const paused=lungBeatCaption(phase,0)
  assert.equal(paused.action,beatAction(phase))
  if(phase===squeezed)assert.match(paused.note,/smaller.*pushed blood out/)
  else if(phase===0||phase===1)assert.match(paused.note,/larger.*filled with blood/)
  else assert.equal(paused.note,flowNote('',beatFrame(phase).out,false))
  const out=phase===0||phase===.2||phase===1
  assert.deepEqual(lungBeatCaption(phase,.25),{action:out?'Squeezing':'Filling',note:flowNote('',out,false)})
}
{
  const slider={getAttribute(){return this.text},setAttribute(key,value){assert.equal(key,'aria-valuetext');this.text=value}}
  const clock=heartbeat()
  for(const percent of [0,39,40,41,100,72,40,0]){
    const phase=clock(0,0,percent/100)
    const action=syncBeatSlider(slider,phase)
    assert.equal(action,lungBeatCaption(phase,0).action)
    assert.equal(slider.valueAsNumber,percent)
    assert.equal(slider.text,action+', '+percent+'% of one beat')
    // Resuming at a stop changes the action before the percentage moves.
    const moving=lungBeatCaption(phase,.25).action
    syncBeatSlider(slider,phase,moving)
    assert.equal(slider.text,moving+', '+percent+'% of one beat')
    assert.equal(clock(5000,0),phase)
  }
}
assert.deepEqual([0,.22,.39,.4,.41,.87,1].map(previousBeatStop),[.4,0,0,0,.4,.4,.4])
assert.deepEqual([0,.22,.39,.4,.41,.87,1].map(nextBeatStop),[.4,.4,.4,1,1,1,.4])
for(let percent=0;percent<=100;percent++){
  const phase=percent/100
  assert.notEqual(beatFrame(phase).pulse,beatFrame(nextBeatStop(phase)).pulse)
}
for(const stop of [0,squeezed,1]){
  const still=beatFrame(stop),resumed=beatFrame(stop,true)
  assert.equal(resumed.pulse,still.pulse)
  assert.equal(resumed.travel,0)
  assert.equal(resumed.out,!still.out)
  assert.equal(resumed.out,beatFrame(advanceBeat(stop,16,true,false)).out)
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
// The upper vessels sweep past Overview as the heart turns. The apex
// must stay above the controls in both phone orientations.
{
  const {heartPhoneFrame}=await import('../docs/heartbeat.js')
  const size=[.152,.16,.12]
  for(const [w,h] of [[167,272],[250,272],[250,362]]){
    const {cx,cy,scale}=heartPhoneFrame(w,h*.437,Math.min(w*.68/.16,h*.59/.168),size,h-56,114,43,45)
    assert.ok(cx-.53*.16*scale>=51-1e-6&&cx+.53*.16*scale<=w-6+1e-6)
    assert.ok(cy-.084*scale>=49-1e-6&&cy+.084*scale<h-56)
  }
  const {cx,cy,scale}=heartPhoneFrame(320,76,620,size,119,121,48,0)
  assert.ok(cx-.08*scale>=127-1e-6&&cy+.084*scale<=112+1e-6)
  assert.equal(heartPhoneFrame(390,175,1200,size,345,121,48,0).cx,195)
}
// Labels stay still as the flow arrow moves, clear of the camera buttons.
const beatPhone={w:320,h:267,mobile:true,scale:1000}
// At high magnification the vena cava caption used to sit behind Zoom.
for(const toolEdge of [90,121]){
  const view={w:804,h:724,scale:12000,mobile:false,toolEdge}
  const tag=vesselLabel('Right',[264,255],[410,259],view)
  assert.ok(tag.tx-72>=toolEdge+6&&tag.tx<264-24)
  assert.equal(vesselLabel('Right',[toolEdge+90,255],[410,259],view),null)
}
const vesselAnchor=[160,70]
for(const [side,x] of [['Right',119],['Left',146]]){
  const tag=vesselLabel(side,[x,65],vesselAnchor,beatPhone)
  assert.deepEqual(vesselLabel(side,[x+2,78],vesselAnchor,beatPhone),tag)
  assert.ok(side==='Right'?tag.tx>=80&&tag.tx<x-24:tag.tx<=215&&tag.tx>x+24)
  assert.equal(vesselLabel(side,[x,-1],vesselAnchor,beatPhone),null)
  assert.equal(vesselLabel(side,[x,210],[160,210],beatPhone),null)
}
assert.equal(vesselLabel('Right',[86,70],vesselAnchor,beatPhone),null)
for(const w of [167,187,217,218,249]){
  const view={...beatPhone,w,split:true}
  for(const side of ['Right','Left']){
    const tag=vesselLabel(side,[76,92],vesselAnchor,view)
    assert.ok(tag.compact&&tag.ty<30)
    assert.ok(side==='Right'?tag.tx-72>72:tag.tx>72&&tag.tx+50<w)
    assert.equal(vesselLabel(side,[42,92],vesselAnchor,view),null)
    assert.equal(vesselLabel(side,[76,40],vesselAnchor,view),null)
  }
}
for(const w of [250,295,333,395]){
  const split={...beatPhone,w,split:true}
  const anchor=[w/2,70]
  const tag=vesselLabel('Right',[w/2-42,65],anchor,split)
  assert.ok(tag.above&&tag.tx-76>115&&tag.tx<w&&tag.ty+20<50)
  assert.deepEqual(vesselLabel('Right',[w/2-39,80],anchor,split),tag)
  assert.ok(vesselLabel('Left',[w/2-16,65],anchor,split).tx<=w-60)
  for(const point of [[45,100],[w-20,82],[90,30],[85,220]]){
    assert.equal(vesselLabel('Right',point,anchor,split),null)
  }
}
assert.equal(vesselLabel('Left',[210,70],vesselAnchor,beatPhone),null)
for(const side of ['Right','Left']){
  const centered=([x,y])=>[160+1000*(x-.024),90-1000*(y-1.365)]
  assert.ok(vesselInView(side,centered,front,beatPhone))
  const origin=vesselZoomOrigin(side,centered,front,320,267)
  assert.equal(origin.length,2)
  assert.deepEqual(vesselZoomOrigin('',centered,front,320,267),[])
  assert.deepEqual(vesselZoomOrigin(side,face,front,320,267),[])
  assert.deepEqual(vesselZoomOrigin(side,centered,[...front.slice(0,8),-1],320,267),[])
  const zoomed=p=>centered(p).map((x,i)=>origin[i]+5*(x-origin[i]))
  // Zoom before the first Step. Its pan should match zooming directly
  // around the first highlighted vessel, on either side of the heart.
  const pivot=[160,130]
  const whole=p=>centered(p).map((v,i)=>pivot[i]+5*(v-pivot[i]))
  const firstPan=vesselStepPan('',side,whole,front,5,pivot)
  const first=p=>whole(p).map((v,i)=>v+firstPan[i])
  const firstOrigin=vesselZoomOrigin(side,first,front,320,267)
  assert.equal(firstOrigin.length,2)
  origin.forEach((v,i)=>assert.ok(Math.abs(firstOrigin[i]-v)<1e-8))
  // A pause during playback may find the previous vessel far off screen.
  const offset=[164,230]
  const panned=p=>whole(p).map((v,i)=>v+offset[i])
  const pausePan=vesselStepPan('',side,panned,front,5,pivot,offset)
  pausePan.forEach((v,i)=>assert.ok(Math.abs(v+offset[i]-firstPan[i])<1e-8))
  for(const phase of [0,.2,.4,.7,1]){
    const [x,y]=vesselArrow(side,beatFrame(phase),false,zoomed,front).centre
    assert.ok(x>0&&x<320&&y>0&&y<267)
  }
  const other=side==='Left'?'Right':'Left'
  const shift=vesselStepPan(side,other,zoomed,front,5)
  const target=vesselZoomOrigin(other,centered,front,320,267)
  for(const [i,x] of target.entries())assert.ok(Math.abs(shift[i]-4*(origin[i]-x))<1e-8)
  const switched=p=>zoomed(p).map((v,i)=>v+shift[i])
  const back=vesselStepPan(other,side,switched,front,5)
  for(const [i,x] of target.entries()){
    assert.ok(Math.abs(vesselZoomOrigin(other,switched,front,320,267)[i]-x)<1e-8)
    assert.ok(Math.abs(shift[i]+back[i])<1e-8)
  }
  assert.deepEqual(vesselStepPan(side,other,zoomed,front,1),[0,0])
  assert.deepEqual(vesselStepPan(side,other,zoomed,[...front.slice(0,8),-1],5),[0,0])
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
  assert.equal(arrow.trail,null)
  const close=p=>face(p).map(x=>6*x)
  assert.equal(vesselArrow(side,active,true,close,front).trail,null)
  assert.equal(vesselArrow(side,idle,false,close,front).trail,null)
  // The trail must follow the same vessel, including the bend of the
  // ascending aorta. Compare points at a fixed amount of contraction.
  for(const travel of [1,.5,.75]){
    const at=t=>vesselArrow(side,{...active,travel:t},false,close,front)
    const {centre,trail}=at(travel)
    assert.ok(trail&&trail.opacity>0&&trail.opacity<=1)
    assert.equal(!!trail.control,left)
    for(const t of [0,.25,.5,.75,1]){
      const point=at(t*travel).centre
      for(const [i,x] of point.entries()){
        const a=trail.start[i],b=centre[i],u=1-t
        const y=left?u*u*a+2*u*t*trail.control[i]+t*t*b:u*a+t*b
        assert.ok(Math.abs(x-y)<1e-8)
      }
    }
  }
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
assert.notEqual(tissue(meshes.liver),tissue(meshes.gallbladder))
assert.equal(tissue(meshes.kidney_l),tissue(meshes.kidney_r))
for(const name of ['bladder','liver'])assert.notEqual(tissue(meshes.kidney_l),tissue(meshes[name]))
assert.notEqual(tissue(meshes.skull),tissue(meshes.brain))
const gastricWall=sceneParts('organs','stomach').find(d=>d.key==='stomach')
assert.equal(tissue(gastricWall),10)
assert.equal(tissue({...gastricWall,style:[1,'63758a',1,0]}),0)
assert.equal(tissue({...gastricWall,style:[1,gastricWall.style[1],.51,1]}),0)

// Paired studies and the inactive digestive organs use teaching colors.
for(const key of ['small','colon']){
  const wall=sceneParts('organs',key).find(d=>d.key===key)
  assert.equal(tissue(wall),11)
  assert.ok(grainStrength(tissue(wall))>0)
  assert.ok(grainStrength(tissue(wall))<grainStrength(tissue(gastricWall)))
  assert.equal(tissue({...wall,style:[1,'63758a',1,0]}),0)
  assert.equal(tissue({...wall,style:[1,wall.style[1],.28,1]}),0)
  for(const selection of ['inside','together']){
    const {parts}=detailView([wall],key,selection,false)
    assert.ok(parts.length>=2&&parts.every(d=>tissue(d)!==11))
  }
}

// A ray starting inside the closed tube crosses its surface an odd number
// of times. Check the full route, including bends hidden in a front view.
function checkUreter(raw,indices,side){
  const data=new DataView(raw.buffer)
  const vertices=Array.from({length:raw.length/12},(_,k)=>new Vector3(
    data.getInt16(k*12,true)/36000,data.getInt16(k*12+2,true)/36000+.86,data.getInt16(k*12+4,true)/36000))
  checkUreterPath(vertices,indices,side)
}
function checkUreterPath(vertices,indices,side){
  const ray=new Ray(new Vector3(),new Vector3(1,.031,.017).normalize()),hit=new Vector3()
  let previous,direction
  for(let i=0;i<=500;i++){
    ray.origin.fromArray(urinePoint(side,i/500))
    let count=0
    for(let k=0;k<indices.length;k+=3){
      if(ray.intersectTriangle(vertices[indices[k]],vertices[indices[k+1]],vertices[indices[k+2]],false,hit))count++
    }
    assert.equal(count%2,1,'Flow marker outside ureter '+side+' at sample '+i)
    if(previous){
      // At this sampling rate a sharp corner makes the camera jerk.
      const delta=ray.origin.clone().sub(previous)
      if(direction)assert.ok(delta.angleTo(direction)<Math.PI/12,'Abrupt ureter turn at '+i)
      direction=delta
      const step=delta.length()
      assert.ok(step>.0004&&step<.0006,'Unexpected change in marker speed')
    }
    previous=ray.origin.clone()
  }
}

assert.deepEqual(Object.fromEntries(heartParts.map(d=>[d.name,rounds(d)])),{
  heart:1,coronary_arteries:0,arch:2,vena_cava_superior:2
})
assert.ok(!sceneParts('vessels','veins').some(rounds))
assert.ok(!sceneParts('organs','heart',true).some(d=>d.surfaceKey))
// A 3 mm square has only one edge long enough to split. Neighbouring
// faces traverse the diagonal in opposite directions and share its midpoint.
const patch=subdivide({key:'heart',indices:new Uint16Array([0,1,2,2,3,0]),
  vertices:new Float32Array([[0,0],[.003,0],[.003,.003],[0,.003]].flatMap(([x,y])=>[x,y,0,0,0,1,1]))})
assert.equal(patch.vertices.length,5*7)
assert.equal(patch.indices.length,12)
assert.equal(patch.indices.filter(i=>i===4).length,4)
function faceNormal({vertices:v,indices:f},i){
  const a=f[i]*7,b=f[i+1]*7,c=f[i+2]*7
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
  const u=v[c]-v[a],t=v[c+1]-v[a+1],w=v[c+2]-v[a+2]
  return [y*w-z*t,z*u-x*w,x*t-y*u]
}
// Aim through a triangle on each decoded region from either side.
async function checkSpinePicking(parts){
  const {pick,transform}=await import('../docs/renderer.js')
  const bones=parts.filter(d=>d.name.startsWith('spine_')).map(d=>({...d,key:'spine'}))
  assert.equal(bones.length,3)
  for(const {vertices,indices,name} of bones){
    const center=[0,1,2].map(k=>indices.slice(0,3).reduce((sum,i)=>sum+vertices[7*i+k],0)/3)
    for(const yaw of [-.85,Math.PI-.85]){
      const view={rot:transform(yaw,0),center}
      assert.equal(pick(bones,view,0,0,'parts'),name)
      assert.equal(pick(bones,view,0,0,'skeleton'),'spine')
    }
  }
}
await MeshoptDecoder.ready
for(const [file,records] of [['prostate',male],['female',female]]){
  const bytes=await fs.readFile(new URL('../docs/'+file+'.bin',import.meta.url))
  if(file==='prostate')assert.deepEqual(Buffer.from(prostateBytes),bytes)
  const parts=Object.entries(records).map(([name,d])=>({...d,name}))
  decodeParts(parts,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length))
  if(file==='female')await checkSpinePicking(parts)
  let offset=0
  for(const {name,bytes:[start,v,i,n,m],vertices,indices,min,max} of parts){
    assert.equal(start,offset)
    offset+=v+i
    assert.equal(vertices.length,n*7)
    assert.equal(indices.length,m)
    assert.ok(m>0&&m%3===0&&indices.every(index=>index<n),name)
    for(let j=0;j<n*7;j+=7)for(let k=0;k<3;k++){
      assert.ok(vertices[j+k]>=min[k]&&vertices[j+k]<=max[k],name)
    }
  }
  assert.equal(offset,bytes.length)
  if(file==='female'){
    const {femaleBladder}=await import('../docs/anatomy-labels.js')
    const bladder=parts.find(d=>d.name==='bladder')
    const point=surfacePoint([{...bladder,key:'bladder'}],'bladder',femaleBladder)
    assert.ok(Math.abs(point[0])<.01&&point[1]>bladder.max[1]-.025)
    // Keep all source triangles around the eye sockets, jaw and teeth.
    for(const [name,count] of Object.entries({skull:79314,mandible:7476,teeth:28716})){
      assert.equal(records[name].bytes[4],count)
    }
    // Check every child triangle before smoothing the female brain folds.
    const {femaleBrainSurface}=await import('../docs/anatomy-surface.js')
    for(const name of ['brain','brainstem','cerebellum']){
      const mesh={...parts.find(d=>d.name===name),key:'brain',referenceGeo:{}}
      const smooth=femaleBrainSurface(mesh)
      assert.equal(smooth.name,name)
      assert.deepEqual(smooth.vertices.subarray(0,mesh.vertices.length),mesh.vertices)
      assert.ok(smooth.vertices.every(Number.isFinite))
      if(name==='cerebellum'){
        assert.ok(smooth.indices.length>mesh.indices.length*3)
        assert.ok(smooth.indices.length<mesh.indices.length*4)
      }
      let offset=0
      for(let j=0;j<mesh.indices.length;j+=3){
        const parent=faceNormal(mesh,j)
        const [a,b,c]=mesh.indices.subarray(j,j+3)
        const cut=(u,v)=>splitEdge(name==='cerebellum'?'female-cerebellum':name,mesh.vertices,u,v)
        const children=1+cut(a,b)+cut(b,c)+cut(c,a)
        for(let i=0;i<children;i++,offset+=3){
          const child=faceNormal(smooth,offset)
          const dot=parent.reduce((sum,x,k)=>sum+x*child[k],0)
          assert.ok(dot>0||parent.every(x=>x===0),name+' reversed or collapsed face')
        }
      }
      assert.equal(offset,smooth.indices.length)
    }
    // In the female reference both dental arches share one mesh.
    // Move the lower arch rigidly with the chin, leaving the upper fixed.
    const {jawScene,jawMask,jawSurface}=await import('../docs/jaw.js')
    const head=parts.filter(d=>['mandible','teeth','skull'].includes(d.name)).map(d=>({...d,referenceGeo:{}}))
    const scene=jawScene(head)
    const teeth=head.find(d=>d.name==='teeth'),mask=jawMask(teeth)
    const jaw=scene.items.find(d=>d.name==='mandible')
    const bone=head.find(d=>d.name==='mandible')
    const isolated=jawSurface(bone),moving=jawMask(bone)
    assert.ok(moving.includes(0)&&moving.includes(1))
    assert.equal(isolated.indices.length,bone.indices.filter(i=>moving[i]).length*16)
    assert.ok(isolated.indices.every(i=>i>=moving.length||moving[i]))
    assert.deepEqual(isolated.vertices,jaw.rest)
    assert.deepEqual(isolated.indices,jaw.indices)
    const [row,upper]=scene.items.filter(d=>d.name==='teeth')
    assert.deepEqual(row.indices,teeth.indices.filter(i=>mask[i]))
    assert.deepEqual(upper.indices,teeth.indices.filter(i=>!mask[i]))
    assert.equal(upper.vertices,teeth.vertices)
    assert.equal(upper.vertices,upper.rest)
    assert.equal(upper.style,teeth.style)
    assert.equal(row.paintedBone,true)
    assert.equal(scene.items.find(d=>d.name==='skull'),head.find(d=>d.name==='skull'))
    const count=mask.reduce((n,x)=>n+x,0)
    assert.ok(count>2000&&mask.length-count>2000)
    for(let i=0;i<teeth.indices.length;i+=3){
      const [a,b,c]=teeth.indices.subarray(i,i+3)
      assert.equal(mask[a],mask[b])
      assert.equal(mask[b],mask[c])
    }
    const {checkChinMotion}=await import('./anatomy-motion.mjs')
    checkChinMotion(scene,jaw,'female')
    let chin=0
    for(let i=7;i<jaw.rest.length;i+=7)if(jaw.rest[i+2]>jaw.rest[chin+2])chin=i
    const distance=(a,b,i)=>Math.hypot(a[chin+1]-b[i+1],a[chin+2]-b[i+2])
    for(const t of [.25,.5,.75]){
      scene.move(t)
      assert.ok(jaw.vertices[chin+1]<jaw.rest[chin+1])
      for(let j=0;j<mask.length;j++){
        const i=j*7
        if(mask[j]){
          assert.ok(row.vertices[i+1]<row.rest[i+1])
          assert.ok(Math.abs(distance(jaw.rest,row.rest,i)-distance(jaw.vertices,row.vertices,i))<1e-6)
        }else assert.equal(row.vertices[i+1],row.rest[i+1])
      }
    }
    scene.move(1)
    for(const part of [jaw,row])assert.deepEqual(part.vertices,part.rest)
    // Regressions in the upstream fit crossed the midline at the sternum
    // and left one clavicle and the corresponding ribs visibly displaced.
    for(const name of ['chest_muscles','clavicle','ribs','deltoid','humerus','hand']){
      const left=records[name+'_l'],right=records[name+'_r']
      assert.ok(left.min[0]>0&&right.max[0]<0,name)
      for(const bound of ['min','max']){
        for(const axis of [1,2])assert.ok(Math.abs(left[bound][axis]-right[bound][axis])<.004,name)
      }
    }
    for(const side of ['l','r']){
      const hand=records['hand_'+side],arm=records['forearm_'+side]
      assert.ok(hand.max[1]>=arm.min[1]&&hand.max[1]-arm.min[1]<.015)
      assert.ok(hand.min[0]>=records.skin.min[0]&&hand.max[0]<=records.skin.max[0])
    }
    // After entering the hollow tube, a ray from the route should meet
    // both the inner and outer surfaces, including around the tight bend.
    const {eggPoint}=await import('../docs/egg-path.js')
    const original=parts.find(d=>d.name==='fallopian_tube_l')
    for(const tube of [original,subdivide(original)]){
      const points=Array.from({length:tube.vertices.length/7},(_,i)=>new Vector3().fromArray(tube.vertices,i*7))
      const ray=new Ray(new Vector3(),new Vector3(.01,.03,1).normalize()),hit=new Vector3()
      const ids=tube.indices
      for(let i=20;i<400;i++){
        ray.origin.fromArray(eggPoint(.1+i*.002))
        let crossings=0
        for(let j=0;j<ids.length;j+=3){
          if(ray.intersectTriangle(points[ids[j]],points[ids[j+1]],points[ids[j+2]],false,hit))crossings++
        }
        assert.ok(crossings>=2&&crossings%2===0,'Egg marker off route at sample '+i)
      }
    }
    const blob=await fs.readFile(new URL('../docs/female-lite.bin',import.meta.url))
    const buffer=blob.buffer.slice(blob.byteOffset,blob.byteOffset+blob.length)
    let cursor=0,light=0,full=0
    for(const part of parts){
      full+=part.vertices.length
      if(!part.motion){light+=part.vertices.length;continue}
      const [start,n,size,count]=part.motion
      assert.equal(start,cursor)
      cursor+=2*n+size
      const preview=motionGeometry(part,buffer)
      light+=preview.vertices.length
      assert.equal(preview.vertices.length,7*n)
      assert.ok(preview.vertices.every(Number.isFinite))
      assert.ok(count>0&&count%3===0&&count<part.indices.length)
      assert.ok(preview.indices.length===count&&preview.indices.every(index=>index<n))
    }
    assert.equal(cursor,blob.length)
    assert.ok(light<full*.4)
    assert.throws(()=>motionGeometry(parts.find(d=>d.motion),new ArrayBuffer(0)))
  }
  const comparison=parts.filter(d=>['small_intestine','colon'].includes(d.name))
    .map(d=>({...d,key:meshes[d.name].key,referenceGeo:{}}))
  const loops=file==='female'?structureContext(comparison,'colon','inside').frameParts:[]
  assert.ok(loops.every(d=>d.surfaceKey==='female-intestines'))
  if(file==='female')assert.equal(loops.length,2)
  for(const part of [...loops,...parts.filter(d=>referenceFor(d.key)||d.key==='bladder')]){
    assert.equal(rounds(part)||0,({uterus:1,ovaries:2,prostate:2,tubes:1,bladder:2,small:1,colon:1})[part.key]??0)
    if(!rounds(part))continue
    let mesh=part
    for(let level=0;level<rounds(part);level++){
      const next=subdivide(mesh,level?.000125:.0005)
      assert.deepEqual(next.vertices.subarray(0,mesh.vertices.length),mesh.vertices)
      assert.ok(next.vertices.every(Number.isFinite))
      if(part.name==='uterus'){
        assert.ok(next.indices.length>mesh.indices.length)
        assert.ok(next.indices.length<4*mesh.indices.length)
      }else assert.equal(next.indices.length,4*mesh.indices.length)
      let offset=0
      for(let j=0;j<mesh.indices.length;j+=3){
        const parent=faceNormal(mesh,j)
        const [a,b,c]=mesh.indices.subarray(j,j+3)
        const cut=(u,v)=>splitEdge(part.name,mesh.vertices,u,v)
        const children=1+cut(a,b)+cut(b,c)+cut(c,a)
        for(let i=0;i<children;i++,offset+=3){
          const child=faceNormal(next,offset)
          const alignment=parent.reduce((sum,x,k)=>sum+x*child[k],0)
          assert.ok(alignment>=0,part.name+' reversed face')
          if(parent.some(x=>x!==0))assert.ok(alignment>0,part.name+' collapsed face')
        }
      }
      assert.equal(offset,next.indices.length)
      mesh=next
    }
  }
}
// Separating the pair must preserve all 13,631 triangles from the combined mesh.
assert.equal(female.fallopian_tube_l.bytes[4]+female.fallopian_tube_r.bytes[4],13631*3)
assert.ok(female.fallopian_tube_l.min[0]>0&&female.fallopian_tube_r.max[0]<0)
assert.ok(female.breast_l.min[0]>0&&female.breast_r.max[0]<0)
assert.ok(female.ovary_l.min[0]>female.uterus.max[0]&&female.ovary_r.max[0]<female.uterus.min[0])
for(const [key,choices] of Object.entries({
  pelvis:['male','female'],tubes:['l','r','together'],ovaries:['l','r','together'],
  uterus:['together'],mammary:['l','r'],
  brain:['skull','brainstem','cerebellum'],skull:['jaws','teeth'],
  heart:['trace','isolated'],lungs:['withHeart'],
  liver:['together','inside'],gallbladder:['together','inside'],
  small:['together','inside'],colon:['together','inside'],
  trachea:['airways','lungs'],bronchi:['airways','lungs'],
  spine:Object.keys(spineRegions),arteries:Object.keys(vesselRegions.arteries),
  veins:Object.keys(vesselRegions.veins)
})){
  for(const choice of choices){
    const suffix=studySuffix(key,choice)
    assert.ok(suffix)
    assert.equal(sharedStudy('#'+key+suffix,key),choice)
  }
  assert.equal(studySuffix(key,''),'')
  for(const suffix of ['','@0','@100','@left@20','@constructor','@unknown']){
    assert.equal(sharedStudy('#'+key+suffix,key),undefined)
  }
}
assert.equal(sharedStudy('#veins@head','veins'),undefined)
assert.equal(sharedStudy('#heart@60-beat','heart'),undefined)
// Landscape close-ups reserve eight pixels beyond either side of the
// fitted lung. On wider screens the usual centred view still fits.
for(const w of [167,187,250,340]){
  const {cx,width}=lungViewport(w,45)
  assert.ok(cx-width/2>=53-1e-6&&cx+width/2<=w-8+1e-6)
  assert.equal(width,Math.min(w*.68,w-61))
  if(w===340)assert.equal(cx,w/2)
}
for(const [mesh,view] of Object.entries({
  lobe85:'right-upper',lobe86:'right-middle',lobe87:'right-lower',
  lobe88:'left-upper',lobe89:'left-lower'
})){
  assert.equal(studySuffix('lungs',mesh),'@'+view)
  assert.equal(sharedStudy('#lungs@'+view,'lungs'),mesh)
  assert.equal(sharedStudy('#hands@'+view,'hands'),undefined)
}
for(const view of ['left-middle','right-upper-extra','lobe85','40-in-airways']){
  assert.equal(sharedStudy('#lungs@'+view,'lungs'),undefined)
}
assert.equal(sharedStudy('#uterus@left','uterus'),undefined)
assert.equal(sharedStudy('#pelvis@female','tubes'),undefined)
for(const key of ['uterus','ovaries','tubes']){
  const source=sceneParts('organs',key)
  const view=detailView(source,key,'together',false)
  assert.equal(view.selection,'together')
  assert.ok(view.parts.every(d=>d.surfaceKey==='pelvis-female'))
  assert.ok(source.every(d=>!d.surfaceKey))
  assert.deepEqual(view.parts.map(d=>rounds(d)||0).sort(),[1,1,1,2,2])
  assert.deepEqual(view.parts.map(d=>d.name).sort(),['fallopian_tube_l','fallopian_tube_r','ovary_l','ovary_r','uterus'])
  assert.deepEqual(detailView(source,key,'',false).parts,source)
  const body=sceneParts('organs',key,true,'female')
  assert.equal(detailView(body,key,'together',true).parts,body)
}
for(const sex of ['female','male']){
  const model=sceneParts('organs','',false,sex)
  const comparison=pelvicOrgans(sex)
  const located=pelvicOrgans(sex,true)
  const organs=parts=>parts.filter(d=>d.group==='organs')
  assert.ok(comparison.every(d=>d.surfaceKey==='pelvis-'+sex))
  assert.ok(located.every(d=>!d.surfaceKey))
  assert.deepEqual(organs(located),organs(comparison).map(({surfaceKey,...d})=>d))
  assert.equal(rounds(comparison.find(d=>d.key==='bladder')),2)
  assert.ok(comparison.filter(d=>d.group==='skeleton').every(d=>!rounds(d)))
  for(const group of ['skeleton','skin']){
    const context=located.filter(d=>d.group===group)
    assert.ok(context.length>1&&context.every(d=>d.style[2]<.4))
  }
  assert.equal(model.filter(d=>d.name.startsWith('lobe')).length,5)
  for(const key of ['uterus','ovaries','tubes','vagina','mammary','prostate']){
    const expected=referenceFor(key)===sex
    assert.equal(model.some(d=>d.key===key),expected,key)
    assert.equal(comparison.some(d=>d.key===key),expected&&key!=='mammary',key)
  }
  assert.ok(comparison.some(d=>d.key==='pelvis'&&d.style[2]<.3))
  assert.ok(comparison.some(d=>d.key==='bladder'&&d.style[2]<.5))
  for(const key of Object.keys(articles.human)){
    const context=sceneParts(articleLayer(key),key,true,sex)
    assert.ok(context.some(d=>d.key===key&&d.style[2]===1),key)
    assert.ok(context.every(d=>!referenceFor(d.key)||referenceFor(d.key)===(referenceFor(key)??sex)),key)
  }
}
console.log('Adult references, organ selection and pelvic comparisons OK')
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
  // The lobes share an article key. The closest surface must win
  // regardless of draw order, including when viewing from behind.
  const lung=['lobe85','lobe86'].map((name,i)=>({...triangle('heart',.1*i,.2),name,key:'lungs'}))
  for(const parts of [lung,lung.slice().reverse()]){
    assert.equal(pick(parts,view,0,0,'parts'),'lobe86')
    assert.equal(pick(parts,{...view,rot:[-1,0,0,0,1,0,0,0,-1]},0,0,'parts'),'lobe85')
    assert.equal(pick(parts,view,.3,0,'parts'),'')
    assert.equal(pick(parts,view,0,0,'organs'),'lungs')
  }
  // In a cutaway the solid middle lobe wins through a faded lower
  // lobe, but tapping the exposed rim still selects the lower lobe.
  const middle={...triangle('heart',0,.1),name:'lobe86',key:'lungs'}
  const lower={...triangle('heart',.1,.3),name:'lobe87',key:'lungs'}
  const shell={...triangle('heart',.2,.5),name:'lung_r',key:'lungs'}
  for(const parts of [[shell,middle,lower],[lower,middle,shell]]){
    assert.equal(pickLobe(parts,view,0,0),'lobe87')
    const cutaway=highlightLobe(parts,'lobe86')
    assert.equal(pickLobe(cutaway,view,0,0),'lobe86')
    assert.equal(pickLobe(cutaway,view,.12,0),'lobe87')
    assert.equal(pickLobe(parts,view,.21,0),'')
  }
  const pelvic=['pelvis','bladder','uterus'].map((key,i)=>({...triangle('heart',.15-.04*i,[.2,.1,.03][i]),key}))
  pelvic[0].group='skeleton'
  pelvic.push({...triangle('heart',.19,.3),key:'skin',group:'skin'})
  for(const parts of [pelvic,pelvic.slice().reverse()]){
    assert.equal(pick(parts,view,0,0,'pelvic'),'uterus')
    assert.equal(pick(parts,view,0,.06,'pelvic'),'bladder')
    assert.equal(pick(parts,view,0,.12,'pelvic'),'')
  }
  const radius=spineTurnRadius([{vertices:[1,0,2,0,0,0,0,4,8,6,0,0,0,0]}],[1,0,2])
  assert.equal(radius,5)
  assert.deepEqual(fitSpineTurn(167,45,radius,11),{cx:106,scale:11})
  assert.deepEqual(fitSpineTurn(167,45,radius,14),{cx:106,scale:11})
  assert.deepEqual(fitSpineTurn(250,45,radius,11),{cx:125,scale:11})
  const neck={...triangle('spine',0,.003),name:'spine_cervical'}
  const thoracic={...triangle('spine',0,.003),name:'spine_thoracic'}
  for(let i=0;i<thoracic.vertices.length;i+=7)thoracic.vertices[i]+=.008
  thoracic.min[0]+=.008
  thoracic.max[0]+=.008
  const column=[triangle('ribs',.1,.2),neck,thoracic]
  assert.equal(spineAt(column,view,0,0,1000,false),'cervical')
  assert.equal(spineAt(column,view,-9,0,1000,false),'')
  assert.equal(spineAt(column,view,-9,0,1000,true),'cervical')
  assert.equal(spineAt(column,view,4,0,1000,true),'')
  assert.equal(spineAt(column,view,8,0,1000,true),'thoracic')
  assert.equal(spineAt(column,view,-6,-6,1000,false),'')
  assert.equal(spineAt(column,view,-6,-6,1000,true),'cervical')
  assert.equal(spineAt(column,view,14,-6,1000,true),'thoracic')
  assert.equal(spineAt(column,view,4,-9,1000,true),'')
  assert.equal(spineAt(column,view,30,0,1000,true),'')
  const ribs=triangle('ribs',.15,.2),heart=triangle('heart',.04,.1)
  // The split follows the screen, even when the body is off center.
  const chest={...triangle('ribs',.2,.2),key:'chest',group:'muscles'}
  for(const parts of [[ribs,chest],[chest,ribs]]){
    const split={...view,center:[.01,0,0],split:true,extent:[4,2]}
    assert.equal(pick(parts,{...split,splitAt:.55},.02,0,'muscles'),'ribs')
    assert.equal(pick(parts,{...split,splitAt:.45},-.02,0,'muscles'),'chest')
    assert.equal(pick(parts,split,-.02,0,'muscles'),'ribs')
    assert.equal(pick(parts,split,.02,0,'muscles'),'chest')
    assert.equal(pick(parts,view,-.02,0,'muscles'),'chest')
  }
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
const movingBones=new Map([
  ['hand_l',[[wristScene,wrist],[elbowScene,elbow]]],
  ['forearm_l',[[elbowScene,elbow]]],
  ['foot_l',[[ankleScene,ankle]]],
  ['patella_l',[[kneeScene,knee]]]
])
const urinary=detailView(sceneParts('organs','kidneys'),'kidneys','urinary',false)
const renalParts=urinary.parts.filter(part=>part.key==='kidneys')
assert.equal(renalParts.length,2)
for(const [filename,field] of [['model','bytes'],['lite','lite']]){
  const buffer=await fs.readFile(new URL('../docs/'+filename+'.bin',import.meta.url))
  const file=buffer.byteOffset?buffer.buffer.slice(buffer.byteOffset):buffer.buffer
  decodeParts(renalParts,file,field==='lite')
  // The default paired view should reveal the sac even with an opaque liver.
  const {pick,transform}=await import('../docs/renderer.js')
  const {digestivePairs}=await import('../docs/anatomy-detail.js')
  const spine=Object.keys(spineRegions).map(region=>({name:'spine_'+region,...meshes['spine_'+region]}))
  decodeParts(spine,buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length),field==='lite')
  if(field==='lite')for(const part of spine)Object.assign(part,part.preview)
  await checkSpinePicking(spine)
  const pair=['liver','gallbladder'].map(name=>({...meshes[name],name}))
  decodeParts([...pair,gastricWall],buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length),field==='lite')
  if(field==='lite')for(const part of pair)Object.assign(part,part.preview)
  for(const center of [[-.05,1.14,.063],[-.044,1.15,.055],[-.04,1.155,.05]]){
    const visible=pitch=>pick(pair,{rot:transform(-.27,pitch),center},0,0,'organs')
    assert.equal(visible(0),'liver')
    assert.equal(visible(digestivePairs.get('liver').pitch),'gallbladder')
  }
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
    if(field==='bytes'&&(name==='mandible'||name==='teeth'))checkJawMesh(name,raw,indices)
    if(['quadriceps_l','hamstrings_l','calf_l','shin_muscles_l','hand_muscles_l','forearm_muscles_l'].includes(name))checkLimbMuscle(name,raw)
    assert.ok(new Uint16Array(indices.buffer).every(x=>x<n),name)
    if(part.key==='ureter')checkUreter(raw,new Uint16Array(indices.buffer),name==='ureter_l'?0:1)
    const levels=rounds(part.key==='ureter'?{...part,name,surfaceKey:'urinary'}:
      name.startsWith('vena_cava_')||part.key==='spine'?{...part,name,surfaceKey:part.key}:
      heartParts.find(d=>d.name===name)??{...part,name})
    if(part.key==='ribs'||part.key==='pelvis')assert.equal(levels,1,name)
    if(part.key==='pelvis')assert.equal(rounds({...part,surfaceKey:'comparison'}),0)
    if(['brainstem','liver','pancreas'].includes(name))assert.equal(levels,name==='pancreas'?2:1,name)
    const limb=['patella','hands','feet','forearm','shin','femur','humerus','clavicle','scapula'].includes(part.key)
    if(limb)assert.equal(levels,1,name)
    if(field==='bytes'&&(levels||name==='patella_l')){
      const src=new DataView(raw.buffer),vertices=new Float32Array(n*7)
      for(let k=0;k<n;k++){
        for(let j=0;j<3;j++){
          vertices[k*7+j]=src.getInt16(k*12+j*2,true)/36000+(j===1?.86:0)
          vertices[k*7+3+j]=src.getInt8(k*12+6+j)/127
        }
        vertices[k*7+6]=raw[k*12+9]/255
      }
      if(name==='esophagus')checkSwallowMesh(vertices,new Uint16Array(indices.buffer))
      if(name==='arch')smoothArch(vertices)
      let mesh={key:part.key,name,vertices,indices:new Uint16Array(indices.buffer)}
      for(const [create,pivot] of movingBones.get(name)??[]){
        const scene=create([mesh])
        const [bone]=scene.items
        assert.ok(bone.paintedBone)
        const rest=bone.vertices.slice()
        assert.deepEqual(rest.subarray(0,vertices.length),vertices)
        assert.equal(bone.indices.length,mesh.indices.length*4)
        let degenerate=0
        for(let j=0;j<mesh.indices.length;j+=3){
          const normal=faceNormal(mesh,j)
          if(normal.every(x=>x===0)){degenerate++;continue}
          for(let k=0;k<12;k+=3){
            const child=faceNormal(bone,j*4+k)
            assert.ok(normal.reduce((sum,x,i)=>sum+x*child[i],0)>0,name+' face winding')
          }
        }
        // Six source triangles in the left foot have no orientation.
        assert.equal(degenerate,name==='foot_l'?6:0,name)
        // Check the entire hand sweep against the left zoom controls
        // in the 167 px viewer on a 321 × 320 landscape phone.
        if(name==='hand_l'&&create===elbowScene){
          const {elbowMotion}=await import('../docs/elbow.js')
          const {scale,shift}=elbowMotion.landscapeFrame(167,272,45)
          const r=transform(elbowMotion.yaw,0)
          const [cx,,cz]=elbowMotion.mid
          const v=bone.vertices
          for(let step=0;step<=50;step++){
            scene.move(step/100)
            let left=Infinity,right=-Infinity
            for(let j=0;j<v.length;j+=7){
              const x=167/2+shift+scale*((v[j]-cx)*r[0]+(v[j+2]-cz)*r[2])
              left=Math.min(left,x)
              right=Math.max(right,x)
            }
            assert.ok(left>=50&&right<=162,'hand clearance at '+step+'%')
          }
          assert.equal(elbowMotion.landscapeFrame(203,272,45).shift,0)
        }
        for(const t of [.25,.5,.75,0]){
          scene.move(t)
          for(let j=vertices.length;j<rest.length;j+=7){
            const radius=v=>Math.hypot(v[j+1]-pivot[1],v[j+2]-pivot[2])
            assert.ok(Math.abs(radius(bone.vertices)-radius(rest))<1e-6)
          }
        }
        assert.deepEqual(bone.vertices,rest)
        assert.deepEqual(bone.rest,rest)
      }
      for(let level=0;level<levels;level++){
        const original=mesh.vertices.slice()
        const next=subdivide(mesh,level?.000125:.0005)
        assert.equal(next.key,part.key,name)
        assert.equal(next.name,name)
        if(name==='brain')assert.ok(next.indices.some(index=>index>65535))
        assert.deepEqual(next.vertices.subarray(0,original.length),original,name)
        assert.ok(next.vertices.every(Number.isFinite),name)
        assert.ok(next.indices.every(x=>x<next.vertices.length/7),name)
        let offset=0
        const ureter=part.key==='ureter'
        if(ureter){
          const points=Array.from({length:next.vertices.length/7},(_,i)=>new Vector3().fromArray(next.vertices,i*7))
          checkUreterPath(points,next.indices,name==='ureter_l'?0:1)
        }
        const roundedBone=limb||['spine','ribs','pelvis'].includes(part.key)
        const adaptive=['heart','liver','pancreas','brainstem'].includes(name)
        if(adaptive){
          assert.ok(next.indices.length>mesh.indices.length)
          assert.ok(next.indices.length<mesh.indices.length*4)
        }else assert.equal(next.indices.length,mesh.indices.length*4)
        for(let j=0;j<mesh.indices.length;j+=3){
          const normal=faceNormal(mesh,j)
          const [a,b,c]=mesh.indices.subarray(j,j+3)
          if(roundedBone||ureter)for(const [i,u,v] of [[1,a,b],[5,b,c],[2,c,a]]){
            const mid=next.indices[offset+i]*7
            const delta=[0,1,2].map(k=>next.vertices[mid+k]-(original[7*u+k]+original[7*v+k])/2)
            assert.ok(Math.hypot(...delta)<=(ureter?.0001001:.0002501),name+' excessive bend')
          }
          const children=1+splitEdge(name,original,a,b)+splitEdge(name,original,b,c)+splitEdge(name,original,c,a)
          for(let t=0;t<children;t++,offset+=3){
            const child=faceNormal(next,offset)
            const alignment=normal.reduce((sum,x,k)=>sum+x*child[k],0)
            assert.ok(alignment>=0,name+' reversed face')
            if((adaptive||roundedBone||ureter)&&normal.some(x=>x!==0))assert.ok(alignment>0,name+' collapsed face')
          }
        }
        assert.equal(offset,next.indices.length)
        mesh=next
      }
      if(name==='arch'){
        const before={...mesh,vertices:mesh.vertices.slice()}
        alignArchRims(mesh)
        let changed=0
        const v=mesh.vertices
        for(let i=0;i<v.length;i+=7){
          const d=Math.hypot(v[i]-before.vertices[i],v[i+2]-before.vertices[i+2])
          if(!d)continue
          changed++
          assert.ok(d<.0008)
          assert.equal(v[i+1],Math.fround(1.359))
          assert.ok(Math.abs(Math.hypot(v[i]-.006,v[i+2]-.0245)-.012)<1e-8)
        }
        for(let j=0;j<mesh.indices.length;j+=3){
          const a=faceNormal(before,j),b=faceNormal(mesh,j)
          if(a.some(x=>x!==0))assert.ok(a.reduce((sum,x,k)=>sum+x*b[k],0)>0,'arch rim winding')
        }
        assert.ok(changed>0)
      }
    }
  }
  console.log(filename+'.bin — '+Object.keys(meshes).length+' meshes decoded')
}
assert.deepEqual([...landmarks],[],'Unmatched anatomy labels')
// Equal normals across a shallow facet should not leave a dark line on
// magnified bone. A deeper groove still needs a visible contact shadow.
{
  const {software}=await import('../docs/software.js')
  let red
  const engine=software({width:65,height:65,getContext:()=>({
    createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:image=>{red=image.data[4*(32*65+32)]}
  })})
  const view={rot:[1,0,0,0,1,0,0,0,1],center:[0,0,0],extent:[100,100],articulating:true}
  function groove(slope,group='skeleton',surfaceKey){
    const vertices=[-.012,0,.012].flatMap(x=>[-.012,.012].flatMap(y=>
      [x,y,Math.abs(x)*slope,0,0,1,1]))
    engine.draw([{group,surfaceKey,vertices,style:[1,'bc9876',1,0],
      indices:[0,2,1,1,2,3,2,4,3,3,4,5]}],view)
    return red
  }
  const flat=groove(0)
  assert.ok(flat>0)
  assert.equal(groove(.08),flat)
  assert.ok(groove(.7)<flat-10)
  const vessel=slope=>groove(slope,'vessels','heart')
  assert.equal(vessel(.08),vessel(0))
  assert.ok(vessel(.7)<vessel(0)-10)
  assert.ok(groove(.08,'muscles')<groove(0,'muscles'))
  // A stationary close-up should not darken a groove just because
  // its direction changes from vertical to diagonal in the image.
  view.articulating=false
  const values=[]
  for(let i=0;i<=9;i++){
    const angle=i*Math.PI/36,c=Math.cos(angle),s=Math.sin(angle)
    view.rot=[c,-s,0,s,c,0,0,0,1]
    assert.equal(groove(.08),groove(0))
    assert.ok(groove(.7)<groove(0)-10)
    values.push(groove(.5))
  }
  assert.ok(Math.max(...values)-Math.min(...values)<=3)
}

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
  // A red key must still match its selected mesh instead of turning cyan.
  parts[0].hover=2
  engine.draw(parts,view)
  assert.ok(frame[0]>original[0]&&frame[0]>frame[1]&&frame[0]>frame[2])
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


import {filterJourneys,routeSubjects,nextUnfinished,progress} from '../docs/journeys.js'
const start = new Map()
const storage={getItem:k=>start.get(k)??null}
const oldStore=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
Object.defineProperty(globalThis,'localStorage',{value:storage, configurable:true})
try {
  assert.deepEqual(filterJourneys('', 'new'), routes)
  // Broken progress should offer Start, without losing another valid journey.
  const [malformed,outdated,valid]=routes
  const checkNew=r=>{
    const p=progress(r)
    assert.deepEqual(p,{done:false,resume:false,at:0,action:ui.journeys.start},r.id)
    assert.equal(stepURL(r,p.at),stepURL(r,0),r.id)
    assert.ok(filterJourneys('','new').includes(r),r.id)
    assert.ok(!filterJourneys('','resume').includes(r),r.id)
    assert.ok(!filterJourneys('','done').includes(r),r.id)
  }
  start.set('wiki3d-route-'+malformed.id,'{broken')
  start.set('wiki3d-route-'+outdated.id,JSON.stringify({path:'missing/stop',done:true}))
  start.set('wiki3d-route-'+valid.id,JSON.stringify({path:valid.steps[1]}))
  const checkResume=()=>{
    assert.deepEqual(progress(valid),{done:false,resume:true,at:1,action:ui.journeys.resume})
    assert.deepEqual(filterJourneys('','resume'),[valid])
  }
  checkNew(malformed)
  checkNew(outdated)
  checkResume()
  const read=storage.getItem
  try {
    storage.getItem=()=>{throw new Error('Storage blocked')}
    checkNew(valid)
  } finally {
    storage.getItem=read
  }
  checkResume()
  start.clear()
  assert.deepEqual(nextUnfinished(routes.at(-1)),{route:routes[0],at:0})
  start.set('wiki3d-route-'+routes[1].id, JSON.stringify({path:routes[1].steps[0],done:true}))
  start.set('wiki3d-route-'+routes[2].id, JSON.stringify({path:routes[2].steps[1]}))
  assert.deepEqual(nextUnfinished(routes[0]),{route:routes[2],at:1})
  start.clear()
  for(const r of routes){
    for(const subject of routeSubjects(r))assert.ok(filterJourneys(subject).includes(r))
    start.set('wiki3d-route-'+r.id, JSON.stringify({path:r.steps[1]}))
    assert.deepEqual(filterJourneys('','resume'),[r])
    start.set('wiki3d-route-'+r.id, JSON.stringify({path:r.steps.at(-1),done:true}))
    assert.ok(filterJourneys('', 'done').includes(r))
  }
  assert.equal(filterJourneys('','new').length,0)
  assert.deepEqual(filterJourneys('','done'),routes)
  assert.equal(nextUnfinished(routes[0]),null)
  start.delete('wiki3d-route-'+routes[0].id)
  assert.equal(nextUnfinished(routes[0]),null)
  assert.deepEqual(nextUnfinished(routes[1]),{route:routes[0],at:0})
} finally {
  if(oldStore)Object.defineProperty(globalThis,'localStorage',oldStore)
  else delete globalThis.localStorage
}
console.log('Subject and progress filters OK')

// A narrow opaque strip misses every pixel centre but crosses one of the
// two sample columns in the second pixel. Keep its colour through resolve.
{
  const {software}=await import('../docs/software.js')
  let frame
  const canvas={width:5,height:3,getContext:()=>({
    createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:image=>{frame=image.data}
  })}
  const engine=software(canvas)
  const view={rot:[1,0,0,0,1,0,0,0,1],center:[0,0,0],extent:[2/5,2/3]}
  const strip={style:[1,'bc3543',1,0],group:'vessels',indices:[0,1,2,2,1,3],
    vertices:[-.85,-2,0,0,0,1,1, -.65,-2,0,0,0,1,1,
              -.85, 2,0,0,0,1,1, -.65, 2,0,0,0,1,1]}
  engine.draw([strip],view)
  for(const i of [4,24,44]){
    assert.equal(frame[i+3],128)
    assert.ok(frame[i]>frame[i+1] && frame[i]>100)
  }
  engine.draw([strip],view,true)
  assert.ok(frame.every(v=>v===0))
  engine.draw([strip],view)
  assert.equal(frame[27],128)
  // Stopping a joint demonstration restores coverage without moving
  // the camera or changing the pose.
  const joint={...strip,dynamic:true,group:'skeleton'}
  for(const articulating of [true,false,true,false]){
    engine.draw([joint],{...view,articulating})
    assert.equal(frame[27],articulating?0:128)
  }
  // A paused heartbeat retains its contraction. Thin branches should
  // regain coverage even if the heart stops at maximum contraction.
  for(const pulse of [0,-.025,-.057]){
    const vessel={...strip,pulse}
    engine.draw([vessel],{...view,beating:true})
    assert.equal(frame[27],0)
    engine.draw([vessel],{...view,beating:false})
    assert.equal(frame[27],128)
    engine.draw([vessel],view,true)
    assert.equal(frame[27],0)
  }
  const airway={...strip,stretch:breathTransform('trachea',1)}
  engine.draw([airway],{...view,breathing:true})
  assert.equal(frame[27],0)
  engine.draw([airway],view)
  assert.equal(frame[27],128)
  // A translucent lung must blend with the narrow bronchus at each
  // sample before resolve. During motion only the lung covers the pixel.
  const branch={...airway,key:'bronchi'}
  const lobe={key:'lungs',cutaway:true,style:[1,'89bedc',.28,1],indices:strip.indices,
    vertices:[-3,-2,.1,0,0,1,1, 3,-2,.1,0,0,1,1,
              -3, 2,.1,0,0,1,1, 3, 2,.1,0,0,1,1]}
  const cutaway=[branch,lobe]
  for(const moving of [false,true]){
    engine.draw(cutaway,{...view,breathing:true},moving)
    assert.equal(frame[27],71)
  }
  engine.draw(cutaway,view,true)
  assert.equal(frame[27],71)
  engine.draw(cutaway,view)
  assert.equal(frame[27],163)
  assert.ok(frame[24]>frame[26])
  // A translucent layer can cover a slight intersection without
  // painting over a surface farther in front or shifting its footprint.
  const behind=gap=>({...lobe,vertices:lobe.vertices.map((v,i)=>i%7===2?-gap:v)})
  for(const moving of [false,true]){
    const draw=layer=>{
      engine.draw([branch,layer],view,moving)
      return frame.slice()
    }
    const above=draw(lobe)
    const below=draw(behind(.002))
    assert.deepEqual(draw({...behind(.002),depthBias:.004}),above)
    assert.deepEqual(draw({...behind(.006),depthBias:.004}),below)
    if(!moving)assert.notDeepEqual(above,below)
  }
  // Use the real cutaway styles with a synthetic subpixel vessel.
  const trace=detailView(sceneParts('organs','heart'),'heart','trace',false).parts
  const artery={...trace[0],indices:strip.indices,vertices:strip.vertices}
  const shell={...trace[1],indices:lobe.indices,vertices:lobe.vertices}
  engine.draw([artery,shell],view)
  assert.equal(frame[27],168)
  engine.draw([artery,shell],{...view,beating:true})
  assert.equal(frame[27],82)
  engine.draw([artery,{...shell,cutaway:false}],view)
  assert.equal(frame[27],82)
  // Keep detail in the brightest part of the heart through a beat.
  // The blue trace overlay must bypass the warm muscle material.
  const wall=heartParts.find(d=>d.name==='heart')
  for(const pulse of [0,-.025,-.057]){
    const vertices=lobe.vertices.map((v,i)=>[-.436,.515,.737][i%7-3]??v)
    const patch={key:wall.key,styles:wall.styles,pulse,vertices,indices:lobe.indices}
    for(const style of [wall.styles.organs,wall.styles.heart]){
      engine.draw([{...patch,style}],{...view,beating:!!pulse})
      assert.equal(frame[31],255)
      assert.ok(frame[28]>210&&frame[28]<250)
      assert.ok(frame[28]>frame[29]+40)
    }
    const overlay={...patch,style:[1,'719bb8',.32,1],cutaway:true}
    engine.draw([overlay],view)
    const muted=frame.slice()
    engine.draw([{...overlay,styles:undefined}],view)
    assert.deepEqual(frame,muted)
  }
  engine.draw([],view)
  assert.ok(frame.every(v=>v===0))
}

// Panning one pixel must carry the fine tissue pattern along with the mesh.
{
  const {software}=await import('../docs/software.js')
  let frame
  const canvas={width:32,height:16,getContext:()=>({
    createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:image=>{frame=image.data.slice()}
  })}
  const engine=software(canvas)
  const view={rot:[1,0,0,0,1,0,0,0,1],center:[0,0,0],extent:[256,512]}
  const plane={key:'lungs',style:[1,'874740',1,0],indices:[0,1,2],
    vertices:[-.1,-.1,0,0,0,1,1, .1,-.1,0,0,0,1,1, 0,.1,0,0,0,1,1]}
  const textures=[]
  for(const key of ['lungs','thigh','chest','kidneys','small','colon']){
    const group=['thigh','chest'].includes(key)?'muscles':'organs'
    const part={...plane,key,group,styles:{organs:plane.style}}
    view.center[0]=0
    engine.draw([part],view)
    const first=frame
    textures.push(first)
    assert.ok(new Set(first.filter((_,i)=>i%4===0)).size>4)
    view.center[0]=1/4096
    engine.draw([part],view)
    for(let i=0;i<frame.length;i+=128)
      assert.deepEqual(frame.slice(i,i+124),first.slice(i+4,i+128))
  }
  assert.notDeepEqual(textures[1],textures[2])
  // Check both actual kidneys from the front and back. The renal
  // reflection should brighten a local patch without changing coverage
  // or lifting the whole surface relative to the base capsule material.
  for(const part of renalParts){
    const center=bounds('kidneys',[part]).mid
    for(const dir of [1,-1])for(const moving of [true,false]){
      const kidney=moving?{...part,...part.preview}:part
      const camera={center,extent:[7,14],rot:[dir,0,0,0,1,0,0,0,dir]}
      engine.draw([{...kidney,key:'liver'}],camera,moving)
      const base=frame
      // Isolate the directional glint from the fill applied to the organ palette.
      engine.draw([{...kidney,styles:undefined}],camera,moving)
      const unfilled=frame
      let glints=0,shade=0
      for(let i=0;i<frame.length;i+=4){
        assert.equal(frame[i+3],base[i+3])
        if(frame[i+3]!==255)continue
        const lift=frame[i+1]-base[i+1]
        if(lift>10)glints++
        if(lift===0)shade++
      }
      assert.ok(glints>0&&shade>0,part.name+' should retain both a highlight and shade at direction '+dir+' with moving='+moving)
      engine.draw([kidney],camera,moving)
      let filled=0,peak=0,low=255
      for(let i=0;i<frame.length;i+=4){
        assert.equal(frame[i+3],unfilled[i+3])
        if(frame[i+3]!==255)continue
        if(frame[i+2]>unfilled[i+2]+4)filled++
        const lift=frame[i+1]-base[i+1]
        peak=Math.max(peak,lift)
        low=Math.min(low,lift)
      }
      assert.ok(peak-low>10,part.name+' should retain the local glint after fill')
      assert.ok(filled>0,part.name+' should keep the cool fill on its capsule')
    }
  }
  // The renal highlight follows the surface normal. Compare identical
  // patches facing the second light and facing away from it.
  view.center[0]=0
  function renalLift(x){
    const vertices=plane.vertices.map((v,i)=>[x,.22,.885][i%7-3]??v)
    engine.draw([{...plane,vertices,key:'liver'}],view)
    const base=frame[1]
    engine.draw([{...plane,vertices,key:'kidneys'}],view)
    return frame[1]-base
  }
  assert.ok(renalLift(-.41)>40)
  assert.equal(renalLift(.41),0)
  // Scrub across the stomach in both directions using the actual lesson
  // palette and mesh. Hiding Guides should also restore the original wall.
  const {foodFocus,digestion}=await import('../docs/digestion.js')
  const gastricView={...view,center:bounds('stomach',[gastricWall]).mid,extent:[5,10]}
  for(const moving of [true,false]){
    const stomach=moving?{...gastricWall,...gastricWall.preview}:{...gastricWall}
    const focus=foodFocus([stomach])
    function renderStage(key,guided=true){
      focus(digestion.steps.find(step=>step.key===key).at,guided)
      engine.draw([stomach],gastricView,moving)
      return frame
    }
    const active=renderStage('stomach')
    assert.ok(active.some((v,i)=>i%4===3&&v===255))
    // The lit wall should retain red-channel detail in both meshes.
    const reds=active.filter((_,i)=>i%4===0&&active[i+3]===255)
    assert.ok(Math.max(...reds)>200&&Math.max(...reds)<255)
    const muted=renderStage('small')
    assert.notDeepEqual(active,muted)
    engine.draw([{...stomach,key:'other'}],gastricView,moving)
    assert.deepEqual(muted,frame)
    assert.deepEqual(renderStage('small',false),active)
    assert.deepEqual(renderStage('esophagus'),muted)
    assert.deepEqual(renderStage('stomach'),active)
  }
  // The stomach wall has a directional reflection. A grey teaching
  // overlay should retain its neutral material even at the same angle.
  function gastricLift(x,y=.27,z=.918){
    const vertices=plane.vertices.map((v,i)=>[x,y,z][i%7-3]??v)
    const part={...plane,vertices,key:'stomach',styles:{organs:plane.style}}
    engine.draw([part],view)
    const bright=frame[1]
    engine.draw([{...part,key:'other'}],view)
    return bright-frame[1]
  }
  // Keep the lower reflection softer than the main highlight.
  const underside=gastricLift(.08,-.94,.33)
  assert.ok(underside>6&&underside<gastricLift(.29)/2)
  assert.ok(gastricLift(.29)>45)
  assert.ok(gastricLift(-.29)<0)
  // The light should pick out exposed bends without brightening the
  // creases or tinting the muted organs in Follow food.
  for(const key of ['small','colon'])for(const moving of [true,false]){
    function foldLight(x,ao,style=plane.style){
      const vertices=plane.vertices.map((v,i)=>[x,.28,.89,ao][i%7-3]??v)
      const part={...plane,key,vertices,style,styles:{organs:plane.style}}
      engine.draw([part],view,moving)
      const fold=frame
      engine.draw([{...part,key:'other'}],view,moving)
      if(style!==plane.style)assert.deepEqual(fold,frame)
      return fold[1]-frame[1]
    }
    assert.ok(foldLight(.36,1)>45)
    assert.ok(foldLight(-.36,1)<0)
    assert.ok(foldLight(.36,0)<0)
    foldLight(.36,1,[1,'63758a',1,0])
    // The actual organ colors are lighter than the test patch. Even
    // under the strip light the red channel should retain headroom.
    const wall=sceneParts('organs',key).find(d=>d.key===key)
    const vertices=plane.vertices.map((v,i)=>[.36,.28,.89][i%7-3]??v)
    engine.draw([{...plane,key,vertices,style:wall.style,styles:wall.styles}],view,moving)
    assert.ok(frame[0]>200&&frame[0]<255)
  }
  // A translucent shell behind an opaque surface cannot affect its grain.
  const shell={...plane,key:'skull',group:'skeleton',cutaway:true,style:[1,'94c6e0',.24,1],
    vertices:plane.vertices.map((v,i)=>i%7===2?-.01:v)}
  view.center[0]=0
  engine.draw([plane,shell],view)
  assert.deepEqual(frame,textures[0])
  const brain={...plane,key:'brain'}
  engine.draw([brain],view)
  const brainTexture=frame
  engine.draw([brain,{...brain,key:'cerebellum'},shell],view)
  assert.deepEqual(frame,brainTexture)
  engine.draw([shell],view)
  assert.ok(frame[3]>0&&frame[3]<255)
  assert.equal(new Set(frame.filter((_,i)=>i%4===0)).size,1)
  // Compare bright and recessed folds with each organ's actual palette.
  // Context shells must stay neutral even when a study retains the organ key.
  for(const part of [...sceneParts('organs','brain'),...sceneParts('organs','cerebellum')]){
    function foldPatch(ao,style=part.style,styles=part.styles){
      const vertices=plane.vertices.map((v,i)=>[-.436,.515,.737,ao][i%7-3]??v)
      engine.draw([{...plane,vertices,key:part.key,style,styles}],view,true)
      return frame
    }
    const lit=foldPatch(1),shade=foldPatch(.2)
    assert.ok(lit[0]>210&&lit[0]<255)
    assert.ok(lit[0]>shade[0]&&lit[1]>shade[1]+80&&lit[2]>shade[2]+80)
    assert.equal(lit[3],shade[3])
    for(const style of [[1,'718497',1,0],[1,part.style[1],.25,1]]){
      assert.deepEqual(foldPatch(1,style),foldPatch(1,style,{}))
    }
  }
  // The shell shares the WebGL bone tint without altering coverage
  // or the lesson's explicitly painted landmarks.
  for(const moving of [false,true]){
    engine.draw([shell],view,moving)
    const ivory=frame
    engine.draw([{...shell,paintedBone:true}],view,moving)
    assert.ok(ivory[0]>frame[0]&&ivory[2]<frame[2])
    assert.equal(ivory[3],frame[3])
    engine.draw([{...shell,key:'mandible'}],view,moving)
    assert.deepEqual(frame,ivory)
  }
  // Exercise the actual depth comparison at the female skull overlap.
  // A shallow intersection should look like a shell just in front of
  // the brain. A deeper one must remain hidden, even during rotation.
  const {skullLayer}=await import('../docs/anatomy-detail.js')
  const headView={...view,extent:[1,2]}
  function drawShell(z,referenceGeo,moving){
    const skull={...shell,name:'skull',referenceGeo,
      vertices:plane.vertices.map((v,i)=>i%7===2?z:v)}
    engine.draw(skullLayer([brain,skull],36),headView,moving)
    return frame
  }
  for(const moving of [false,true]){
    engine.draw([brain],headView,moving)
    const bare=frame
    const front=drawShell(.001,null,moving)
    assert.notDeepEqual(front,bare)
    // Both folds are in front of the same brain pixel. Only the nearest
    // should tint it, independent of the order of the triangles.
    const near=plane.vertices.map((v,i)=>i%7===2?.001:v)
    const far=plane.vertices.map((v,i)=>i%7===2?.0005:v)
    for(const indices of [[0,1,2,3,4,5],[3,4,5,0,1,2]]){
      const folded={...shell,name:'skull',indices,vertices:[...near,...far]}
      engine.draw(skullLayer([brain,folded],36),headView,moving)
      assert.deepEqual(frame,front)
    }
    // A tooth or jaw behind the cranium cannot tint the same pixel twice.
    const skull={...shell,name:'skull',vertices:near}
    const teeth={...shell,name:'teeth',vertices:far}
    const jaw={...shell,key:'mandible',name:'mandible',vertices:far}
    for(const bones of [[jaw,skull,teeth],[skull,teeth,jaw],[teeth,jaw,skull]]){
      engine.draw(skullLayer([brain,...bones],36),headView,moving)
      assert.deepEqual(frame,front)
    }
    assert.deepEqual(drawShell(-.003,null,moving),bare)
    assert.deepEqual(drawShell(-.003,{},moving),front)
    // The forehead still shows a small patch of exposed tissue with
    // a 5 mm allowance. Check both sides of the 6 mm cutaway limit.
    assert.deepEqual(drawShell(-.005,{},moving),front)
    assert.deepEqual(drawShell(-.007,{},moving),bare)
  }
  const airway={...plane,key:'trachea'}
  engine.draw([airway],view)
  const alone=frame
  engine.draw([airway,{...airway,key:'bronchi'},shell],view)
  assert.deepEqual(frame,alone)
  // Keep the bright upper lobe below clipping, lift the shaded lower
  // lobe and leave the translucent neighbours in the teaching palette.
  const lung=detailView(sceneParts('organs','lungs'),'lungs','r',false)
  const study=highlightLobe(lung.parts,'lobe85')
  const lowerStudy=highlightLobe(lung.parts,'lobe87')
  for(const moving of [true,false]){
    function patch(part,x,y,z){
      const vertices=plane.vertices.map((v,i)=>[x,y,z][i%7-3]??v)
      engine.draw([{...plane,vertices,name:part.name,style:part.style,cutaway:part.cutaway}],view,moving)
      return frame
    }
    const bright=patch(study[0],-.436,.515,.737)
    // Grain can saturate individual pixels. Measure the whole patch.
    const reds=bright.filter((_,i)=>i%4===0)
    const mean=reds.reduce((sum,value)=>sum+value,0)/reds.length
    assert.ok(mean>200&&mean<245)
    const lower=lowerStudy[0]
    const shaded=patch(lower,.6,-.6,.53)
    assert.ok(shaded[0]>patch({...lower,name:'lung_r'},.6,-.6,.53)[0])
    assert.deepEqual(patch(study[1],0,0,1),patch({...study[1],name:'lung_r'},0,0,1))
  }
}

// Compare a tightly bounded organ with the same vertices inside a box that
// forces full-frame sampling. Move across all four crop edges and off screen.
{
  const {software}=await import('../docs/software.js')
  const {transform}=await import('../docs/renderer.js')
  const width=89,height=67
  function makeRenderer(){
    let frame
    const engine=software({width,height,getContext:()=>({
      createImageData:()=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
      putImageData:image=>{frame=image.data.slice()}
    })})
    return (parts,view)=>{engine.draw(parts,view);return frame}
  }
  const cropped=makeRenderer(),full=makeRenderer()
  const tile={key:'lungs',style:[1,'ba6948',1,0],indices:[0,1,2,2,1,3],
    vertices:[-.004,-.003,0,0,0,1,1, .004,-.003,0,0,0,1,1,
              -.004, .003,0,0,0,1,1, .004, .003,0,0,0,1,1]}
  const wide={...tile,min:[-1,-1,-1],max:[1,1,1]}
  // Stretch can move an entire mesh outside its undeformed bounds.
  for(const key of ['lungs','diaphragm']){
    const stretch=breathTransform(key,1)
    for(const angle of [0,.7,1.4]){
      const view={rot:transform(angle,.23),center:[0,stretch[2],0],extent:[80,100]}
      const result=cropped([{...tile,stretch}],view)
      assert.ok(result.some(Boolean))
      assert.deepEqual(result,full([{...wide,stretch}],view))
    }
  }
  // A smoothed edge can extend beyond the source mesh bounds. When only
  // this edge remains visible, the visibility test must still admit it.
  const inset={...tile,min:[-.0036,-.0026,0],max:[.0036,.0026,0]}
  for(const [x,y] of [[83,0],[-83,0],[0,62],[0,-62]]){
    const view={rot:[1,0,0,0,1,0,0,0,1],center:[x/10000,y/10000,0],
      extent:[20000/width,20000/height]}
    const expected=full([wide],view)
    assert.ok(expected.some(Boolean))
    assert.ok(cropped([inset],view).every((v,i)=>v===expected[i]),'smoothed edge clipped')
  }
  for(const [x,y,scale] of [[0,0,3000],[41,0,2500],[-42,0,3200],[0,32,5000],
                            [0,-31,2500],[0,0,9500],[15,8,3000],[120,0,3000]]){
    const view={rot:[1,0,0,0,1,0,0,0,1],center:[x/scale,y/scale,0],
      extent:[2*scale/width,2*scale/height]}
    const result=cropped([tile],view)
    assert.deepEqual(result,full([wide],view))
    assert.equal(result.some(Boolean),x!==120)
  }
}

// GitHub Mobile previews use local Markdown images. Check exact casing even
// on case-insensitive filesystems and catch truncated or placeholder files.
{
  const readme=await fs.readFile(new URL('../README.md',import.meta.url),'utf8')
  const folder=new URL('../.github/readme/',import.meta.url)
  const files=await fs.readdir(folder)
  const previews=[...readme.matchAll(/!\[([^\]]*)\]\(\.github\/readme\/([^)]+)\)/g)]
  for(const [file,header,trailer] of [
    ['canal-lock.gif','GIF89a','3b'],
    ['collection.jpg','\xff\xd8\xff','ffd9']
  ]){
    const preview=previews.find(([,alt,name])=>name===file && alt.trim())
    assert.ok(preview,'Missing README preview or alt text for '+file)
    assert.ok(files.includes(file),'Missing README image or incorrect case for '+file)
    const data=await fs.readFile(new URL(file,folder))
    assert.equal(data.toString('latin1',0,header.length),header,file)
    assert.equal(data.subarray(-trailer.length/2).toString('hex'),trailer,file)
  }
}
