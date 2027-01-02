import {referenceFor,sceneParts,pick} from './renderer.js'

// Default to one side when the gap between paired structures would leave
// little room for detail. Left and right always refer to the model's body.
export const pairedArticles=new Map([
  ['patella','l'],['hands','l'],['feet','l'],['forearm','l'],['humerus','l'],['deltoid','l'],['upperarm','l'],
  ['lungs',''],['kidneys',''],['clavicle',''],['scapula',''],['femur',''],['shin',''],['thigh',''],
  ['calf',''],['ribs',''],['chest',''],['back',''],['ovaries',''],['tubes',''],['mammary','']
])

// The five lobes have numeric mesh IDs. Keep the same colour for each
// corresponding lobe on both sides, only in the single-lung study view.
export const lobes={
  lobe85:['r','f59884','upper'],lobe86:['r','dc774c','middle'],lobe87:['r','ab5069','lower'],
  lobe88:['l','f59884','upper'],lobe89:['l','ab5069','lower']
}

// Match by anatomical position. The middle lobe has no left counterpart.
export function matchingLobe(name,side){
  const position=lobes[name]?.[2]
  if(!position)return
  return Object.keys(lobes).find(key=>lobes[key][0]===side&&lobes[key][2]===position)
}

// The full lung surface would obscure the highlighted lobe from behind.
export function highlightLobe(parts,name){
  if(!lobes[name]||!parts.some(d=>d.name===name))return parts
  return parts.filter(d=>lobes[d.name]).map(d=>d.name===name
    ?{...d,style:[1,d.style[1],1,0]}
    :{...d,cutaway:true,style:[1,'91bace',.22,1]}
  ).sort((a,b)=>a.style[3]-b.style[3])
}

// Ignore the outer shell. A highlighted lobe is visible through its
// translucent neighbors, which remain selectable outside its silhouette.
export function pickLobe(parts,view,x,y){
  const lung=parts.filter(d=>lobes[d.name])
  if(!lung.some(d=>d.cutaway))return pick(lung,view,x,y,'parts')
  return pick(lung.filter(d=>!d.cutaway),view,x,y,'parts')||
    pick(lung.filter(d=>d.cutaway),view,x,y,'parts')
}

// Reserve space on both sides for the widest turn of the lower lobes.
// Narrow split screens need a smaller span as well as a lateral shift.
export function lungViewport(w,rail){
  const width=Math.max(1,Math.min(w*.68,w-rail-16))
  return {width,cx:Math.max(w/2,rail+8+width/2)}
}

// Keep the entire lung framed at normal scale. As the reader zooms in,
// reduce the selected lobe's projected distance from the centre by 1/zoom.
export function lobeCenter({mid,lobe},zoom){
  if(!lobe||zoom<=1)return mid
  return lobe.map((v,i)=>v+(mid[i]-v)/(zoom*zoom))
}

export const spineRegions={cervical:'55c9ca',thoracic:'edb265',lumbar:'b397e5'}

// Measure the widest turn once per close-up. A fixed envelope prevents
// the camera from sliding sideways as the vertebrae rotate.
export function spineTurnRadius(parts,mid){
  let max=0
  for(const {vertices:v} of parts){
    for(let i=0;i<v.length;i+=7){
      const dx=v[i]-mid[0],dz=v[i+2]-mid[2]
      max=Math.max(max,dx*dx+dz*dz)
    }
  }
  return Math.sqrt(max)
}

export function fitSpineTurn(width,rail,radius,scale){
  const room=width-rail-12
  if(room<=0||!radius)return {cx:width/2,scale}
  scale=Math.min(scale,room/(2*radius))
  return {cx:Math.max(width/2,rail+6+radius*scale),scale}
}

