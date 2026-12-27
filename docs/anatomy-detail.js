import {referenceFor,sceneParts} from './renderer.js'

// Default to one side when the gap between paired structures would leave
// little room for detail. Left and right always refer to the model's body.
export const pairedArticles=new Map([
  ['patella','l'],['hands','l'],['feet','l'],['forearm','l'],['humerus','l'],['deltoid','l'],['upperarm','l'],
  ['lungs',''],['kidneys',''],['clavicle',''],['scapula',''],['femur',''],['shin',''],['thigh',''],
  ['calf',''],['ribs',''],['chest',''],['back',''],['ovaries',''],['tubes',''],['mammary','']
])

// The five lobes have numeric mesh IDs. Keep the same colour for each
// corresponding lobe on both sides, only in the single-lung study view.
const lobes={
  lobe85:['r','f59884'],lobe86:['r','dc774c'],lobe87:['r','ab5069'],
  lobe88:['l','f59884'],lobe89:['l','ab5069']
}

export const spineRegions={cervical:'55c9ca',thoracic:'edb265',lumbar:'b397e5'}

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
for(const key of ['small','colon'])studyViews[key]=namedViews('together','inside')
for(const key of ['bronchi','trachea'])studyViews[key]=namedViews('airways','lungs')
// A plain link opens the default view. For hands and feet that is the
// left side, so the view showing both sides needs its own link.
const sides={l:'left',r:'right','':'both'}
for(const [key,initial] of pairedArticles){
  const choices={...sides,...studyViews[key]}
  delete choices[initial]
  studyViews[key]=choices
}
// In body keeps the reference. Paired articles also need the side,
// and the pelvis can show either the skeleton or an organ comparison.
export function sharedBody(hash,key){
  const prefix='#'+key+'@body-'
  if(!hash.startsWith(prefix))return
  const [sex,word,...extra]=hash.slice(prefix.length).split('-')
  if(extra.length||!['male','female'].includes(sex))return
  if((referenceFor(key)??sex)!==sex)return
  if(!pairedArticles.has(key)){
    if(word===undefined)return {sex,selection:''}
    if(key==='pelvis'&&word==='organs')return {sex,selection:sex}
    return
  }
  const selection=Object.keys(sides).find(id=>sides[id]===word)
  if(selection!==undefined)return {sex,selection}
}
export function studySuffix(key,selection,body){
  if(body){
    const prefix='@body-'+body
    if(key==='pelvis'&&selection===body)return prefix+'-organs'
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
  if(!inBody&&(key==='small'||key==='colon')&&(selection==='together'||selection==='inside')){
    // Render the opaque coils first. Only the outer frame becomes translucent.
    const parts=sceneParts('organs','small').map(d=>({...d,style:[1,'ffba75',1,0]}))
    const seeThrough=selection==='inside'
    for(const d of sceneParts('organs','colon')){
      parts.push({...d,style:[1,'59cdd0',seeThrough?.28:1,seeThrough?1:0]})
    }
    return {selection,parts}
  }
  if(!inBody&&selection==='urinary'&&(key==='kidneys'||key==='bladder')){
    // Keep the narrow ureters distinct from the kidneys at phone scale.
    const tubes=sceneParts('organs','ureter').map(d=>({...d,style:[1,'ffdb73',1,0]}))
    const parts=[...sceneParts('organs','kidneys'),...tubes,...sceneParts('organs','bladder')]
    return {selection,parts}
  }
  if(key==='brain'){
    const [cerebellum]=sceneParts('organs','cerebellum')
    if(inBody){
      const parts=items.filter(d=>d.key!=='cerebellum')
      parts.unshift(cerebellum)
      return {selection:'',parts}
    }
    if(selection==='cerebellum')return {selection,parts:[cerebellum]}
    if(selection==='brainstem')return {selection,parts:items.filter(d=>d.name==='brainstem')}
    // Group the three original meshes as one article for close-up rendering.
    const parts=[...items,{...cerebellum,key:'brain'}]
    if(selection==='skull'){
      for(const bone of sceneParts('skeleton','skull')){
        parts.push({...bone,style:[1,'94c6e0',.24,1]})
      }
      return {selection,parts}
    }
    return {selection:'',parts}
  }
  if(!inBody&&key==='lungs'&&selection==='withHeart'){
    const parts=sceneParts('organs','heart')
    for(const lung of items){
      if(lobes[lung.name])parts.push({...lung,style:[1,'89bedc',.34,1]})
    }
    return {selection,parts}
  }
  if(!inBody&&(key==='trachea'||key==='bronchi')&&(selection==='airways'||selection==='lungs')){
    // Use a single copy of each airway at its original body coordinates.
    const parts=[...sceneParts('organs','trachea'),...sceneParts('organs','bronchi')]
    if(selection==='lungs'){
      for(const lung of sceneParts('organs','lungs')){
        if(lobes[lung.name])parts.push({...lung,style:[1,'89bedc',.28,1]})
      }
    }
    return {selection,parts}
  }
  if(!inBody&&Object.hasOwn(vesselRegions,key)&&Object.hasOwn(vesselRegions[key],selection)){
    const names=vesselRegions[key][selection]
    return {selection,parts:items.filter(d=>names.includes(d.name))}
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
        parts.push({...d,style:[1,'719bb8',d.name==='heart'?.32:.2,1]})
      }
    }
    return {selection,parts}
  }
  if(key==='spine'&&!inBody){
    const region=Object.hasOwn(spineRegions,selection)?selection:''
    const parts=region?items.filter(d=>d.name==='spine_'+region):items
    return {selection:region,parts:parts.map(d=>{
      const style=d.style.slice()
      style[1]=spineRegions[d.name.slice(6)]??style[1]
      return {...d,style}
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

// Use the last displayed phase as the starting point for a speed change.
// A paused heart keeps its shape while the camera moves around it.
export function heartbeat(){
  let phase=null,previous=null
  return (time,rate)=>{
    if(rate){
      phase??=0
      if(previous!==null)phase=(phase+(time-previous)*rate*.00118)%1
    }
    previous=rate?time:null
    return phase
  }
}