// In body, the translucent ribs and skin should not intercept a tap.
// On a phone a vertebra may be only a few pixels wide. Prefer a direct
// hit, then try nearby points without guessing between two regions.
export function spineAt(items,view,x,y,scale,touch){
  const bones=items.filter(d=>d.key==='spine')
  const sample=(dx,dy)=>pick(bones,view,(x+dx)/scale,(y+dy)/scale,'parts').slice(6)
  const exact=sample(0,0)
  if(exact||!touch)return exact
  for(const r of [4,9]){
    const d=Math.floor(r*Math.SQRT1_2)
    const hits=new Set([
      sample(r,0),sample(-r,0),sample(0,r),sample(0,-r),
      sample(d,d),sample(-d,d),sample(d,-d),sample(-d,-d)
    ])
    hits.delete('')
    if(hits.size)return hits.size===1?[...hits][0]:''
  }
  return ''
}

// Keep older region-only bookmarks valid alongside reference-specific views.
export function sharedSpineCloseup(hash){
  const match=/^#spine@(male|female)(?:-([a-z]+))?$/.exec(hash)
  if(!match)return
  const [,sex,selection='']=match
  if(!selection||Object.hasOwn(spineRegions,selection))return {sex,selection}
}

// Study selected branches without cutting vessels at a screen boundary.
// Keep the cross-region pulmonary and carotid meshes in All.
export const vesselRegions={
  arteries:{
    head:['arteries_head'],
    chest:['arteries_thorax','coronary_arteries'],
    abdomen:['arteries_abdomen'],pelvis:['arteries_pelvis'],
    arms:['arteries_arm_l','arteries_arm_r'],legs:['arteries_leg_l','arteries_leg_r']
  },
  veins:{
    chest:['veins_thorax','vena_cava_superior'],
    abdomen:['veins_abdomen','vena_cava_inferior'],pelvis:['veins_pelvis'],
    arms:['veins_arm_l','veins_arm_r'],legs:['veins_leg_l','veins_leg_r']
  }
}

export function pelvicOrgans(sex,inBody=false){
  const parts=sceneParts('organs','',false,sex)
  const bones=sceneParts('skeleton','pelvis',inBody,sex)
  const skin=inBody?sceneParts('organs','pelvis',true,sex).filter(d=>d.group==='skin'):[]
  const keys=sex==='female'?['uterus','ovaries','tubes','vagina']:['prostate']
  const comparison=[
    ...parts.filter(d=>keys.includes(d.key)),
    ...parts.filter(d=>d.key==='bladder').map(d=>({...d,style:[1,'62bcfa',.37,1]})),
    ...bones.map(d=>({...d,style:[1,'bdd6eb',d.key==='pelvis'?.115:.075,2]})),
    ...skin
  ]
  // Each reference has a different bladder mesh with the same name.
  // Keep their display surfaces separate and leave body context untouched.
  if(!inBody)for(const part of comparison)part.surfaceKey='pelvis-'+sex
  return comparison
}
// Keep the opposite side as a translucent landmark. Only the selected
// side contributes vertices to the locator, including numbered lung lobes.
export function pairedContext(items,key,side){
  const selected=[],other=[],context=[]
  for(const d of items){
    if(d.key!==key)context.push(d)
    else if(d.name.endsWith('_'+side)||lobes[d.name]?.[0]===side)selected.push(d)
    else other.push({...d,style:[d.style[0],d.style[1],.17,1]})
  }
  return {parts:[...selected,...other,...context],selected,selection:side}
}
export const eggPathOrgans=['uterus','ovaries','tubes']
// The lesson moves a marker over the same static meshes as the comparison.
// Share its display surfaces while keeping the measured route unchanged.
export function eggPathParts(){
  const parts=eggPathOrgans.flatMap(id=>sceneParts('organs',id))
  for(const part of parts)part.surfaceKey='pelvis-female'
  return parts
}

// Keep static comparisons distinct from numeric animation positions.
const namedViews=(...ids)=>Object.fromEntries(ids.map(id=>[id,id]))
const studyViews={
  pelvis:namedViews('male','female'),
  brain:namedViews('skull','brainstem','cerebellum'),
  skull:namedViews('jaws','teeth'),
  spine:namedViews(...Object.keys(spineRegions)),
  heart:{trace:'trace',isolated:'coronary'},
  lungs:{withHeart:'heart'}
}
for(const [key,regions] of Object.entries(vesselRegions))studyViews[key]=namedViews(...Object.keys(regions))
for(const key of eggPathOrgans)studyViews[key]=namedViews('together')
// Coronary views and regional vessel studies use the same names in
// close-ups and body views, including the public name for isolated arteries.
const vascularStudy=key=>key==='heart'||Object.hasOwn(vesselRegions,key)
const bowel={inner:'small',outer:'colon',surface:'intestines',colors:['ffba75','59cdd0'],opacity:.28}
// Look up at the underside so the solid liver does not hide the gallbladder.
const biliary={pitch:-.88,inner:'gallbladder',outer:'liver',surface:'biliary',colors:['68e3a4','ab3734'],opacity:.23}
const pancreatic={inner:'pancreas',outer:'stomach',surface:'pancreatic',colors:['f8b559','db6376'],opacity:.22}
export const digestivePairs=new Map()
for(const pair of [bowel,biliary,pancreatic])for(const key of [pair.inner,pair.outer]){
  digestivePairs.set(key,pair)
  studyViews[key]=namedViews('together','inside')
}
const comparing=(key,choice)=>digestivePairs.has(key)&&(choice==='together'||choice==='inside')
const airwayViews=namedViews('airways','lungs')
for(const key of ['bronchi','trachea'])studyViews[key]=airwayViews
const airwayStudy=(key,choice)=>studyViews[key]===airwayViews&&Object.hasOwn(airwayViews,choice)
// A plain link opens the default view. For hands and feet that is the
// left side, so the view showing both sides needs its own link.
const sides={l:'left',r:'right','':'both'}
// Use anatomical names in shared links so mesh IDs stay internal.
for(const [name,[side,,label]] of Object.entries(lobes)){
  studyViews.lungs[name]=sides[side]+'-'+label
}
for(const [key,initial] of pairedArticles){
  const choices={...sides,...studyViews[key]}
  delete choices[initial]
  studyViews[key]=choices
}
// The skull overlay has its own opacity suffix. Named landmarks use
// the same identifiers in the close-up and the body reference.
const headLandmark=(key,part)=>(key==='skull'||key==='brain'&&part!=='skull')&&Object.hasOwn(studyViews[key],part)
// In body keeps the reference. Paired articles also need the side,
// and the pelvis can show either the skeleton or an organ comparison.
export function sharedBody(hash,key){
  const prefix='#'+key+'@body-'
  if(!hash.startsWith(prefix))return
  const [sex,word,...extra]=hash.slice(prefix.length).split('-')
  if(extra.length||!['male','female'].includes(sex))return
  if(airwayStudy(key,word))return {sex,selection:word}
  if((referenceFor(key)??sex)!==sex)return
  if(key==='spine'&&Object.hasOwn(spineRegions,word))return {sex,selection:word}
  if(!pairedArticles.has(key)){
    if(comparing(key,word)||headLandmark(key,word))return {sex,selection:word}
    if(word===undefined)return {sex,selection:''}
    if(vascularStudy(key)){
      const selection=Object.keys(studyViews[key]).find(id=>studyViews[key][id]===word)
      if(selection)return {sex,selection}
    }
    if(key==='pelvis'&&word==='organs')return {sex,selection:sex}
    return
  }
  const selection=Object.keys(sides).find(id=>sides[id]===word)
  if(selection!==undefined)return {sex,selection}
}
export function studySuffix(key,selection,body){
  if(body&&airwayStudy(key,selection))return '@body-'+body+'-'+selection
  if(body){
    if(vascularStudy(key)&&Object.hasOwn(studyViews[key],selection))return '@body-'+body+'-'+studyViews[key][selection]
    const prefix='@body-'+body
    if(key==='spine'&&Object.hasOwn(spineRegions,selection))return prefix+'-'+selection
    if(key==='pelvis'&&selection===body)return prefix+'-organs'
    if(comparing(key,selection)||headLandmark(key,selection))return prefix+'-'+selection
    if(!pairedArticles.has(key))return prefix
    if(Object.hasOwn(sides,selection))return prefix+'-'+sides[selection]
  }
  const views=studyViews[key]
  return views&&Object.hasOwn(views,selection)?'@'+views[selection]:''
}
export function sharedStudy(hash,key){
  return Object.keys(studyViews[key]??{}).find(id=>hash==='#'+key+studySuffix(key,id))
}

export function detailView(items,key,selection,inBody){
  if(!inBody&&selection==='together'&&eggPathOrgans.includes(key)){
    return {selection,parts:eggPathParts()}
  }
  if(!inBody&&comparing(key,selection)){
    const pair=digestivePairs.get(key)
    const parts=digestiveLayers(pair,sceneParts('organs',pair.inner),sceneParts('organs',pair.outer),selection)
    // Reuse both smooth surfaces when switching the outer wall on and off.
    for(const part of parts)part.surfaceKey=pair.surface
    return {selection,parts}
  }
  if(!inBody&&selection==='urinary'&&(key==='kidneys'||key==='bladder')){
    // Keep the narrow ureters distinct from the kidneys at phone scale.
    const tubes=sceneParts('organs','ureter').map(d=>({...d,style:[1,'ffdb73',1,0]}))
    const parts=[...sceneParts('organs','kidneys'),...tubes,...sceneParts('organs','bladder')]
    for(const part of parts)part.surfaceKey='urinary'
    return {selection,parts}
  }
  if(key==='brain'){
    if(inBody)return {selection:'',parts:items}
    // Keep all six meshes in the same reference coordinate system.
    const sex=items[0]?.referenceGeo?'female':'male'
    const [cerebellum]=sceneParts('organs','cerebellum',false,sex)
    if(selection==='cerebellum')return {selection,parts:[cerebellum]}
    if(selection==='brainstem')return {selection,parts:items.filter(d=>d.name==='brainstem')}
    // Group the three original meshes as one article for close-up rendering.
    const parts=[...items,{...cerebellum,key:'brain'}]
    if(selection==='skull'){
      // Keep the same smooth brain when the translucent bones are added.
      for(const bone of sceneParts('skeleton','skull',false,sex)){
        parts.push({...bone,surfaceKey:'brain',cutaway:true,style:[1,'94c6e0',.24,1]})
      }
      return {selection,parts}
    }
    return {selection:'',parts}
  }
  if(!inBody&&key==='lungs'&&selection==='withHeart'){
    const parts=sceneParts('organs','heart')
    for(const lung of lungOverlay(items,.34))parts.push({...lung,surfaceKey:'heart'})
    return {selection,parts}
  }
  if(!inBody&&(key==='trachea'||key==='bronchi')&&(selection==='airways'||selection==='lungs')){
    // Use a single copy of each airway at its original body coordinates.
    const parts=[...sceneParts('organs','trachea'),...sceneParts('organs','bronchi')]
    if(selection==='lungs')parts.push(...lungOverlay(sceneParts('organs','lungs')))
    for(const part of parts)part.surfaceKey='airways'
    return {selection,parts}
  }
  if(!inBody&&Object.hasOwn(vesselRegions,key)&&Object.hasOwn(vesselRegions[key],selection)){
    const names=vesselRegions[key][selection]
    // Highlight the main return vessel only in its regional close-up.
    const parts=items.filter(d=>names.includes(d.name)).map(d=>{
      if(!d.name.startsWith('vena_cava_'))return d
      const style=d.style.slice()
      style[1]='61e5eb'
      return {...d,style,surfaceKey:'veins'}
    })
    return {selection,parts}
  }
  if(key==='skull'&&!inBody){
    const part=selection==='teeth'||selection==='jaws'?selection:''
    // The dental mesh contains both rows and their supporting sockets.
    // Keep it with the mandible when showing the jaws.
    const parts=items.filter(d=>!part||d.name==='teeth'||part==='jaws'&&d.name==='mandible')
    return {selection:part,parts:parts.map(d=>{
      if(d.name==='skull')return d
      const style=d.style.slice()
      style[1]=d.name==='teeth'?'fffaf0':'e7c6a1'
      return {...d,style}
    })}
  }
  if(key==='heart'&&!inBody&&(selection==='trace'||selection==='isolated')){
    // Draw the opaque branches first. The muted heart surface then veils
    // the far branches while leaving those nearest the viewer unobscured.
    const parts=items.filter(d=>d.name==='coronary_arteries')
    if(selection==='trace'){
      for(const d of items)if(d.name!=='coronary_arteries'){
        parts.push({...d,cutaway:true,style:[1,'719bb8',d.name==='heart'?.32:.2,1]})
      }
    }
    return {selection,parts}
  }
  if(key==='spine'&&(!inBody||!selection)){
    const region=Object.hasOwn(spineRegions,selection)?selection:''
    const parts=region?items.filter(d=>d.name==='spine_'+region):items
    return {selection:region,parts:parts.map(d=>{
      if(d.key!=='spine')return d
      const style=d.style.slice()
      style[1]=spineRegions[d.name.slice(6)]??style[1]
      const bone={...d,style,paintedBone:true}
      if(region)bone.surfaceKey='spine'
      return bone
    })}
  }
  const side=pairedArticles.has(key)&&!inBody?selection:''
  if(!side)return {selection:side,parts:items}
  const parts=[]
  for(const d of items){
    if(d.name.endsWith('_'+side))parts.push(d)
    else if(key==='lungs'&&lobes[d.name]?.[0]===side){
      const style=d.style.slice()
      style[1]=lobes[d.name][1]
      parts.push({...d,style})
    }
  }
  return {selection:side,parts}
}

import {advanceBeat} from './heartbeat.js'

// Use the last displayed phase as the starting point for a speed change.
// A paused heart keeps its shape while the camera moves around it.
export function heartbeat(){
  let phase=null,previous=null
  return (time,rate,seek)=>{
    // Reading a share link must not reset the playback clock.
    if(time===undefined)return phase===1?1:(phase??0)%1
    if(seek!==undefined){phase=seek;previous=null}
    if(rate){
      phase??=0
      // A single cycle uses the same teaching speed as the heart article.
      const once=rate==='once'
      if(previous!==null)phase=advanceBeat(phase,time-previous,once,once,once?1:rate)
    }
    previous=rate?time:null
    return phase
  }
}

// Carry the chosen close-up into the body using its own reference meshes.
export function structureContext(items,key,selection){
  if(!selection)return null
  if(Object.hasOwn(vesselRegions,key))return vesselContext(items,key,selection)
  if(key==='lungs'&&selection==='withHeart')return heartbeatContext(items)
  if(key==='trachea'||key==='bronchi')return airwayContext(items,selection)
  if(selection==='urinary'&&(key==='kidneys'||key==='bladder'))return urinaryContext(items)
  if(comparing(key,selection)){
    const pair=digestivePairs.get(key)
    const frameParts=digestiveLayers(pair,items.filter(d=>d.key===pair.inner),items.filter(d=>d.key===pair.outer),selection)
    // Only the coarser reference needs extra detail in this comparison.
    if(pair===bowel)for(const d of frameParts)if(d.referenceGeo)d.surfaceKey='female-intestines'
    const background=items.filter(d=>d.key!==pair.inner&&d.key!==pair.outer)
    return {parts:[...frameParts,...background],frameParts}
  }
  if(key==='brain')return brainContext(items,selection)
  if(key!=='heart')return boneContext(items,key,selection)
  if(selection!=='trace'&&selection!=='isolated')return null
  const artery=items.find(d=>d.name==='coronary_arteries')
  if(!artery)return null
  // Use the same gold material as the close-up. Keep the surrounding
  // vessels in their original positions and transparency order.
  const selected=[{...artery,style:artery.styles.heart??[1,'f27c5f',1,0]}]
  const heart=items.filter(d=>d.key==='heart')
  const {parts}=detailView([...selected,...heart],key,selection,false)
  // Keep ribs and skin as landmarks. Fade nearby soft tissue behind
  // the gold branches, especially where lung surfaces and lobes overlap.
  for(const d of items){
    if(d===artery||d.key==='heart')continue
    if(d.group==='skeleton'||d.group==='skin'){parts.push(d);continue}
    const style=d.style.slice()
    style[2]*=d.key==='lungs'?.25:.4
    parts.push({...d,style})
  }
  return {parts,selected}
}

// Honor custom transparency only for the two intestinal cutaways.
export function bowelStudy(hash,key){
  const match=/^#(small|colon)@(body-(male|female)-)?inside-(100|[1-9]?\d)$/.exec(hash)
  if(match&&match[1]===key)return {sex:match[3],opacity:Number(match[4])}
}

// When a layer changes at high zoom, find an on-screen landmark
// without moving the camera. Sample one candidate per screen region
// so a loop covering the middle does not hide a visible edge of the colon.
export function bowelLandmark(parts,view,scale,cx,w,h,anchor,target,controls=[]){
  if(!anchor)return anchor
  const {rot:r,center:c}=view
  const candidates=[]
  function consider(v,i,preferred=false){
    const a=v[i]-c[0],b=v[i+1]-c[1],d=v[i+2]-c[2]
    const u=a*r[0]+b*r[1]+d*r[2],t=a*r[3]+b*r[4]+d*r[5]
    const x=cx+scale*u,y=h/2-scale*t
    if(x<14||x>w-14||y<14||y>h-14)return false
    for(const box of controls){
      if(x>box.left-12&&x<box.right+12&&y>box.top-12&&y<box.bottom+12)return
    }
    if(preferred)return true
    const slot=target==='small'?0:Math.floor(x*12/w)+12*Math.floor(y*12/h)
    // Prefer an upper fold so the leader from the caption stays short.
    const distance=(x-w/2)**2+(y-h*(target==='colon'?.3:.5))**2
    // A restored colon can sit behind the small intestine. Try the
    // closest surface in each region, then check which organ is in front.
    const score=target==='small'?distance:-(a*r[6]+b*r[7]+d*r[8])
    if(!candidates[slot]||score<candidates[slot].score){
      candidates[slot]={score,distance,u,t,point:v.subarray(i,i+3)}
    }
  }
  if(consider(anchor,0,true))return anchor
  for(const {key,vertices} of parts){
    if(key!==target||!vertices)continue
    for(let i=0;i<vertices.length;i+=7)consider(vertices,i)
  }
  if(target==='small')return candidates[0]?.point??anchor
  const pair=parts.filter(d=>d.key==='small'||d.key==='colon')
  // Bound ray tests even when the entire colon is hidden.
  const nearest=candidates.filter(Boolean).sort((a,b)=>a.distance-b.distance)
  for(const candidate of nearest.slice(0,32)){
    if(pick(pair,view,candidate.u,candidate.t,'organs')===target)return candidate.point
  }
  return anchor
}

export function bowelOpacity(parts,value){
  let visibilityChanged=false
  for(const part of parts){
    if(part.key!=='colon'||!part.cutaway)continue
    if((part.style[2]===0)!==(value===0))visibilityChanged=true
    part.style[2]=value/100
    part.style[3]=value===100?0:1
  }
  return visibilityChanged
}

// Draw the smaller organ first so it stays visible through the larger one.
function digestiveLayers({colors,opacity},inner,outer,selection){
  const parts=inner.map(d=>({...d,style:[1,colors[0],1,0]}))
  const seeThrough=selection==='inside'
  for(const d of outer){
    parts.push({...d,cutaway:seeThrough,style:[1,colors[1],seeThrough?opacity:1,seeThrough?1:0]})
  }
  return parts
}

// Keep the entire route visible while the flow lesson is paused. Use the
// current body's meshes, including its own bladder and both ureters.
function urinaryContext(items){
  const frameParts=[],background=[]
  for(const d of items){
    if(!['kidneys','ureter','bladder'].includes(d.key)){
      // Keep the pelvis and body outline without obscuring the thin ureters.
      if(d.group==='skeleton'||d.group==='skin')background.push(d)
      continue
    }
    const colour=d.key==='ureter'?'ffdb73':d.style[1]
    frameParts.push({...d,style:[1,colour,1,0]})
  }
  if(!frameParts.length)return null
  return {parts:[...frameParts,...background],frameParts}
}

function lungOverlay(items,opacity=.28){
  return items.filter(d=>lobes[d.name]).map(d=>({...d,cutaway:true,style:[1,'89bedc',opacity,1]}))
}

// Keep the rib cage and silhouette as landmarks in chest comparisons.
// Other organ layers can obscure the smaller airway and vessel branches.
const chestLandmarks=items=>items.filter(d=>d.group==='skeleton'||d.group==='skin')

// Keep the beating heart in its own reference body. The full aorta
// replaces the short arch used in the isolated close-up.
function heartbeatContext(items){
  const heart=items.filter(d=>d.styles.heart).map(d=>({...d,style:d.styles.heart}))
  if(!heart.some(d=>d.key==='heart'))return null
  const vessels=items.filter(d=>d.key==='aorta'||d.name==='vena_cava_inferior')
    .map(d=>({...d,style:[3,d.style[1],.48,1]}))
  return {parts:[...heart,...vessels,...lungOverlay(items,.34),...chestLandmarks(items)]}
}

// Keep both articles on the same chest view while the locator stays on
// the article's own airway. Use only the lobes to avoid double shells.
function airwayContext(items,selection){
  if(selection!=='airways'&&selection!=='lungs')return null
  const tubes=items.filter(d=>d.key==='trachea'||d.key==='bronchi')
    .map(d=>({...d,style:[1,d.key==='trachea'?'ffd493':'ffab63',1,0]}))
  if(!tubes.some(d=>d.key==='trachea')||!tubes.some(d=>d.key==='bronchi'))return null
  const lungs=lungOverlay(items)
  const frameParts=[...tubes,...lungs]
  const foreground=selection==='lungs'?frameParts:tubes
  return {parts:[...foreground,...chestLandmarks(items)],frameParts}
}

// Draw the selected branches before the surrounding translucent network.
// Keep unselected vessels in place so the route remains visible.
function vesselContext(items,key,selection){
  if(!Object.hasOwn(vesselRegions[key],selection))return null
  const names=vesselRegions[key][selection]
  const selected=[],background=[]
  for(const d of items){
    if(d.key!==key){background.push(d);continue}
    const style=d.style.slice()
    if(names.includes(d.name)){
      style[1]=d.name.startsWith('vena_cava_')?'61e5eb':key==='veins'?'58aeff':'ff7356'
      selected.push({...d,style})
    }else{
      style[2]=.25
      style[3]=1
      background.push({...d,style})
    }
  }
  if(!selected.length)return null
  // Center zoom on the highlighted trunk, not a nearby tributary.
  const cava=selected.find(d=>d.name.startsWith('vena_cava_'))
  return {parts:[...selected,...background],selected,cava}
}

// Keep the current framing at both ends of the slider. At full opacity
// the bones must write depth so rear surfaces cannot cover nearer ones.
export function skullLayer(parts,percent){
  // At zero opacity skip the skull, jaw and teeth entirely. The slider
  // rebuilds each frame from the original parts when they reappear.
  const bone=d=>d.cutaway&&(d.key==='skull'||d.key==='mandible')
  if(percent===0)return parts.filter(d=>!bone(d))
  // The reference surfaces intersect in places. At the solid endpoint
  // show the skull alone so brain tissue never pokes through the bone.
  // In the female reference the forehead and temples cross the brain
  // surface slightly. Give only the translucent cranium a small depth
  // allowance in model metres. Keep the jaw and both endpoints exact.
  const bias=percent<100?.006:0
  const visible=percent===100?parts.filter(d=>d.key!=='brain'&&d.key!=='cerebellum'):parts
  return visible.map(d=>bone(d)
    ?{...d,style:[1,'94c6e0',percent/100,percent===100?0:1],
      frontShell:percent<100,
      depthBias:d.name==='skull'&&d.referenceGeo?bias:0}
    :d)
}
// At full opacity the brain is absent from the rendered layer.
export function skullTarget(parts){
  return parts.some(d=>d.key==='brain')?'brain':'skull'
}
export const headArticles=new Set(['brain','skull','mandible','cerebellum'])
export function sharedHeadCloseup(hash,key){
  if(!headArticles.has(key))return
  const prefix='#'+key+'@'
  if(!hash.startsWith(prefix))return
  const match=/^(male|female)(?:-(.+))?$/.exec(hash.slice(prefix.length))
  if(!match)return
  const [,sex,selection='']=match
  if(!selection||headLandmark(key,selection))return {sex,selection}
  if(key!=='brain')return
  if(selection==='skull')return {sex,selection}
  const overlay=sharedSkull('#brain@'+selection)
  if(overlay&&!overlay.sex)return {...overlay,sex}
}
export function sharedSkull(hash){
  const match=/^#brain@(?:body-(male|female)-)?skull-(100|[1-9]?\d)$/.exec(hash)
  if(match)return {sex:match[1],selection:'skull',opacity:Number(match[2])}
}

// Draw the selected structure first so the surrounding brain can
// remain visible as a translucent reference from any viewing angle.
function brainContext(items,selection){
  if(selection==='skull'){
    // Keep the brain opaque inside one translucent skull. Remove the
    // overlapping face surface so the eye sockets and jaw stay readable.
    const brain=[],bones=[],background=[]
    for(const d of items){
      if(d.key==='brain'||d.key==='cerebellum')brain.push({...d,style:[1,d.style[1],1,0]})
      else if(d.key==='skull'||d.key==='mandible')bones.push({...d,cutaway:true,style:[1,'94c6e0',.36,1]})
      else if(d.name!=='head')background.push(d)
    }
    return {parts:[...brain,...bones,...background]}
  }
  if(selection!=='brainstem'&&selection!=='cerebellum')return null
  const target=items.find(d=>d.name===selection)
  if(!target)return null
  const selected=[{...target,style:[1,selection==='brainstem'?'ffbe74':'ff8368',1,0]}]
  const parts=items.filter(d=>d!==target).map(d=>{
    if(d.name==='head'||d.name==='skull'){
      const style=d.style.slice()
      style[2]*=.45
      return {...d,style}
    }
    if(d.key!=='brain'&&d.key!=='cerebellum')return d
    return {...d,cutaway:true,style:[1,'b2c8dc',.24,1]}
  })
  return {parts:[...selected,...parts],selected}
}

// Keep nearby bones as muted landmarks. Reuse the close-up colours
// without applying its extra surface subdivision to the full body.
function boneContext(items,key,selection){
  if(!selection||!['spine','skull'].includes(key))return null
  const bones=items.filter(d=>d.key===key||key==='skull'&&d.key==='mandible')
  const detail=detailView(bones,key,selection,false)
  if(!detail.selection||!detail.parts.length)return null
  const colours=new Map(detail.parts.map(d=>[d.name,d.style[1]]))
  const parts=items.map(d=>{
    if(!bones.includes(d))return d
    const style=d.style.slice()
    style[1]=colours.get(d.name)??'738595'
    // Preserve the cool backdrop as well as the selected jaw or teeth.
    // Mixing ivory into all three flattens the contrast on small screens.
    return {...d,style,paintedBone:key==='skull'||colours.has(d.name)}
  })
  return {parts,selected:detail.parts}
}

// Bring the highlighted region nearer the centre as magnification rises.
// Scale the screen offset by the inverse zoom so zooming out undoes
// the shift, including when a button press crosses the starting scale.
export function regionZoomOrigin([x,y],{w,h,cx,cy,zoom},next){
  if(x<0||x>w||y<0||y>h)return []
  if(next===zoom)return [x,y]
  const shift=(Math.max(1,zoom)/Math.max(1,next)-1)/(1-next/zoom)
  return [x+(x-cx)*shift,y+(y-cy)*shift]
}
