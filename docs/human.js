import {spineSideCaption} from './locator.js'
import {sharedSpineCloseup,spineAt,spineTurnRadius,fitSpineTurn} from './anatomy-detail.js'
import {circulation,circulationScene} from './circulation.js'
import {eggMotion,eggPoint} from './egg-path.js'
import {airflowMarker,breathingControls,breathingScene,breathingParts,expansion,breathTransform} from './breathing.js'
import {onSeekLimit} from './lesson-slider.js'
import {urinaryFlow} from './urinary-flow.js'
import {sharedUrinaryBody,urinaryBodySuffix,urineZoomStep} from './urinary-flow.js'
import {createLocator} from './locator.js'
import {referenceFor,loadFemale,renderer,sceneParts,project,transform,pick,articleLayer,bounds,surfacePoint} from './renderer.js'
import {heartbeat as heartControls,vesselInView,heartPhoneFrame} from './heartbeat.js'
import { ui } from './locale.js'
import {digestivePairs,lobes,matchingLobe,pickLobe,highlightLobe,lobeCenter,lungViewport} from './anatomy-detail.js'
import {studySuffix,sharedStudy,sharedBody,eggPathOrgans,eggPathParts,pelvicOrgans,pairedContext,pairedArticles,detailView,spineRegions,vesselRegions,heartbeat} from './anatomy-detail.js'
import {digestion,digestiveScene} from './digestion.js'
import {bowelStudy,bowelOpacity,bowelLandmark} from './anatomy-detail.js'
import {swallowScene,swallowMotion} from './swallow.js'
import {jawScene,jawMotion,jawTurnWidth} from './jaw.js'
import {elbowScene,elbowMotion,elbowGuide} from './elbow.js'
import {kneeMotion,kneeScene} from './knee-motion.js'
import {hipMotion,hipScene} from './hip.js'
import {ankleMotion,ankleScene} from './ankle.js'
import {skullLayer,skullTarget,headArticles,sharedHeadCloseup,sharedSkull,structureContext,regionZoomOrigin} from './anatomy-detail.js'
import {beatPercent,beatFrame,lungBeatCaption,previousBeatStop,nextBeatStop,singleBeatStart,updateSingleBeat,beatSliderMarkup,syncBeatSlider} from './heartbeat.js'
import {wristMotion,wristScene} from './wrist.js'
import {lessonLinks,motionControls,sharedMotion,sharedLesson,organLessons} from './anatomy-motion.js'
import { A } from './sections.js'
import {femaleBladder,frontPoints as spots,frontLabels,rearLabels,markerInsets} from './anatomy-labels.js'
export function mount({$, $$, openPart, icon, notice, setPressed}) {
const stage=$('#stage'),space=$('#space'),labels=$('#labels'),article=$('#article'),pop=$('#dialog')
// Keep the ring off neighboring coronary branches at phone scale.
const locator=createLocator(space,()=>focus==='heart'&&selection?clamp(scale*.007,5,9):9)
let anchor
// Article close-ups can favour a different side from overview labels.
const locatorHints={
 // Keep the ring on the forehead at the opening angle, even on small screens.
 skull:[.012,1.665,.085],
 // The bladder mesh extends down the outlet. Mark the rounded sac.
 bladder:[0,.895,-.01],
 scapula:[-.1,1.356,-.09],bronchi:[.004,1.355,-.02],diaphragm:[-.059,1.243,.048],
 ribs:[-.111,1.31,.052],tubes:[.048,.94,-.008]
}
const drawAirflow=airflowMarker(space)
const airways=document.createElement('button')
airways.hidden=true
airways.id='breathAirways'
airways.title='See the airways through the lungs'
airways.innerHTML='<span>Airways</span><b class="toggle"></b>'
$('#context').after(airways)
airways.onclick=()=>{
 if(!breath?.active)return
 breath.toggleBranches()
 sync()
}
let model=$('#model')
const cameraKeys=model.getAttribute('aria-keyshortcuts')
let lessonStep,lessonBack
const leftBones=keys=>keys.flatMap(key=>sceneParts('skeleton',key)).filter(d=>d.name.endsWith('_l'))
const demonstrations=[
  {...circulation,articles:['aorta'],scene:()=>circulationScene($('#viewer'),sceneParts)},
  {...eggMotion,articles:['tubes','ovaries','uterus'],scene:()=>{
    const marker=document.createElement('i')
    marker.className='egg-marker'
    marker.setAttribute('aria-hidden','true')
    $('#viewer').append(marker)
    const items=eggPathParts().filter(d=>!d.name.endsWith('_r'))
    return {items,marker,move:eggPoint}
  }},
  {...jawMotion,articles:['mandible','skull'],guide:viewer=>jawMotion.guide(viewer,sex,view=>demo.setGuideView(view)),
    target:(point,zoom)=>jawMotion.target(point,zoom,sex,
      mobile.matches&&!compactLandscape.matches?H:undefined,cy,baseScale),
    scene:()=>jawScene(sceneParts('skeleton','skull',false,sex))},
  {...digestion,articles:['small','colon'],scene:()=>digestiveScene($('#viewer'),sceneParts)},
  {...swallowMotion,articles:['esophagus','stomach'],scene:()=>swallowScene(
    sceneParts('organs','esophagus')[0],sceneParts('organs','stomach')[0])},
  {...elbowMotion,guide:elbowGuide,articles:['upperarm','humerus','forearm'],scene:()=>elbowScene(
    leftBones(['humerus','forearm','hands']))},
  {...hipMotion,articles:['femur','pelvis'],scene:()=>hipScene([
    ...sceneParts('skeleton','pelvis'),...leftBones(['femur','patella','shin','feet'])])},
  {...kneeMotion,articles:['thigh','patella'],scene:()=>kneeScene(
    leftBones(['femur','patella','shin','feet']),sceneParts('muscles','thigh'))},
  {...ankleMotion,articles:['feet','shin','calf'],scene:()=>ankleScene(
    leftBones(['femur','patella','shin','feet']),['calf','shin_muscles'].flatMap(key=>sceneParts('muscles',key)))},
  {...wristMotion,articles:['hands'],scene:()=>wristScene(
    leftBones(['humerus','forearm','hands']),['forearm_muscles','hand_muscles'].flatMap(key=>sceneParts('muscles',key)))}
]
const lessonEntries=lessonLinks(demonstrations)
const motions=new Map(demonstrations.flatMap(motion=>motion.articles.map(key=>[key,motion])))

let demo,motionScene,demoTimer,overview
const guides=document.createElement('button')
guides.id='motionGuides'
guides.hidden=true
guides.title='Show or hide movement arrows and diagrams'
guides.innerHTML='<span>Guides</span><b class="toggle"></b>'
const muscles=document.createElement('button')
muscles.id='motionMuscles'
muscles.hidden=true
muscles.textContent='Muscles'
muscles.title='Show or hide the muscles'
$('#context').after(guides,muscles)
muscles.onclick=()=>{
 if(!motionScene?.bones)return
 const show=!demo.muscles
 demo.showMuscles(show)
 items=show?motionScene.items:motionScene.bones
 setPressed(muscles,show)
 lastDraw=''
 request()
}
function sizeGuide(){
 motionScene?.guide?.resize?.(space.getBoundingClientRect(),$('.tools').getBoundingClientRect(),{controlTop,toolEdge})
}
guides.onclick=()=>{
 if(!motionScene)return
 const show=!motionScene.guide
 motionScene.guide?.remove()
 motionScene.guide=show?demo.motion.guide($('#viewer')):null
 setPressed(guides,show)
 demo.showGuides(show)
 sizeGuide()
 request()
}
const demoPreference=matchMedia('(prefers-reduced-motion: reduce)')
demoPreference.addEventListener('change',event=>{
 if(!event.matches||!demo?.active)return
 demo.pause()
 if(autoplay)spin(false)
})
const modes=ui.layersList, names=ui.short
const mobile=matchMedia('(max-width:760px),(max-width:1024px) and (orientation:portrait)')
let heart
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let quiet=reducedMotion.matches
reducedMotion.addEventListener('change',event=>{
 quiet=event.matches
 if(quiet)heart?.pause()
})
const clamp=(a,l,h)=>Math.min(h,Math.max(l,a)), toRad=Math.PI/180
const tagCache=new Map()
let breath,beatTimer,lastDraw='',engine,items=[],W,H,cx,cy,plotWidth,baseScale,view,scale,raf,previous=0,focus='',layer='all',inBody=false,autoplay=false,showNames=true,full=false,hov='',toastID,returnState=null
const pose=()=>({yaw:-.32,pitch:0,zoom:1,dx:0,dy:0})
let cam=pose()
let sex='male',femaleReady=false,loading=false
function loadingPanel(id,subject){
 const panel=document.createElement('div')
 panel.id=id
 panel.className='anatomy-loading'
 panel.hidden=true
 const message=document.createElement('span')
 message.setAttribute('role','status')
 const retry=document.createElement('button')
 retry.textContent='Retry'
 retry.setAttribute('aria-label','Retry loading '+subject)
 retry.onpointerdown=e=>e.stopPropagation()
 retry.onclick=()=>{
   if(document.activeElement===retry)model.focus({preventScroll:true})
   // One interruption can affect both files. Retry only failed requests.
   if(mainLoad.failed)loadAnatomy()
   if(referenceLoad.failed&&sex==='female')ensureFemale()
 }
 function setFailed(failed){
   message.textContent=failed?'Could not load '+subject+'.':'Loading '+subject+'…'
   retry.hidden=retry.disabled=!failed
 }
 setFailed(false)
 panel.append(message,retry)
 space.append(panel)
 return {panel,setFailed,get failed(){return !retry.hidden}}
}
const referenceLoad=loadingPanel('referenceLoading','female anatomy')
const mainLoad=loadingPanel('anatomyLoading','anatomy')
const loadingReference=referenceLoad.panel,anatomyStatus=mainLoad.panel
const picker=document.createElement('div')
picker.id='bodyReference'
picker.setAttribute('role','group')
picker.ariaLabel='Adult anatomy reference'
picker.innerHTML='<button data-reference="male">Male</button><button data-reference="female">Female</button>'
// The layer rail has no heading on short landscape phones.
const compactLandscape=matchMedia('(max-width:760px) and (orientation:landscape) and (max-height:510px)')
const shortBrain=matchMedia('(max-width:760px) and (max-height:660px) and (orientation:portrait)')
function placePicker(){
  const active=document.activeElement
  // Reuse the same control so switching references preserves the
  // current landmark, overlay opacity and camera angle.
  if(headArticles.has(focus)){
    const compact=focus==='brain'&&shortBrain.matches
    const controls=compact?article.querySelector('.latin'):
      article.querySelector('.skull-opacity')??article.querySelector('.anatomy-detail')??
      article.querySelector('.anatomy-motion')??article.querySelector('.latin')
    if(controls.nextElementSibling===picker)return
    controls.after(picker)
  }else if(compactLandscape.matches){
    if($('header').contains(picker))return
    $('header .brand').after(picker)
  }else{
    if($('.heading').contains(picker))return
    $('.heading').append(picker)
  }
  if(picker.contains(active))active.focus({preventScroll:true})
}
compactLandscape.addEventListener('change',placePicker)
shortBrain.addEventListener('change',placePicker)
placePicker()
// Use the same tissue for camera alignment at every opacity. The ring
// moves onto bone at 100%, but using that point to align the next head
// would accumulate a pan each time a comparison spans both layers.
let headPin,brainAnchor
for(const button of picker.children)button.onclick=()=>{
  // Freeze the jaw at the same point in its glide for comparison,
  // even when the other mesh still needs to load.
  if(demo?.active&&demo.motion.name==='jaw'){
    if(sex===button.dataset.reference)return
    demo.pause()
  }
  // Keep the selected landmark under the same pixel when the head
  // proportions change. The next reference may still be downloading.
  if(inBody&&headArticles.has(focus)&&(selection||focus==='brain')&&
     anchor&&cam.zoom>1&&sex!==button.dataset.reference){
    camera()
    headPin={cam,selection,point:project(brainAnchor??anchor,view,scale,cx,H/2)}
  }
  sex=button.dataset.reference
  spin(false)
  highlight('')
  sync()
}
const compare=document.createElement('button')
compare.id='comparePelvis'
compare.textContent='Pelvis'
compare.title='Compare pelvic organs'
compare.onclick=()=>{
  openPart('pelvis')
  article.querySelector('[data-detail="'+sex+'"]').click()
}
const split=document.createElement('button')
split.id='splitLayers'
split.textContent='Split'
split.title=split.ariaLabel='Split view with bones on the left and muscles on the right'
const seam=document.createElement('div')
seam.id='layerSeam'
const grip=document.createElement('div')
grip.tabIndex=0
grip.setAttribute('role','slider')
grip.setAttribute('aria-label','Bones and muscles divider')
grip.title='Drag or use arrow keys to reveal bones on the left and muscles on the right'
grip.textContent='↔'
seam.append(grip)
space.append(seam)
let position=50,seamX,gripY,travel,dragStart
function moveDivider(value){
 position=clamp(Math.round(value),0,100)
 seamX=cx+travel*(position-50)/50
 seam.style.left=seamX+'px'
 grip.setAttribute('aria-valuenow',position)
 grip.setAttribute('aria-valuetext',position===50?'Centered':Math.abs(position-50)*2+'% toward '+(position<50?'muscles':'bones'))
 request()
}
grip.onpointerdown=e=>{
 e.stopPropagation()
 if(e.button!==0||dragStart)return
 grip.setPointerCapture(e.pointerId)
 dragStart={id:e.pointerId,x:e.clientX,position}
 highlight('')
}
grip.onpointermove=e=>{
 e.stopPropagation()
 if(e.pointerId!==dragStart?.id)return
 previewMotion()
 moveDivider(dragStart.position+(e.clientX-dragStart.x)*50/travel)
}
grip.onlostpointercapture=e=>{
 if(e.pointerId===dragStart?.id)dragStart=null
}
grip.onkeydown=e=>{
 const steps={ArrowLeft:-2,ArrowDown:-2,ArrowRight:2,ArrowUp:2,Home:-100,End:100}
 if(!Object.hasOwn(steps,e.key))return
 e.stopPropagation()
 e.preventDefault()
 moveDivider(position+steps[e.key])
}
$('#bar').append(split,compare)
let comparingLayers=false
split.onclick=()=>{
  comparingLayers=!comparingLayers
  highlight('')
  sync()
}
function ensureFemale(){
 if(femaleReady||loading)return
 loading=true
 referenceLoad.setFailed(false)
 picker.setAttribute('aria-busy','true')
 loadFemale().then(()=>{
   femaleReady=true
   if(sex==='female')sync()
 },()=>{
   if(sex!=='female')return
   // Preserve the requested reference, article and paused lesson.
   // A later layout sync must not silently retry a failed transfer.
   referenceLoad.setFailed(true)
 }).finally(()=>{
   loading=false
   picker.removeAttribute('aria-busy')
 })
}
function init(){
 $('#modes').innerHTML=Object.entries(modes).map(([id,label])=>'<button class="mode" data-mode="'+id+'" aria-pressed="'+(layer===id)+'"><img src="img/'+id+'.webp" alt="" draggable="false">'+label+'<b class="dot"></b></button>').join('')
 $('#catalog span').textContent=Object.keys(A).length
 $('#modes').onclick=e=>{let id=e.target.closest('button')?.dataset.mode;if(id)setLayer(id)}

}
function setLayer(id){
 comparingLayers=false
 layer=id
 spin(false);highlight('')
 sync()
}
let urinaryBarTop
let selection='',frame,flow,flowBookmark
let spinePin
const phaseAt=heartbeat()
let beatRate=quiet?0:1,pausedByUser=false,resumeRate=1,singleBeatPending=false
function showBeatCaption(speed,phase){
 const slider=speed.querySelector('input')
 slider.hidden=beatRate===1
 const caption=lungBeatCaption(phase,beatRate)
 if(!slider.hidden)syncBeatSlider(slider,phase??0,caption?.action)
 const label=speed.querySelector('span')
 const action=caption?.action??ui.heartbeat
 if(label.textContent===action)return
 label.textContent=action
 article.querySelector('.detail-note').textContent=caption?.note??ui.heartNotch
}
function setRate(rate,seek){
 if(rate===1||rate===.25)resumeRate=rate
 beatRate=rate
 const phase=phaseAt(0,0,seek)
 // A pause keeps the single beat's stopping point. A seek or a completed
 // beat returns the shortcut to the last continuous speed.
 if(rate||seek!==undefined||phase===1)singleBeatPending=rate==='once'
 const speed=article.querySelector('.lung-speed')
 if(speed){
   for(const button of speed.querySelectorAll('[data-rate]'))setPressed(button,button.dataset.rate===String(rate))
   article.querySelector('.detail-note').setAttribute('aria-live',rate?'off':'polite')
   updateSingleBeat(speed.querySelector('[data-rate=once]'),phase,beatRate)
   showBeatCaption(speed,phase)
 }
 lastDraw=''
 request()
}
reducedMotion.addEventListener('change',event=>{
 if(event.matches){setRate(0);flow?.pause()}
 else if(!pausedByUser&&!beatRate)setRate(1)
})
function showsHeartbeat(){
 return !breath?.active&&((focus==='heart'&&!selection&&!inBody)||(focus==='lungs'&&selection==='withHeart'))
}
function lobeName(name){
 const [side,,position]=lobes[name]
 return ui.lobeNames[position]+' '+ui.lobeLocation[side]
}
function compactLobeName(tip,key){
 const [side,,position]=lobes[key]
 tip.textContent=ui.lungSide[side]+'\n'+ui.lobeNames[position]+' '+ui.lobe
 tip.classList.add('lobe-side')
}
function lobeAt([x,y]){
 if(!engine||!view||!loadingReference.hidden||inBody||breath?.active||selection==='withHeart')return
 return pickLobe(items,view,(x-cx)/scale,(H/2-y)/scale)
}
function lungYaw(side){
 return side==='l'?-1.32:side==='r'?1.32:angles('lungs')
}
function selectLung(side,name){
 // Keep a reader's rotation while refitting the new extent. From the
 // original view, turn to the side to expose the fissures as usual.
 const turned=cam.yaw!==lungYaw(selection)||cam.pitch!==0
 selection=side
 if(name)lungStudy(article.querySelector('.lung-lobes'),side,name)
 if(turned){
   spin(false)
   cam={...pose(),yaw:cam.yaw,pitch:cam.pitch}
 }else reset()
 sync()
}
function tapLobe(pt){
 const name=lobeAt(pt)
 const panel=article.querySelector('.lung-lobes')
 if(!name||!panel)return
 if(!panel.hidden)return panel.querySelector('[data-lobe="'+name+'"]')?.click()
 selectLung(lobes[name][0],name)
}
function lungStudy(panel,side,initial){
 panel.hidden=side!=='l'&&side!=='r'
 // Breathing and In body temporarily hide the isolated lung. Keep the
 // selection for the return trip, but never apply it to the wider view.
 if(panel.hidden&&panel.dataset.side===selection)return
 if(panel.hidden)side=''
 if(panel.dataset.side!==side){
   // Keep the same highlight on a direct switch between lungs. Both
   // and With heart clear it when they remove the single-lung controls.
   const previous=panel.querySelector('[aria-pressed=true]')?.dataset.lobe
   initial??=matchingLobe(previous,side)
   panel.dataset.side=side
   panel.replaceChildren()
   if(!side)return
   const title=document.createElement('span')
   title.textContent=ui.highlightLobe
   panel.append(title)
   for(const [name,[lung,color,label]] of Object.entries(lobes)){
     if(lung!==side)continue
     const button=document.createElement('button')
     button.textContent=ui.lobeNames[label]
     // The short layout hides the heading. Keep the side in each button's name.
     button.ariaLabel=lobeName(name)
     button.style.setProperty('--lobe','#'+color)
     button.dataset.lobe=name
     setPressed(button,name===initial)
     button.onclick=()=>{
       // Hold the same angle while comparing highlighted lobes.
       if(autoplay)spin(false)
       const active=panel.querySelector('[aria-pressed=true]')
       if(active)setPressed(active,false)
       setPressed(button,active!==button)
       // Even at normal scale, a pan can hide the next lobe behind the controls.
       // Keep the viewing angle and magnification as the target changes.
       cam.dx=cam.dy=0
       sync()
     }
     panel.append(button)
   }
 }
 if(!side)return
 const selected=panel.querySelector('[aria-pressed=true]')
 panel.firstElementChild.textContent=selected?.ariaLabel??ui.highlightLobe
 return selected?.dataset.lobe
}

function detailControls(){
 article.querySelector('.lung-lobes')?.remove()
 article.querySelector('.lung-speed')?.remove()
 article.querySelector('.anatomy-detail')?.remove()
 article.querySelector('.detail-note')?.remove()
 const overlay=focus==='brain'?sharedSkull(location.hash):null
 const isolated=sharedHeadCloseup(location.hash,focus)
 const context=isolated??overlay??sharedBody(location.hash,focus)
 if(context?.sex){sex=context.sex;inBody=!isolated}
 selection=context?.selection??sharedStudy(location.hash,focus)??pairedArticles.get(focus)??''
 if(focus==='pelvis'&&selection)sex=selection
 const eggPath=eggPathOrgans.includes(focus)
 const paired=pairedArticles.has(focus)
 const lungs=focus==='lungs'
 const spine=focus==='spine',heart=focus==='heart',skull=focus==='skull'
 article.querySelector('.bowel-opacity')?.remove()
 const digestive=digestivePairs.get(focus)
 const bowel=bowelStudy(location.hash,focus)
 if(bowel){
   selection='inside'
   if(bowel.sex){sex=bowel.sex;inBody=true}
 }
 const airway=focus==='trachea'||focus==='bronchi'
 const regions=vesselRegions[focus]
 const group=document.createElement('div')
 group.className='anatomy-detail'
 group.setAttribute('role','group')
 let options
 if(focus==='pelvis'){
   group.ariaLabel='Compare pelvic organs'
   options=[['','Bones'],['male','Male'],['female','Female']]
 }else if(regions){
   group.classList.add('vessel-regions')
   group.ariaLabel=ui.vesselRegion
   options=[['',ui.allRegions],...Object.keys(regions).map(key=>[key,ui.vesselParts[key]])]
 }else if(focus==='kidneys'||focus==='bladder'){
   const urinary=sharedUrinaryBody(location.hash,focus)
   if(urinary){
     sex=urinary.sex
     inBody=true
     selection='urinary'
     flowBookmark=urinary.bookmark
   }
   group.ariaLabel=ui.urinaryView
   if(focus==='kidneys'){
     group.classList.add('paired-context')
     options=[['l',ui.leftSide],['',ui.bothSides],['r',ui.rightSide]]
   }else options=[['',A.bladder.name]]
   options.push(['urinary',ui.withUreters])
 }else if(focus==='brain'){
   group.classList.add('brain-parts')
   group.ariaLabel=ui.brainView
   options=[['',A.brain.name],['skull',ui.inSkull],['brainstem',ui.brainstem],['cerebellum',A.cerebellum.name]]
 }else if(digestive){
   group.classList.add('digestive-view')
   // Scope the shortcuts to the layer buttons so the opacity slider
   // keeps its native arrow and endpoint keys.
   group.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End')
   group.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
     const index=[...group.children].indexOf(e.target)
     if(index<0)return
     const count=group.childElementCount
     const next={ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[e.key]
     if(!Number.isInteger(next))return
     e.preventDefault()
     const button=group.children[next]
     button.focus()
     if(button.getAttribute('aria-pressed')!=='true')button.click()
   }
   group.ariaLabel=digestive.surface==='biliary'?ui.biliaryView:ui.intestineView
   options=[['',ui.alone],['together',ui.together],['inside',ui.seeThrough]]
 }else if(airway){
   group.ariaLabel=ui.airwayView
   options=[['',A[focus].name],['airways',ui.airways],['lungs',ui.withLungs]]
 }else if(skull){
   group.ariaLabel=ui.skullView
   options=[['',ui.wholeSkull],['jaws',ui.jaws],['teeth',ui.teeth]]
 }else if(heart){
   group.ariaLabel=ui.heartView
   // Compare coronary layers without changing the viewing angle.
   group.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End')
   group.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
     const button=e.target.closest('button')
     if(!button)return
     let target
     if(e.key==='ArrowLeft')target=button.previousElementSibling??group.lastElementChild
     else if(e.key==='ArrowRight')target=button.nextElementSibling??group.firstElementChild
     else if(e.key==='Home')target=group.firstElementChild
     else if(e.key==='End')target=group.lastElementChild
     else return
     e.preventDefault()
     target.focus()
     if(target.getAttribute('aria-pressed')!=='true')target.click()
   }
   options=[['',ui.wholeHeart],['trace',ui.traceHeart],['isolated',ui.coronaryArteries]]
 }else if(spine){
   spinePin=null
   const closeup=sharedSpineCloseup(location.hash)
   if(closeup){
     sex=closeup.sex
     selection=closeup.selection
   }
   const reference=document.createElement('select')
   reference.id='spineReference'
   reference.ariaLabel=picker.ariaLabel
   for(const button of picker.children)reference.add(new Option(button.textContent,button.dataset.reference))
   reference.onchange=()=>{
     // Pin the same landmark even if the second mesh arrives asynchronously.
     if(inBody&&selection&&cam.zoom>1&&anchor){
       camera()
       spinePin={selection,point:project(anchor,view,scale,cx,H/2)}
     }
     picker.children[reference.selectedIndex].click()
   }
   article.querySelector('.eyebrow').before(reference)
   group.ariaLabel=ui.spineRegion
   // Follow the column from neck to lower back while keeping Tab available.
   group.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
     const button=e.target.closest('[data-detail]')
     if(!button)return
     const prev=button.previousElementSibling,next=button.nextElementSibling
     const targets={ArrowUp:prev,ArrowLeft:prev,ArrowDown:next,ArrowRight:next,
       Home:group.firstElementChild,End:group.lastElementChild}
     if(!Object.hasOwn(targets,e.key))return
     e.preventDefault()
     const target=targets[e.key]
     if(!target)return
     target.focus({preventScroll:true})
     target.click()
     // A scrolled article can hide the next row under its sticky toolbar.
     const row=target.getBoundingClientRect()
     const panel=article.getBoundingClientRect()
     const toolbar=article.querySelector('.article-controls').getBoundingClientRect()
     const top=Math.max(panel.top,toolbar.bottom)+8,bottom=panel.bottom-8
     if(row.top<top)article.scrollTop+=row.top-top
     else if(row.bottom>bottom)article.scrollTop+=row.bottom-bottom
   }
   options=[['',ui.allRegions],...Object.keys(spineRegions).map(key=>[key,...ui.spineParts[key]])]
 }else if(eggPath){
   group.ariaLabel='View the uterus, ovaries and fallopian tubes'
   options=focus==='uterus'?[['',A.uterus.name]]:[['l',ui.leftSide],['',ui.bothSides],['r',ui.rightSide]]
   options.push(['together',focus==='uterus'?'With tubes':'With uterus'])
 }else if(paired){
   group.ariaLabel=lungs?ui.lungView:ui.bodySide
   options=[['l',ui.leftSide,lungs&&ui.leftLobes],['',ui.bothSides],['r',ui.rightSide,lungs&&ui.rightLobes]]
   if(lungs){
     group.classList.add('paired-context')
     options.push(['withHeart',ui.withHeart])
   }
 }else return
 for(const [value,label,caption] of options){
   const button=document.createElement('button')
   button.dataset.detail=value
   button.textContent=label
   if(caption){
     const note=document.createElement('small')
     note.textContent=caption
     if(spine)note.style.color='#'+spineRegions[value]
     button.append(note)
   }
   button.onclick=()=>{
     const brainOverlay=focus==='brain'&&[selection,value].every(part=>!part||part==='skull')
     // A second tap on an isolated brain part must preserve its close-up.
     if(selection===value&&(brainOverlay||!inBody&&(skull||focus==='brain')))return
     if(inBody&&brainOverlay){
       spin(false)
       selection=value
       sync()
       return
     }
     if(spine||inBody&&(regions||skull||focus==='brain')){
       spin(false)
       if(selection===value)return
       // Keep the viewing angle. Fit each isolated spine region to its
       // own bounds, and restore magnification around in-body landmarks.
       const zoom=inBody?cam.zoom:1
       selection=value
       cam.dx=cam.dy=0
       cam.zoom=Math.min(1,zoom)
       sync()
       if(value&&zoom>1)zoomAtMarker(zoom)
       return
     }
     const heartOverlay=lungs&&(value==='withHeart'||!value&&selection==='withHeart')
     // Preserve the angle and zoom for overlays on the same anatomy.
     // Refit only when adding or removing the rest of an organ system.
     if(inBody&&(digestive||airway||heart||heartOverlay)){
       const refit=(digestive||airway)&&!!value!==!!selection||
         heartOverlay&&(selection==='l'||selection==='r')
       selection=value
       if(refit)cam={...pose(),yaw:cam.yaw,pitch:cam.pitch}
       sync()
       return
     }
     // Keep the same close-up while switching layers of the same model.
     if(focus==='pelvis'){
       if(value)sex=value
       if(history.state?.pelvicView)history.replaceState({...history.state,pelvicView:null},'')
       if(inBody){
         selection=value
         spin(false)
         sync()
         return
       }
     }
     if(!inBody&&(paired||eggPath||airway)&&value===selection)return
     if(lungs&&!inBody&&[selection,value].some(side=>side==='l'||side==='r'))return selectLung(value)
     if(inBody&&paired&&['','l','r'].includes(value)){
       spin(false)
       if(selection===value)return
       selection=value
       // Keep the angle. Reapply the close-up around the new side's marker
       // so that switching hands, for example, doesn't leave it off screen.
       const zoom=cam.zoom
       cam.dx=cam.dy=0
       cam.zoom=Math.min(1,zoom)
       sync()
       if(value&&zoom>1&&anchor){
         const rot=transform(cam.yaw,cam.pitch)
         zoomBy(zoom,...project(anchor,{rot,center:frame.mid},baseScale,cx,cy))
       }
       return
     }
     // Tapping Alone again should leave a close-up at its current zoom.
     if(digestive&&value===selection)return
     const samePair=digestive&&selection!==''&&value!==''
     const bothLungs=lungs&&[selection,value].every(side=>!side||side==='withHeart')
     const keepPose=!inBody&&(heart||samePair||bothLungs||focus==='pelvis')
     // Compare sides from the same angle. Lung lobes and the urinary tract
     // have dedicated viewing angles that reveal otherwise hidden details.
     const compareSides=paired&&!lungs&&selection!=='urinary'&&value!=='urinary'
     // The skull adds the jaw below the brain. Refit the larger bounds
     // without losing the side the reader rotated into view.
     const keepAngle=!inBody&&(airway||digestive||eggPath||compareSides||brainOverlay||turnedSkull())
     // Apply the comparison angle only from the untouched article angle.
     // A reader who rotated the organ can keep inspecting that same side.
     const preset=digestive?.pitch!==undefined&&cam.yaw===angles(focus)&&
       cam.pitch===(selection?digestive.pitch:0)
     const beatPanelChanges=heart&&!!value!==!!selection
     selection=value
     inBody=false
     // Fit the new extent without losing the viewing angle.
     if(!keepPose&&keepAngle){
       spin(false)
       cam={...pose(),yaw:cam.yaw,pitch:cam.pitch}
       if(preset)cam.pitch=selection?digestive.pitch:0
     }else if(!keepPose)reset()
     sync()
     // The beat controls appear above the selected layer. Keep the
     // focused row in view and restore the title when the controls fold.
     if(beatPanelChanges){
       const bottom=group.getBoundingClientRect().bottom-article.getBoundingClientRect().bottom
       article.scrollTop=Math.max(0,article.scrollTop+bottom+6)
     }
   }
   group.append(button)
 }
 // Side selection disappears during a demonstration. Keep Step above
 // it so a second tap at the same position advances the lesson.
 const controls=article.querySelector('.anatomy-motion')??article.querySelector('.latin')
 controls.after(group)
 if(focus==='brain'||skull){
   // Follow the reading order in both the one-row and two-row layouts.
   // Keep Tab available for the opacity slider and reference switch.
   group.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End')
   group.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
     const button=e.target.closest('[data-detail]')
     if(!button)return
     const first=group.firstElementChild,last=group.lastElementChild
     const targets={ArrowLeft:button.previousElementSibling??last,
       ArrowRight:button.nextElementSibling??first,Home:first,End:last}
     if(!Object.hasOwn(targets,e.key))return
     e.preventDefault()
     const target=targets[e.key]
     target.focus()
     if(target.getAttribute('aria-pressed')!=='true')target.click()
   }
 }
 if(focus==='brain'){
   const panel=document.createElement('div')
   panel.className='skull-opacity'
   panel.innerHTML='<label>Skull opacity <input type="range" min="0" max="100" step="1"><span aria-hidden="true"></span></label><button aria-label="Reset skull opacity">Reset</button>'
   const slider=panel.querySelector('input')
   if(context?.opacity!==undefined)slider.dataset.opacity=context.opacity
   // Hold the same angle while comparing layers, including on Reset.
   const applyOpacity=()=>{
     if(autoplay)spin(false)
     updateSkull(panel)
     request()
   }
   // A single keyboard step should keep the fine brain surface and
   // shadows. Use the lighter preview only while dragging or repeating.
   let previousInput=-Infinity
   slider.onpointerdown=()=>{if(autoplay)spin(false)}
   onSeekLimit(slider,slider.onpointerdown)
   slider.oninput=event=>{
     slider.dataset.opacity=slider.value
     if(slider.matches(':active')||event.timeStamp-previousInput<settleDelay)previewMotion()
     previousInput=event.timeStamp
     applyOpacity()
   }
   panel.querySelector('button').onclick=()=>{
     delete slider.dataset.opacity
     applyOpacity()
   }
   group.after(panel)
 }
 if(lungs){
   const speed=document.createElement('div')
   speed.className='lung-speed'
   speed.setAttribute('role','group')
   speed.ariaLabel=ui.heartbeat
   const label=document.createElement('span')
   label.textContent=ui.heartbeat
   speed.append(label)
   for(const [rate,text] of [[0,ui.pause],[.25,'¼×'],[1,'1×']]){
     const button=document.createElement('button')
     button.textContent=text
     button.dataset.rate=rate
     setPressed(button,beatRate===rate)
     button.onclick=()=>{pausedByUser=rate===0;setRate(rate)}
     speed.append(button)
   }
   for(const [direction,stop] of [['Back',previousBeatStop],['Step',nextBeatStop]]){
     const button=document.createElement('button')
     button.textContent=direction==='Back'?'Back':ui.discover.step
     button.dataset['lesson'+direction]=''
     button.ariaLabel=(direction==='Back'?'Previous':'Next')+' heartbeat step'
     button.onclick=()=>{pausedByUser=true;setRate(0,stop(phaseAt()))}
     speed.append(button)
   }
   const cycle=document.createElement('div')
   cycle.innerHTML=beatSliderMarkup
   const single=document.createElement('button')
   updateSingleBeat(single,phaseAt(),beatRate)
   single.dataset.rate='once'
   setPressed(single,beatRate==='once')
   single.onclick=()=>{pausedByUser=false;setRate('once',singleBeatStart(phaseAt(),beatRate))}
   cycle.append(single)
   speed.append(cycle)
   const slider=speed.querySelector('input')
   slider.hidden=beatRate===1
   slider.onpointerdown=()=>{pausedByUser=true;setRate(0)}
   onSeekLimit(slider,slider.onpointerdown)
   slider.oninput=()=>{pausedByUser=true;setRate(0,slider.valueAsNumber/100)}
   group.after(speed)
   const panel=document.createElement('div')
   panel.className='lung-lobes'
   panel.setAttribute('role','group')
   panel.ariaLabel=ui.highlightLobe
   // Follow the visible lobes from top to bottom. Keep Tab and Space
   // available for moving focus and clearing a highlight independently.
   panel.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
     const buttons=[...panel.querySelectorAll('[data-lobe]')]
     const i=buttons.indexOf(e.target)
     if(i<0)return
     const positions={ArrowUp:i-1,ArrowLeft:i-1,ArrowDown:i+1,ArrowRight:i+1,
       Home:0,End:buttons.length-1}
     if(!Object.hasOwn(positions,e.key))return
     e.preventDefault()
     const target=buttons[positions[e.key]]
     if(!target)return
     target.focus()
     if(target.getAttribute('aria-pressed')!=='true')target.click()
   }
   speed.after(panel)
   if(Object.hasOwn(lobes,selection)){
     const initial=selection
     selection=lobes[initial][0]
     lungStudy(panel,selection,initial)
   }
 }
 if(eggPath){
   const note=document.createElement('p')
   note.className='egg-context'
   const name=(key,text)=>{
     const span=document.createElement('span')
     span.style.color='#'+sceneParts('organs',key)[0].color
     span.textContent=text
     return span
   }
   note.append('Find the ',name('uterus','uterus'),' in the center and an ',name('ovaries','ovary'),' near each ',name('tubes','fallopian tube'),'.')
   group.after(note)
 }else if(heart||regions||digestive||lungs||focus==='pelvis'){
   const note=document.createElement('p')
   note.className='detail-note'
   note.textContent=lungs?ui.heartNotch:digestive?'':heart?ui.coronaryNote:ui.vesselNote
   if(digestive)note.setAttribute('aria-live','polite')
   if(digestive?.surface==='intestines'){
     const panel=document.createElement('div')
     panel.className='bowel-opacity'
     panel.innerHTML='<label>Colon opacity<input type="range" min="0" max="100"><span aria-hidden="true"></span></label><button aria-label="Reset colon opacity">Reset</button>'
     const slider=panel.querySelector('input')
     const initial=Math.round(digestive.opacity*100)
     slider.value=bowel?.opacity??initial
     // Hold the angle for layer comparisons. Keep single key steps sharp
     // and reserve the software preview for drags and held arrow keys.
     const holdAngle=()=>{if(autoplay)spin(false)}
     slider.onpointerdown=holdAngle
     onSeekLimit(slider,holdAngle)
     let previousInput=-Infinity
     const applyOpacity=()=>{
       holdAngle()
       updateBowel(panel)
       request()
     }
     slider.oninput=event=>{
       if(engine&&!engine.gpu&&(slider.matches(':active')||event.timeStamp-previousInput<settleDelay))previewMotion()
       previousInput=event.timeStamp
       applyOpacity()
     }
     panel.lastElementChild.onclick=()=>{slider.value=initial;applyOpacity()}
     group.after(panel)
   }
   if(lungs)note.setAttribute('aria-live',beatRate?'off':'polite')
   const lastControl=article.querySelector('.lung-speed,.bowel-opacity')??group
   lastControl.after(note)
 }
}
// Use the same key on the mesh, its in-body marker and the caption.
function bowelColor(key){
 const pair=digestivePairs.get(key)
 return '#'+pair.colors[key===pair.inner?0:1]
}
function bowelCaption(note,caption){
 if(note.dataset.caption===caption)return
 note.dataset.caption=caption
 note.replaceChildren(...caption.split(/(\{small\}|\{colon\})/).map(token=>{
   if(token!=='{small}'&&token!=='{colon}')return token
   const key=token.slice(1,-1)
   const label=document.createElement('span')
   label.textContent=ui.short[key].toLowerCase()
   label.style.color=bowelColor(key)
   return label
 }))
}
// A narrow split view can put the initial marker behind the zoom
// buttons even at 1x. Check after layout and when changing layers,
// keeping the same anatomical point while rotating or dragging.
let checkBowelAnchor=false
function placeBowelAnchor(){
 checkBowelAnchor=false
 if(!anchor||!inBody||focus!=='colon'||selection!=='inside'||demo?.active)return
 const target=article.querySelector('.bowel-opacity input').valueAsNumber===0?'small':'colon'
 const area=space.getBoundingClientRect()
 const controls=['#bar','#home','.tools'].map(selector=>{
   const box=$(selector).getBoundingClientRect()
   return {left:box.left-area.left,right:box.right-area.left,
           top:box.top-area.top,bottom:box.bottom-area.top}
 })
 anchor=bowelLandmark(items,view,scale,cx,W,H,anchor,target,controls)
}
function updateBowel(panel){
 panel.hidden=selection!=='inside'||!!demo?.active
 const slider=panel.querySelector('input')
 const value=slider.valueAsNumber
 const lead=article.querySelector('.lead')
 // Follow food replaces the comparison. Hide its instructions along
 // with the slider until the reader returns to the saved view.
 const note=article.querySelector('.detail-note')
 const compare=selection==='together'&&!demo?.active
 note.hidden=panel.hidden&&!compare
 const summary=!panel.hidden&&value===0?ui.intestineQuestion:
   compare||!panel.hidden?ui.intestineComparison:A[focus].summary
 if(lead.textContent!==summary)lead.textContent=summary
 if(panel.hidden)return
 slider.setAttribute('aria-valuetext',value===0?'0%, hidden':value===100?'100%, opaque':value+'%')
 panel.querySelector('span').textContent=value+'%'
 const visibilityChanged=bowelOpacity(items,value)
 bowelCaption(note,value===0?ui.intestineHidden:value===100?ui.intestineNote:ui.intestineInside)
 // At zero the only highlighted loops belong to the small intestine.
 // Find a new surface point only when the colon disappears or returns.
 if(inBody&&focus==='colon'&&visibilityChanged){
   const target=value===0?'small':focus
   anchor=surfacePoint(items,target,locatorHints[target]||spots[target])
   checkBowelAnchor=true
   locator.select(A[target].name,bowelColor(target))
 }
 const copy=article.querySelector('.copyLink')
 const base=studySuffix(focus,selection,inBody&&sex)
 if(copy)copy.dataset.study=base+(value===Math.round(digestivePairs.get(focus).opacity*100)?'':'-'+value)
 lastDraw=''
}
// Keep a comparison local to this history entry. A fresh organ link
// should still open independently of the route used to explore it.
function openPelvicOrgan(key,keyboard=false){
 const pelvicView={sex,inBody,cam:{...cam},returnOrgan:keyboard?key:null}
 history.replaceState({...history.state,pelvicView},'','#pelvis')
 openPart(key,true,{fromPelvis:true})
}
function restoreComparison(){
 const state=history.state
 if(focus==='pelvis'&&state?.pelvicView){
   const {pelvicView}=state
   sex=selection=pelvicView.sex
   inBody=!!pelvicView.inBody
   cam={...pelvicView.cam}
 }else if(state?.fromPelvis&&state.key===focus){
   const back=document.createElement('button')
   back.className='pelvic-return'
   back.innerHTML=icon('ChevronLeft')+'Pelvis'
   back.ariaLabel='Back to pelvic comparison'
   back.onclick=()=>history.back()
   article.querySelector('.cat').before(back)
 }
}
// A tap on the column follows the same path as a region button.
function tapSpine([x,y],touch){
 if(!engine||!view||!loadingReference.hidden||(!inBody&&selection))return
 const region=spineAt(items,view,x-cx,H/2-y,scale,touch)
 if(Object.hasOwn(spineRegions,region))article.querySelector('[data-detail="'+region+'"]')?.click()
}
function comparingPelvis(){
 return focus==='pelvis'&&!!selection&&!demo?.active
}
let skullSource
function updateSkull(panel){
 panel.hidden=focus!=='brain'||selection!=='skull'
 if(panel.hidden)return
 const slider=panel.querySelector('input')
 const value=Number(slider.dataset.opacity??(inBody?36:24))
 slider.value=value
 const description=value===100?', brain hidden':value===0?', skull hidden':', brain inside skull'
 slider.setAttribute('aria-valuetext',value+'%'+description)
 panel.querySelector('span').textContent=value+'%'
 // The range already announces the visible layers on every step.
 const lead=article.querySelector('.lead')
 const text=value===0?ui.skullHiddenSummary:value===100?ui.skullSolidSummary:ui.skullOverlaySummary
 if(lead.textContent!==text){
   lead.setAttribute('aria-live','off')
   lead.textContent=text
 }
 const previousTarget=skullTarget(items)
 const initial=items===skullSource
 items=skullLayer(skullSource,value)
 const target=skullTarget(items)
 // Recompute the landmark only when crossing the solid endpoint.
 if(inBody&&target!==previousTarget){
   // At full opacity mark the bone closest to the brain landmark.
   // The standalone skull's forehead can be off screen at 6× zoom.
   anchor=target==='skull'?surfacePoint(items,target,brainAnchor):brainAnchor
 }
 // The ring marks the brain beneath a translucent shell. Keep its
 // position fixed and only relabel it when the visible layers change.
 const label=value>0&&value<100?'Brain inside':A[target].name
 if(inBody&&(initial||panel.dataset.landmark!==label)){
   panel.dataset.landmark=label
   locator.select(label)
 }
 const copy=article.querySelector('.copyLink')
 const prefix=(inBody?'@body-':'@')+sex+'-skull'
 if(copy)copy.dataset.study=prefix+(inBody||slider.dataset.opacity!==undefined?'-'+value:'')
 lastDraw=''
}
function sync(){
 if(lobes[hov])highlight('')
 if(focus==='pelvis'){
   highlight('')
   // Swing leg teaches hip mechanics in the Bones view.
   const hipControls=article.querySelector('.anatomy-motion')
   if(hipControls)hipControls.hidden=comparingPelvis()
 }
 for(const button of picker.children)setPressed(button,button.dataset.reference===sex)
 placePicker()
 const compareHead=headArticles.has(focus)&&(!demo?.active||demo.motion.name==='jaw')
 picker.hidden=!!focus&&!compareHead
 compare.hidden=!!focus
 split.hidden=!!focus||(layer!=='muscles'&&layer!=='skeleton')
 setPressed(split,comparingLayers)
 seam.hidden=!!focus||!comparingLayers
 loadingReference.hidden=sex!=='female'||femaleReady
 if(loadingReference.hidden&&referenceLoad.failed)referenceLoad.setFailed(false)
 if(!loadingReference.hidden&&!referenceLoad.failed)ensureFemale()
 heart?.setContext(!showsHeartbeat())
 stage.classList.toggle('reading',!!focus)
 stage.classList.toggle('fitted',full)
 // Hiding the SVG guides must not move the zoom buttons over the jaw.
 stage.classList.toggle('jaw-lesson',!!demo?.active&&demo.motion.name==='jaw')
 stage.classList.toggle('head-study',!inBody&&headArticles.has(focus))
 $('#home').hidden=!focus
 $('#tags').hidden=!!focus
 $('#context').hidden=!focus||!!breath?.active
 setPressed($('#context'),inBody)
 setPressed($('#fit'),full)
 $('#fit').title=$('#fit').ariaLabel=full?ui.torso:ui.full
 for(const b of $$('.mode'))setPressed(b,b.dataset.mode===layer)
 article.hidden=!focus
 const side=inBody&&pairedArticles.has(focus)&&['l','r'].includes(selection)?selection:''
 const sideLabel=side==='l'?ui.leftSide:ui.rightSide
 const locate=inBody&&!comparingPelvis()
 locator.select(locate?A[focus].name+(side?' · '+sideLabel:''):'')
 airways.hidden=!breath?.active
 setPressed(airways,!!breath?.branches)
 // Standalone shared lessons retain their authored coordinates.
 const headStudy=headArticles.has(focus)&&!demo?.active
 const body=(!focus||inBody||headStudy||focus==='pelvis'&&!demo?.active||referenceFor(focus))?sex:'male'
 const displayLayer=!seam.hidden?'muscles':layer
 items=breath?.active?breathingScene(sceneParts,breath.branches):sceneParts(displayLayer,focus,inBody,focus==='spine'?sex:body)
 const pair=side?pairedContext(items,focus,side):null
 const hint=body==='female'&&focus==='bladder'?femaleBladder:locatorHints[focus]||spots[focus]
 const preferred=side&&hint?[Math.abs(hint[0])*(side==='l'?1:-1),hint[1],hint[2]]:hint
 anchor=locate&&surfacePoint(pair?.selected??items,focus,preferred)
 makeTags()
 const details=article.querySelector('.anatomy-detail')
 // Keep the breathing buttons above the view selector that disappears
 // on the first step. With heart has its own controls and keyboard step.
 if(breath&&details){
   const panel=article.querySelector('.breathing')
   if(selection==='withHeart'){
     const note=article.querySelector('.detail-note')
     if(panel.previousElementSibling!==note)note.after(panel)
   }else if(panel.nextElementSibling!==details)details.before(panel)
 }
 if(details)details.hidden=!!(breath?.active||demo?.active)
 // The spine palette only restyles the active reference's own vertebrae.
 const visible=pair??(breath?.active||inBody&&body==='female'&&focus!=='spine'
   ?{parts:items,selection:''}:detailView(items,focus,selection,inBody))
 if(comparingPelvis()){
   visible.selection=selection
   visible.parts=pelvicOrgans(sex,inBody)
 }
 items=visible.parts
 if(visible.selection==='urinary'){
   flow??=urinaryFlow(article.querySelector('.anatomy-detail'),$('#viewer'),ui,icon,request,
     ()=>({w:W,h:H,scale,rot:view.rot,mobile:mobile.matches,zoom:cam.zoom,barTop:urinaryBarTop,topTools:compactLandscape.matches&&innerWidth>=460}),
     (dx,dy)=>{
       cam.dx+=dx
       cam.dy+=dy
       limit()
       camera()
       if(!engine.gpu)previewMotion()
     },
     ()=>{
       Object.assign(cam,{zoom:1,dx:0,dy:0})
       camera()
     },syncLessonKeys)
   if(flowBookmark)flow.restore(flowBookmark)
   flowBookmark=null
 }else{
   // In body temporarily replaces the trace. Leave it paused on return.
   if(inBody&&selection==='urinary'){
     if(flow)flowBookmark=flow.bookmark
   }else flowBookmark=null
   flow?.remove()
   flow=null
 }
 const panel=article.querySelector('.lung-lobes')
 const lobe=panel&&lungStudy(panel,inBody?'':visible.selection)
 if(panel){
   // The highlighted surface is the answer, including on a shared link.
   // Restore the breathing introduction outside the single-lung view.
   const lead=article.querySelector('.lead')
   const position=lobe?lobes[lobe][2]:'intro'
   const text=panel.hidden?A.lungs.summary:ui.lobeClues[panel.dataset.side][position]
   lead.setAttribute('aria-live',panel.hidden?'off':'polite')
   if(lead.textContent!==text)lead.textContent=text
 }
 const copy=article.querySelector('.copyLink')
 // The body overlay is added after the isolated article selection.
 const overlay=inBody&&(digestivePairs.has(focus)||focus==='trachea'||focus==='bronchi')
 if(copy)copy.dataset.study=demo?.active?'':studySuffix(focus,overlay?selection:(lobe??visible.selection),inBody&&sex)
 const eggContext=article.querySelector('.egg-context')
 if(eggContext)eggContext.hidden=visible.selection!=='together'||!!demo?.active
 const note=article.querySelector('.detail-note')
 if(note&&focus==='pelvis'&&note.dataset.reference!==sex){
   note.dataset.reference=sex
   const female=sex==='female'
   note.classList.add('pelvic-key')
   note.replaceChildren()
   for(const key of female?['uterus','ovaries','tubes','vagina','bladder']:['prostate','bladder']){
     const button=document.createElement('button')
     button.textContent=A[key].name
     button.style.setProperty('--organ','#'+(key==='bladder'?'62bcfa':sceneParts('organs',key)[0].color))
     button.dataset.organ=key
     button.onmouseenter=button.onfocus=()=>highlight(key)
     button.onmouseleave=button.onblur=()=>highlight('')
     // Touch has no hover. Preview while pressed, keeping quick taps
     // and keyboard activation as direct links to the organ.
     let pressedAt,previewed=false
     button.onpointerdown=event=>{
       previewed=false
       if(event.pointerType!=='touch'||!event.isPrimary)return
       pressedAt=event.timeStamp
       highlight(key)
     }
     button.onpointerup=button.onpointercancel=event=>{
       if(event.pointerType!=='touch'||!event.isPrimary)return
       previewed=event.type==='pointerup'&&event.timeStamp-pressedAt>=400
       highlight('')
     }
     button.onclick=event=>{
       if(previewed&&event.detail){
         previewed=false
         highlight('')
         return
       }
       openPelvicOrgan(key,event.detail===0)
     }
     note.append(button)
   }
   const text=document.createElement('span')
   text.textContent=female?'Find an ovary on each side of the uterus.':'Rotate the model to see the prostate below the bladder.'
   text.textContent+=navigator.maxTouchPoints
     ?' Hold a name to highlight it. Tap to open.'
     :' Select an organ on the model or by name.'
   note.append(text)
 }
 if(note)note.hidden=focus==='lungs'?visible.selection!=='withHeart':!visible.selection
 if(note&&digestivePairs.get(focus)?.surface==='biliary'){
   const caption=selection==='together'?ui.biliaryQuestion:ui.biliaryNote
   if(note.textContent!==caption)note.textContent=caption
 }
 if(note&&selection==='together'&&digestivePairs.get(focus)?.surface==='intestines'){
   bowelCaption(note,ui.intestineNote)
 }
 if(note&&focus==='veins')note.textContent=ui.venaCava[visible.selection]??ui.vesselNote
 const speed=article.querySelector('.lung-speed')
 if(speed)speed.hidden=!showsHeartbeat()
 frame=breath?.active?bounds(breathingParts):focus?bounds(focus,!inBody&&visible.selection&&focus!=='heart'?items:undefined):null
 if(lobe){
   items=highlightLobe(items,lobe)
   const selected=items.find(d=>d.name===lobe)
   if(selected)frame.lobe=bounds(focus,[selected]).mid
 }
 if(comparingPelvis()){
   // Keep the small organs at the same scale on both sides of the comparison.
   frame={mid:bounds('bladder',items.filter(d=>d.key==='bladder')).mid,size:[.16,.15,.16]}
 }else if(focus==='pelvis'||inBody&&sex==='female'){
   frame=bounds(focus,items.filter(d=>d.key===focus))
 }else if(headStudy&&!inBody){
   if(sex==='female')frame=bounds(focus,items)
   // Plain article links inherit the viewer's reference. A copied
   // close-up must restore the sender's choice in an existing tab.
   if(copy)copy.dataset.study='@'+sex+(selection?'-'+selection:'')
 }
 for(const b of $$('.anatomy-detail button'))setPressed(b,b.dataset.detail===visible.selection)
 if(focus==='heart'){
   const lead=article.querySelector('.lead')
   const summary=ui.coronarySummary[selection]??A.heart.summary
   lead.setAttribute('aria-live','polite')
   if(lead.textContent!==summary)lead.textContent=summary
 }
 motionScene?.guide?.remove()
 motionScene?.marker?.remove()
 motionScene=null
 guides.hidden=true
 muscles.hidden=true
 if(focus==='spine'){
   article.querySelector('#spineReference').value=sex
   if(inBody&&!selection)locator.selectRegion(A.spine.name,A.spine.name)
   const lead=article.querySelector('.lead')
   const summary=ui.spineSummary[selection]??A.spine.summary
   lead.setAttribute('aria-live','polite')
   if(lead.textContent!==summary)lead.textContent=summary
 }
 if(focus==='spine'&&!inBody){
   // Fit the same vertebrae that were visible in the body.
   frame=bounds(focus,items)
   if(copy)copy.dataset.study='@'+sex+(selection?'-'+selection:'')
 }
 const region=inBody&&structureContext(items,focus,selection)
 if(region){
   if(digestivePairs.get(focus)?.surface==='intestines')locator.select(A[focus].name,bowelColor(focus))
   // Preserve the full article framing while marking the selected region.
   for(const button of details.querySelectorAll('[data-detail]'))setPressed(button,button.dataset.detail===selection)
   items=region.parts
   if(copy&&focus==='spine')copy.dataset.study=studySuffix(focus,selection,sex)
   if(region.frameParts)frame=bounds(focus,region.frameParts)
   if(copy&&selection==='urinary')copy.dataset.study=urinaryBodySuffix(sex,flowBookmark)
   if(note&&(digestivePairs.has(focus)||focus==='heart'||selection==='withHeart'))note.hidden=false
 }
 skullSource=focus==='brain'&&selection==='skull'?items:null
 brainAnchor=skullSource&&inBody?anchor:null
 const opacity=article.querySelector('.skull-opacity')
 if(opacity)updateSkull(opacity)
 if(opacity?.hidden||focus==='skull'){
   // Keep the introduction in sync with the selected structure, including
   // shared links. Changing the reference alone should not repeat it.
   const lead=article.querySelector('.lead')
   const part=demo?.active?'':selection
   const text=part==='brainstem'?ui.brainstemSummary:
     part==='cerebellum'?A.cerebellum.summary:
     part==='jaws'?ui.jawQuestion:
     part==='teeth'?ui.teethSummary:A[focus].summary
   lead.setAttribute('aria-live',demo?.active?'off':'polite')
   if(lead.textContent!==text)lead.textContent=text
 }
 if(region?.selected){
   // The in-body highlight is applied after the isolated article view.
   if(copy&&(focus==='brain'||focus==='skull'))copy.dataset.study=studySuffix(focus,selection,sex)
   const target=region.cava?[region.cava]:region.selected
   if(region.cava){
     note.textContent=ui.venaCava[selection]
     note.hidden=false
   }
   const {mid,size}=bounds(focus,target)
   const vessels=Object.hasOwn(vesselRegions,focus)
   if(copy&&(vessels||focus==='heart'))copy.dataset.study=studySuffix(focus,selection,sex)
   // Keep the head marker clear of the caption on short screens.
   if(vessels&&selection==='head')frame.mid[1]+=.25
   // Point to the lower jaw itself or the front row of teeth.
   if(selection==='jaws'){
     mid[0]+=size[0]/2
     mid[1]-=size[1]/3
     anchor=surfacePoint(region.selected,'mandible',mid)
   }else{
     if(selection==='teeth'||focus==='heart')mid[2]+=size[2]/2
     anchor=surfacePoint(target,target[0].key,mid)
   }
   const label=region.cava?ui.cavaLabel[selection]:vessels?ui.vesselParts[selection]+' · '+A[focus].name:
     focus==='heart'?ui.coronaryArteries:focus==='spine'?ui.spineParts[selection][1]+' spine':
     selection==='cerebellum'?A.cerebellum.name:ui[selection]
   if(focus==='spine')locator.selectRegion(label,ui.spineParts[selection][0],'#'+spineRegions[selection])
   else locator.select(label)
 }
 if(demo?.active){
   $('#context').hidden=true
   if(engine&&loadingReference.hidden){
     motionScene=demo.motion.scene()
     guides.hidden=!demo.motion.guide
     setPressed(guides,demo.guided)
     if(demo.guided)motionScene.guide=demo.motion.guide?.($('#viewer'))
     muscles.hidden=!motionScene.bones
     setPressed(muscles,demo.muscles)
     items=demo.muscles?motionScene.items:motionScene.bones
   }
 }
 const bowelPanel=article.querySelector('.bowel-opacity')
 if(bowelPanel)updateBowel(bowelPanel)
 syncLessonKeys()
 size()
 if(spinePin){
   if(focus!=='spine'||!inBody||selection!==spinePin.selection||cam.zoom<=1)spinePin=null
   else if(anchor&&loadingReference.hidden){
     camera()
     const [x,y]=project(anchor,view,scale,cx,H/2)
     pan(spinePin.point[0]-x,spinePin.point[1]-y)
     spinePin=null
   }
 }
}
function syncLessonKeys(){
 // The heart between the lungs has its own step control. Prefer it
 // over starting a new breathing lesson while this view is visible.
 const candidates=[...article.querySelectorAll('[data-lesson-step]')]
 lessonStep=candidates.find(button=>!button.closest('[hidden]'))
 const back=lessonStep?.parentElement.querySelector('[data-lesson-back]')
 lessonBack=back&&!back.hidden?back:null
 model.setAttribute('aria-keyshortcuts',cameraKeys+(lessonStep?' Shift+Space .':'')+(lessonBack?' ,':''))
 if(lessonStep)model.setAttribute('aria-description',ui.lessonPlayKey+' '+ui.stepKey+(lessonBack?' '+ui.backKey:''))
 else model.removeAttribute('aria-description')
}
let articleSize,controlTop,toolEdge
function size(){
 clearTimeout(settleTimer)
 settleTimer=0
 lastDraw=''
 checkBowelAnchor=inBody&&focus==='colon'&&selection==='inside'
 W=space.clientWidth;H=space.clientHeight
 if(breath?.active||focus==='heart'||demo?.active){
   const bounds=space.getBoundingClientRect()
   controlTop=$('#bar').getBoundingClientRect().top-bounds.top
   toolEdge=mobile.matches?0:$('.tools').getBoundingClientRect().right-bounds.left
 }
 cx=focus?W/2:$('#bar').offsetLeft-space.offsetLeft
 if(mobile.matches)cx=W/2
 if(breath?.active)drawAirflow.resize()
 // In landscape the zoom rail can cover the outer fissures. Shift the
 // fitted view just enough to clear it, keeping both lungs at one scale.
 const lungStudyOpen=focus==='lungs'&&!inBody&&!breath?.active
 const fitLungs=lungStudyOpen&&compactLandscape.matches
 let lungWidth
 if(fitLungs||breath?.active&&compactLandscape.matches){
   const edge=$('.tools').getBoundingClientRect().right-space.getBoundingClientRect().left
   // Keep the same centre at full inhale. The longer breathing scene
   // already fits vertically and needs its scale for the airway arrows.
   const fit=lungViewport(W,edge)
   cx=fit.cx
   lungWidth=fit.width
 }
 cy=H/2
 if(focus){
   const {size}=frame
   const [sx,sy,sz]=size
   articleSize=size
   const span=Math.max(sx,sz)
   const height=focus==='feet'&&!inBody?sz:sy
   cy=H*(mobile.matches?.437:.46)
   if(mobile.matches&&demo?.active&&demo.motion.fitChin){
     const top=space.getBoundingClientRect().top
     const barTop=$('#bar').getBoundingClientRect().top-top
     const tools=compactLandscape.matches&&$('.tools').getBoundingClientRect()
     const toolsBottom=tools?Math.max($('#home').getBoundingClientRect().bottom,tools.width>tools.height?tools.bottom:0)-top:0
     cy=demo.motion.fitChin(cy,W,H,barTop,toolsBottom)
   }
   let room=H*(mobile.matches?.59:.655)
   // Fit the profile between the horizontal zoom tools and Rotate.
   if(compactLandscape.matches&&!demo?.active&&stage.classList.contains('head-study')){
     const top=space.getBoundingClientRect().top
     const start=$('.tools').getBoundingClientRect().bottom-top+5
     const end=$('#bar').getBoundingClientRect().top-top-5
     if(end>start){
       room=Math.min(room,end-start)
       cy=clamp(cy,start+room/2,end-room/2)
     }
   }else if(mobile.matches&&!demo?.active&&stage.classList.contains('head-study')){
     const box=space.getBoundingClientRect()
     const bar=$('#bar').getBoundingClientRect()
     if(bar.right<box.left+cx){
       const right=$('.tools').getBoundingClientRect().left
       const jaw=focus==='mandible'||focus==='skull'&&selection
       const left=jaw?Math.max(bar.right,$('#home').getBoundingClientRect().right):bar.right
       cx=(left+right)/2-box.left
       cy=H/2
       // Use the same scale through a full turn, including rear views.
       if(jaw)frame.turnWidth??=jawTurnWidth(items,frame.mid)
       const width=right-left-(jaw?10:16)
       const extent=jaw?Math.max(span+.008,frame.turnWidth):span+.008
       room=Math.min(H*(jaw?.80:.86),width*(height+.008)/extent)
     }else{
       cy=Math.min(cy,bar.top-box.top-room/2-6)
       // On short phones, clear Rotate below the brainstem and leave
       // space for Overview beside the forehead without shrinking the brain.
       if(focus==='brain'&&(!selection||selection==='skull')&&cy-room/2<$('#home').getBoundingClientRect().bottom-box.top){
         const right=$('.tools').getBoundingClientRect().left-box.left
         cx+=clamp(right-cx-room/2-8,0,20)
       }
     }
   }
   const urinary=selection==='urinary'&&!inBody
   if(selection==='urinary')urinaryBarTop=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top
   if(urinary)room=H*(mobile.matches?.67:.76)
   if(fitLungs)room=Math.min(room,lungWidth*(height+.008)/(span+.008))
   // On short portrait screens the lower lobes can slip behind Rotate.
   // Keep the apices beside Overview and leave room for the rounded bases.
   if(lungStudyOpen&&mobile.matches&&!compactLandscape.matches&&H<280){
     const bottom=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top-6
     room=Math.min(room,Math.max(1,bottom-12))
     cy=Math.min(cy,bottom-room/2)
   }
   // On short phones, lift the breathing scene without shrinking
   // the bronchi below the minimum length for their flow arrows.
   if(breath?.active&&mobile.matches&&!compactLandscape.matches){
     const bottom=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top
     cy=Math.min(cy,bottom-room/2-5)
   }
   // Keep the full windpipe below Overview and leave room for the
   // diaphragm to descend without changing scale during inhalation.
   if(breath?.active&&compactLandscape.matches){
     const bottom=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top
     room=Math.min(room,Math.max(1,bottom-66))
     cy=clamp(cy,48+room/2,bottom-18-room/2)
   }
   if(mobile.matches&&!inBody&&(urinary||focus==='kidneys'||fitLungs)){
     const top=space.getBoundingClientRect().top
     const bottom=$('#bar').getBoundingClientRect().top-top-6
     // In landscape the trace must clear the top row of camera controls.
     const start=urinary&&!compactLandscape.matches?6:$('#home').getBoundingClientRect().bottom-top+6
     if(bottom>start){
       room=Math.min(room,bottom-start)
       cy=clamp(cy,start+room/2,bottom-room/2)
     }
   }
   // Keep the stomach outlet and paired organs clear of the zoom rail.
   const fitDigestive=!inBody&&!demo?.active&&(focus==='stomach'||digestivePairs.has(focus))
   // Shift only as far as necessary, keeping wider layouts centred.
   if(compactLandscape.matches&&fitDigestive){
     const area=space.getBoundingClientRect()
     const left=$('.tools').getBoundingClientRect().right-area.left+6
     const top=$('#home').getBoundingClientRect().bottom-area.top+6
     const bottom=$('#bar').getBoundingClientRect().top-area.top-6
     const width=Math.min(W*.68,W-left-6)
     if(width>0&&bottom>top){
       const fit=Math.min(width/(span+.008),Math.min(room,bottom-top)/(height+.008))
       room=fit*(height+.008)
       cx=Math.max(cx,left+fit*(span+.008)/2)
       cy=clamp(cy,top+room/2,bottom-room/2)
       plotWidth=Math.ceil(2*cx)
     }
   }
   // Leave space for the duct and the lowest loops above Rotate.
   if(fitDigestive&&mobile.matches&&!compactLandscape.matches&&H<280){
     const bottom=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top-9
     room=Math.min(room,Math.max(1,bottom-16))
     cy=Math.min(cy,bottom-room/2)
   }
   baseScale=Math.min((W*(mobile.matches?.68:.71))/(span+.008),room/(height+.008))
   if(inBody&&selection==='urinary'&&mobile.matches){
     const top=space.getBoundingClientRect().top
     const start=$('#home').getBoundingClientRect().bottom-top+6
     const end=$('#bar').getBoundingClientRect().top-top-6
     const half=height*baseScale*.86/2
     if(end-start>=2*half)cy=clamp(cy,start+half,end-half)
   }
   if(inBody)baseScale=Math.min(baseScale*.86,H/Math.max(.46,sy*1.45),W/.42)
   if(focus==='spine'&&mobile.matches){
     // Fit all three regions together. Leave the cervical marker below
     // its label and the lumbar vertebrae above the rotation controls.
     const top=space.getBoundingClientRect().top
     // In portrait the isolated spine fits beside Overview. Use the
     // extra height there, especially for individual vertebrae.
     const side=inBody&&spineSideCaption(W,H)
     const start=side?10:inBody||W<300?$('#home').getBoundingClientRect().bottom-top+5:6
     // Chrome can redirect taps just above the bar to the In body switch.
     // Leave room for a fingertip beyond the lowest lumbar vertebra.
     const end=$('#bar').getBoundingClientRect().top-top-(inBody?12:7)
     if(end>start){
       baseScale=Math.min(baseScale,(end-start)/sy)
       if(!inBody&&selection&&compactLandscape.matches){
         frame.turnRadius??=spineTurnRadius(items,frame.mid)
         const rail=$('.tools').getBoundingClientRect().right-space.getBoundingClientRect().left
         const fit=fitSpineTurn(W,rail,frame.turnRadius,baseScale)
         baseScale=fit.scale
         cx=fit.cx
         plotWidth=Math.ceil(2*cx)
       }
       const half=baseScale*sy/2
       cy=clamp(cy,start+half,end-half)
     }
   }
 }else if(full){
   baseScale=Math.min(H*.803/1.72,W*.75/.665)
   cy=H*.449
 }else {
   baseScale=mobile.matches?Math.min(H*1.025,W*1.60):Math.min(H*1.015,W*.91)
   cy=H*.493
 }
 // Use one frame for the heart wall and both coronary views.
 if(focus==='heart'&&!inBody&&mobile.matches&&controlTop>20){
   const area=space.getBoundingClientRect(),home=$('#home').getBoundingClientRect()
   const rail=splitHeart.matches?$('.tools').getBoundingClientRect().right-area.left:0
   const fit=heartPhoneFrame(W,cy,baseScale,frame.size,controlTop,
     home.right-area.left,home.bottom-area.top,rail)
   cx=fit.cx
   cy=fit.cy
   baseScale=fit.scale
   plotWidth=Math.ceil(2*cx)
 }
 // On narrow split screens Overview covers the arch. In portrait
 // the arch fits beside Overview but the lower end can slip behind Rotate.
 if(focus==='aorta'&&!inBody&&!demo?.active&&mobile.matches){
   const area=space.getBoundingClientRect(),home=$('#home').getBoundingClientRect()
   const top=home.right-area.left+baseScale*frame.size[0]/2>cx?home.bottom-area.top+6:6
   const bottom=$('#bar').getBoundingClientRect().top-area.top-6
   if(bottom>top){
     const height=frame.size[1]+.008
     baseScale=Math.min(baseScale,(bottom-top)/height)
     cy=clamp(cy,top+height*baseScale/2,bottom-height*baseScale/2)
   }
 }
 // Keep a 27 cm window between the toolbars at 1× on short phones.
 // Use the same framing for the heart wall and coronary branches.
 if(inBody&&focus==='heart'&&mobile.matches){
   const clear=$('#bar').getBoundingClientRect().top-$('#home').getBoundingClientRect().bottom
   if(clear>0)baseScale=Math.min(baseScale,clear/.27)
 }
 if(demo?.active){
   const leftTools=compactLandscape.matches
     ?$('.tools').getBoundingClientRect().right-space.getBoundingClientRect().left:0
   sizeGuide()
   baseScale=demo.motion.scale(W,H,mobile.matches,controlTop,leftTools)
 }
 if(!seam.hidden){
   const origin=space.getBoundingClientRect().left
   const left=mobile.matches?0:$('#modes').getBoundingClientRect().right-origin
   const right=$('.tools').getBoundingClientRect().left-origin
   gripY=H*.56
   grip.style.top=gripY+'px'
   travel=Math.max(1,Math.min(cx-left,right-cx)-24)
   moveDivider(position)
 }
 if(demo?.active){
   const area=space.getBoundingClientRect(),home=$('#home').getBoundingClientRect()
   overview={right:home.right-area.left,bottom:home.bottom-area.top}
   if(mobile.matches&&demo.motion.centerY){
     const barTop=$('#bar').getBoundingClientRect().top-area.top
     cy=demo.motion.centerY(cy,baseScale,barTop)
   }
 }
 const post=$('#poster')
 post.hidden=!!engine||!!focus||layer!=='all'||full
 anatomyStatus.hidden=!!engine||!loadingReference.hidden||(!post.hidden&&!mainLoad.failed)
 if(demo?.active&&compactLandscape.matches&&demo.motion.fitLandscape){
   const barTop=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top
   const fit=demo.motion.fitLandscape(cy,baseScale,barTop,overview.bottom)
   baseScale=fit.scale
   cy=fit.y
 }
 Object.assign(post.style,{height:baseScale+'px',left:cx+'px',top:cy+'px'})
 if(demo?.active&&demo.motion.portraitFrame&&mobile.matches&&!compactLandscape.matches){
   const barTop=$('#bar').getBoundingClientRect().top-space.getBoundingClientRect().top
   const fit=demo.motion.portraitFrame(cy,baseScale,barTop)
   cy=fit.cy
   baseScale=fit.scale
 }
 if(demo?.active&&demo.motion.landscapeFrame&&compactLandscape.matches){
   const edge=$('.tools').getBoundingClientRect().right-space.getBoundingClientRect().left
   const layout=demo.motion.landscapeFrame(W,H,edge)
   baseScale=layout.scale
   cx+=layout.shift
 }
 // Keep static limb studies clear of Rotate. Widely spaced pairs
 // need the whole strip below Overview. A single limb can sit beside it.
 if(demo?.motion.measure&&!demo.active&&!inBody&&pairedArticles.has(focus)&&mobile.matches&&!compactLandscape.matches){
   const bounds=space.getBoundingClientRect(),home=$('#home').getBoundingClientRect()
   const bottom=$('#bar').getBoundingClientRect().top-bounds.top-6
   const feet=focus==='feet'
   const wide=!selection&&['hands','forearm','upperarm','humerus','patella'].includes(focus)
   const top=wide?home.bottom-bounds.top+4:6
   if(bottom>top){
     // Feet are viewed from above, so depth sets their vertical span.
     const span=articleSize[feet?2:1]+.008
     const room=Math.min(baseScale*span,wide?bottom-top:bottom*(feet?.75:.83))
     baseScale=room/span
     cy=clamp(cy,top+room/2,bottom-room*(feet?.60:.5))
     if(!wide&&cy-room/2<home.bottom-bounds.top){
       const half=feet?room*.5:articleSize[0]*baseScale/2
       cx+=clamp(home.right-bounds.left+half+4-cx,0,20)
     }
   }
 }
 plotWidth=Math.ceil(2*Math.max(W-cx,cx))
 const dpr=engine?.gpu?clamp(devicePixelRatio,1.35,2.5):clamp(devicePixelRatio,1.2,1.75)
 plotWidth=Math.ceil(2*Math.max(W-cx,cx))
 const ratio=Math.min(dpr,Math.sqrt((engine?.gpu?4000000:1600000)/(plotWidth*H)))
 const cw=Math.round(plotWidth*ratio),ch=Math.round(H*ratio)
 if(model.width!==cw)model.width=cw
 if(model.height!==ch)model.height=ch
 Object.assign(model.style,{left:(cx-plotWidth/2)+'px',width:plotWidth+'px',height:H+'px'})
 if(mobile.matches&&demo?.active&&demo.motion.fitSwallow){
   const box=space.getBoundingClientRect(),home=$('#home').getBoundingClientRect()
   const top=home.right-box.left+baseScale*.04>=cx?home.bottom-box.top+5:5
   const bottom=$('#bar').getBoundingClientRect().top-box.top-5
   const fitted=demo.motion.fitSwallow(cy,baseScale,top,bottom)
   cy=fitted.cy
   baseScale=fitted.scale
 }
 tagCache.clear()
 if(headPin&&loadingReference.hidden){
   if(headPin.cam===cam&&inBody&&selection===headPin.selection&&anchor&&cam.zoom>1){
     camera()
     const [x,y]=project(brainAnchor??anchor,view,scale,cx,H/2)
     cam.dx+=headPin.point[0]-x
     cam.dy+=headPin.point[1]-y
   }
   headPin=null
 }
 limit();request()
}
function motionTarget(zoom,rot){
 // Reserve the marker radius and a small gap above the control bar.
 return demo.motion.target?.(motionScene.point,zoom,rot,(controlTop-cy-18)/baseScale)??demo.motion.mid
}
function camera(){
 const rot=transform(cam.yaw,cam.pitch)
 scale=baseScale*cam.zoom
 const mid=focus?lobeCenter(frame,cam.zoom):[0,full?.86:1.28,0]
 const center=mid.map((v,i)=>v-rot[i]*cam.dx/scale+rot[i+3]*(cam.dy+cy-H/2)/scale)
 if(motionScene){
   const target=motionTarget(cam.zoom,rot)
   for(let i=0;i<3;i++)center[i]+=target[i]-mid[i]
 }
 // The canvas extends beyond the viewport when the model is off center.
 const splitAt=seam.hidden ? .5 : .5+(seamX-cx)/plotWidth
 view={rot,center,split:!seam.hidden,splitAt,extent:[2*scale/plotWidth,2*scale/H]}
 if(checkBowelAnchor)placeBowelAnchor()
 if(motionScene?.marker&&motionScene.point){
   const [x,y]=project(motionScene.point,view,scale,cx,H/2)
   motionScene.marker.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
 }
 motionScene?.guide?.draw(p=>project(p,view,scale,cx,H/2),scale,{overview,progress:motionScene.progress,muscles:items!==motionScene.bones,w:W,h:H,mobile:mobile.matches,compactLandscape:compactLandscape.matches,rot})
}
function request(){if(!raf)raf=requestAnimationFrame(draw)}
// Wheel and key repeats have no pointerup event. Use the same preview as
// dragging, then request a final frame at the exact settled camera pose.
const settleDelay=135
let settleTimer=0
function previewMotion(){
 clearTimeout(settleTimer)
 settleTimer=setTimeout(()=>{
   settleTimer=0
   request()
 },settleDelay)
}
let slowFrames=0, pendingCPU=false
function replaceEngine(next){
  const focused=document.activeElement===model
  model.replaceWith(next.canvas)
  model=next.canvas;engine=next;slowFrames=0;size()
  if(focused)model.focus({preventScroll:true})
}
// Keep the original canvas alive until the browser can rebuild its GPU resources.
let lostEngine
model.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  if(!engine?.gpu||model!==event.target)return
  lostEngine=engine
  adaptRenderer()
})
model.addEventListener('webglcontextrestored',()=>{
  if(!lostEngine)return
  const restored=lostEngine
  lostEngine=null
  try{restored.restore()}catch(error){console.warn(error);return}
  pendingCPU=false // Ignore a late software import after a quick recovery.
  if(engine===restored)size()
  else replaceEngine(restored)
})
async function adaptRenderer(){
  if(pendingCPU||!engine?.gpu)return
  const task=renderer(model.cloneNode(),true)
  pendingCPU=task
  try{
    const fallback=await task
    if(pendingCPU===task)replaceEngine(fallback)
  }catch(error){console.warn(error)}
  finally{if(pendingCPU===task)pendingCPU=false}
}
// Rotation can move a focused label off screen. Resume after leaving the labels.
labels.addEventListener('focusout',()=>{previous=0;request()})
let breathTimer
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{
 if(!event.matches||!breath?.active)return
 breath.pause()
 if(autoplay)spin(false)
})
function draw(t){
 raf=null
 clearTimeout(demoTimer)
 if(motionScene){
   const running=!document.hidden&&!pop.open
   const progress=demo.tick(t,running)
   if(motionScene.updateFocus?.(progress,demo.guided,cam.zoom))lastDraw=''
   // Rotating a paused model changes the projection, not the vertices.
   if(progress!==motionScene.progress){
     const previousPoint=motionScene.point
     motionScene.point=motionScene.move(progress)
     // While tracking a moving marker, defer software supersampling until
     // the camera settles. The opening and closing holds stay sharp.
     if(!engine.gpu&&cam.zoom>1&&demo.motion.target&&
        previousPoint?.some((v,i)=>v!==motionScene.point[i]))previewMotion()
     motionScene.progress=progress
     for(const item of motionScene.items)if(item.dynamic)item.pose=progress
     if(!motionScene.marker)lastDraw=''
   }
   if(running&&demo.playing&&!autoplay)demoTimer=setTimeout(request,26)
 }
 const gap=t-(previous||t)
 const dt=Math.min(190,gap)
 // Keep small organs still while a name is held, hovered or focused.
 const inspecting=labels.contains(document.activeElement)||(hov&&comparingPelvis())
 const rotating=autoplay&&!pop.open&&!document.hidden&&!inspecting
 if(rotating&&engine?.gpu&&gap>275){
   if(++slowFrames>=2)adaptRenderer()
 }else slowFrames=0
 previous=rotating?t:0
 if(rotating)cam.yaw+=dt*.00042
 renderFrame(t,rotating)
 if(rotating)request()
}
// Render according to actual motion. The rotation button can remain
// pressed while a keyboard user examines a label or opens a dialog.
function renderFrame(t,autoplay){
 camera()
 // Route the bladder pointer between the two ureters.
 if(anchor)locator.pointAt(...project(anchor,view,scale,cx,H/2),W,H,focus==='bladder'&&selection==='urinary')
 const breathing=engine&&breath?.playing&&!document.hidden&&!pop.open
 const before=breath?.phase
 breath?.tick(t,breathing)
 if(before!==breath?.phase)lastDraw=''
 clearTimeout(breathTimer)
 if(breathing&&!autoplay)breathTimer=setTimeout(request,26)
 if(!engine&&heart&&showsHeartbeat())heart.preview()
 if(engine&&items.every(d=>d.vertices)){
   flow?.draw(t,!document.hidden&&!pop.open,p=>project(p,view,scale,cx,H/2),
     [scale,cx,H,...view.center,...view.rot].join(','))
   const wholeHeart=showsHeartbeat()
   let running=wholeHeart&&(heart?heart.playing:!!beatRate)&&!document.hidden&&!pop.open
   const phase=phaseAt(t,!heart&&running?beatRate:0)
   if(running&&!heart&&beatRate==='once'&&phase===1){
     running=false
     pausedByUser=true
     setRate(0)
   }
   if(wholeHeart&&!heart&&beatRate!==1)showBeatCaption(article.querySelector('.lung-speed'),phase)
   const beat=wholeHeart&&(heart?running:phase!==null)
   const pulse=heart&&wholeHeart?heart.tick(t,running,p=>project(p,view,scale,cx,H/2),view.rot,vesselViewport()):beat?beatFrame(phase%1).pulse:0
   const moving=autoplay||!!settleTimer||(dragged&&points.size>0)
   const next=[focus,layer,view.split,view.splitAt,inBody,full,moving,...view.center,cam.yaw,cam.pitch,cam.zoom,cam.dx,cam.dy].join(',')
   if(next===lastDraw&&!beat&&!autoplay){placeTags();return}
   lastDraw=next
   const amount=breath?.active?expansion(breath.phase):0
   // Overview labels use cyan. The pelvic key has a distinct hue per organ.
   const highlightMode=comparingPelvis()?2:1
   for(const d of items){
     if(breath?.active)d.stretch=breathTransform(d.key,amount)
     d.hover=hov&&(d.key===hov||lobes[hov]&&d.name===hov)?highlightMode:0
     d.pulse=(d.key==='heart'||d.name==='coronary_arteries'||d.name==='arch'||d.name==='vena_cava_superior')?pulse:0
   }
   view.beating=running
   // The two holds reuse the same frame until airflow changes direction.
   view.breathing=breathing&&breath.phase!==0&&breath.phase!==.5
   // Moving joints use native coverage. At a step, pause or loop hold,
   // draw the same pose once more with the full still-frame quality.
   view.articulating=demo?.playing&&motionScene?.progress<1&&
     !document.hidden&&!pop.open&&items.some(d=>d.dynamic)
   engine.draw(items,view,moving)
   drawAirflow(breath?.phase,breath?.branches,breath?.active&&breath.guided?p=>project(p,view,scale,cx,H/2):null,view.rot[8]>.9,W,H,controlTop,toolEdge)
   $('#poster').hidden=true
   // A playback frame cannot stand in for a still frame after motion stops.
   if(beat||view.articulating)lastDraw=''
   clearTimeout(beatTimer)
   if(running&&!autoplay)beatTimer=setTimeout(()=>{if(showsHeartbeat())request()},26)
 }
 placeTags()
 $('#zin').disabled=cam.zoom>=(flow?.zoomLimit()??6)-.001
 $('#zout').disabled=cam.zoom<=.501
}
let rear=false,rows
function makeTags(){
 labels.replaceChildren();tagCache.clear()
 // Unpositioned buttons would stack at the origin and remain focusable.
 if(focus||!loadingReference.hidden)return
 const list=rear?rearLabels:frontLabels
 rows=list[layer]
 if(comparingLayers){
   // Mirror the preferred landmark, then find the actual surface on
   // this reference. The camera can still turn a point out of view.
   const half=(source,side)=>source.map(([key,original,bend,point=spots[key]])=>{
     const [x,y,z]=point
     const preferred=key==='abs'?[.075,y,z]:[original===side?x:-x,y,z]
     return [key,side,bend,surfacePoint(items,key,preferred)??preferred]
   })
   const bones=list.skeleton.filter(([key])=>!['mandible','hands','feet'].includes(key))
   const tissue=list.muscles.filter(([key])=>rear||key!=='deltoid')
   rows=[...half(bones,-1),...half(tissue,1)]
 }else if(sex==='female'&&femaleReady){
   rows=rows.map(([key,side,bend,landmark])=>[key,side,bend,
     surfacePoint(items,key,key==='bladder'?femaleBladder:landmark||spots[key])])
 }
 for(const [key,side] of rows){
   const el=document.createElement('button')
   el.className='call'+(side===-1?' is-left':'')
   el.dataset.key=key
   el.innerHTML='<span>'+(names[key]||A[key].name)+'</span><svg width="1" height="1" aria-hidden="true"><path/></svg><b class="orb landmark"><i></i></b>'
   el.onclick=()=>openPart(key)
   el.onmouseenter=()=>highlight(key)
   el.onmouseleave=()=>highlight('')
   el.onfocus=()=>highlight(key)
   el.onblur=()=>highlight('')
   labels.append(el)
 }
}
function placeTags(){
 if(focus||!showNames||!loadingReference.hidden)return
 // A small dead band at profile prevents flicker while dragging.
 const facing=Math.cos(cam.yaw)
 if(rear?facing>.1:facing<-.1){
   rear=!rear
   highlight('')
   makeTags()
 }
 const tiny=mobile.matches, mini=tiny&&W<540
 const rail=$('#modes').getBoundingClientRect(),dock=$('.tools').getBoundingClientRect()
 const edgeR=tiny?W-13:W-dock.width-(W-dock.right)-20
 const edgeL=tiny?13:rail.right+15
 const taken=[0,0],markers=[]
 const area=space.getBoundingClientRect()
 const bar=$('#bar').getBoundingClientRect()
 const barTop=bar.top-area.top
 // The 40 px marker is also a touch target. Keep it clear of the controls
 // even when its text label and connector fit beside them.
 const overlapsMarker=(x,y,box)=>x+20>box.left-area.left&&x-20<box.right-area.left&&
   y+20>box.top-area.top&&y-20<box.bottom-area.top
 const dockLeft=dock.left-area.left,dockTop=dock.top-area.top
 const dockBottom=dock.bottom-area.top
 // Measure before writing transforms to avoid relayout for each label.
 for(const el of labels.children)if(!tagCache.has(el.dataset.key))el.style.display=''
 const all=[...labels.children].map((el,i)=>{
   const [key,side,bend,landmark]=rows[i]
   const spot=landmark||spots[key]
   let [x,y]=project(spot,view,scale,cx,H/2)
   if(!tagCache.has(key))tagCache.set(key,el.getBoundingClientRect().width)
   return {el,key,side,bend,x,y}
 }).sort((a,b)=>a.y-b.y)
 for(const {el,key,side,bend,x,y} of all){
   const width=tagCache.get(key)
   const s=side===1?1:0
   const lean=key==='brain'||key==='skull'||key==='trachea'||key==='mandible'
   const distance=Math.min(W*(tiny?.38:.255),Math.max(lean?136:175,baseScale*(lean?.315:.392)))
   let X=side===1?Math.min(cx+distance,edgeR-width):Math.max(cx-distance,edgeL+width)
   if(tiny){X=side===1?Math.min(W-width-14,cx+distance):Math.max(14+width,cx-distance)}
   const top=tiny?24:26,bot=tiny?Math.min(H-60,barTop-25):H-38
   let Y=clamp(y+bend*baseScale*(full?.78:1),top,bot)
   Y=Math.max(Y,taken[s]+(mini?45:48))
   // Keep the entire touch target beside the zoom controls. If the
   // connector would be too short, try a free slot just above them.
   if(tiny&&side===1&&Y+22>dockTop&&Y-22<dockBottom&&X+width>dockLeft-8){
     const inset=dockLeft-8-width
     if(inset-x<14&&dockTop-25>=taken[s]+48&&Y-dockTop<45)Y=dockTop-25
     else X=inset
   }
   const len=(X-x)*side
   const blocked=view.split&&((x-seamX)*side<7||(Math.abs(x-seamX)<42&&Math.abs(y-gripY)<42))
   const hide=blocked||markers.some(p=>Math.hypot(p.x-x,p.y-y)<14)||
     overlapsMarker(x,y,bar)||overlapsMarker(x,y,dock)||
     (full&&['trachea','colon','small'].includes(key))||x<8||x>W-8||y<10||y>H-12||Y>bot||len<(tiny?10:26)||(Y>barTop-16&&Math.abs(X-cx)<170)
   el.style.display=hide?'none':''
   if(hide)continue
   taken[s]=Y
   let l=side===1?X:X-width
   el.style.transform='translate('+l+'px,'+(Y-22)+'px)'
   const ax=x-l,ay=y-Y+22,from=(side===1?0:width)-side*(mini?6:11)
   const end=ax+side*Math.min(Math.abs(Y-y),Math.max(0,len-18))
   el.querySelector('path').setAttribute('d','M'+from+' 22H'+end+'L'+ax+' '+ay)
   const orb=el.lastElementChild
   orb.style.left=ax+'px';orb.style.top=ay+'px'
   markers.push({x,y,orb})
 }
 for(const marker of markers){
   marker.orb.firstElementChild.style.inset=markerInsets(marker,markers).join('px ')+'px'
 }
}
function highlight(key){
 if(moveRAF)cancelAnimationFrame(moveRAF)
 moveRAF=0
 if(key===hov)return
 hov=key
 // A stationary camera still needs a new frame when the selection changes.
 lastDraw=''
 for(const el of labels.children)el.classList.toggle('lit',el.dataset.key===key)
 for(const button of article.querySelectorAll('[data-organ]'))button.classList.toggle('lit',button.dataset.organ===key)
 space.classList.toggle('hot',!!key)
 $('#hover').hidden=true
 request()
}
function spin(on){
 if(on)highlight('')
 autoplay=on;previous=0
 setPressed($('#spin'),on)
 $('#spin').innerHTML=icon(on?'Pause':'Orbit')+'<span>'+(on?ui.pause:ui.rotate)+'</span>'
 $('#spin').ariaLabel=on?ui.pause:ui.rotate
 request()
}
function zoomAtMarker(factor){
 const coronary=inBody&&focus==='heart'&&selection
 if(coronary||Object.hasOwn(vesselRegions,focus)||inBody&&(focus==='spine'||focus==='skull'||focus==='brain')){
   // The ring marks a single branch. Magnify the whole network around
   // its midpoint so the lower branches stay above the controls.
   const vessel=coronary?items.find(d=>d.name==='coronary_arteries'):!inBody&&items.find(d=>d.surfaceKey==='veins')
   const target=vessel?bounds(focus,[vessel]).mid:inBody&&selection&&anchor
   if(target){
     camera()
     const point=project(target,view,scale,cx,H/2)
     const origin=regionZoomOrigin(point,{w:W,h:H,cx,cy,zoom:cam.zoom},clamp(cam.zoom*factor,.5,6))
     return zoomBy(factor,...origin)
   }
 }
 if(heart&&showsHeartbeat()){
   camera()
   return zoomBy(factor,...heart.zoomOrigin(p=>project(p,view,scale,cx,H/2),view.rot,W,H))
 }
 if(flow){
   camera()
   const next=urineZoomStep(cam.zoom,factor,flow.zoomLimit())
   return zoomBy(next/cam.zoom,...flow.zoomOrigin(p=>project(p,view,scale,cx,H/2),next))
 }
 if(breath?.active){
   camera()
   return zoomBy(factor,...breath.zoomOrigin(focus,p=>project(p,view,scale,cx,H/2),W,H))
 }
 zoomBy(factor,...locator.zoomOrigin())
}
function zoomBy(f,x,y){
 applyZoom(f,x,y)
 limit();request()
}
function applyZoom(f,x,y){
 let old=cam.zoom
 cam.zoom=clamp(cam.zoom*f,.5,6)
 if(Math.abs(cam.zoom-1)<1e-10)cam.zoom=1
 let mul=cam.zoom/old
 cam.dx=cam.dx*mul+((x??cx)-cx)*(1-mul)
 cam.dy=cam.dy*mul+((y??cy)-cy)*(1-mul)
 if(x!==undefined&&frame?.lobe){
   const rot=transform(cam.yaw,cam.pitch)
   const [dx,dy]=project(lobeCenter(frame,cam.zoom),{rot,center:lobeCenter(frame,old)},baseScale*cam.zoom,0,0)
   cam.dx+=dx
   cam.dy+=dy
 }
 // Wheel and pinch keep the chosen point fixed even as the camera follows a moving target.
 if(x!==undefined&&motionScene&&demo.motion.target){
   const rot=transform(cam.yaw,cam.pitch)
   const target=z=>motionTarget(z,rot)
   const [dx,dy]=project(target(cam.zoom),{rot,center:target(old)},baseScale*cam.zoom,0,0)
   cam.dx+=dx
   cam.dy+=dy
 }
}
function limit(){
 // Keyboard movement and resizing can move a different lobe under a
 // stationary pointer. Drop the preview and any queued pick, keeping
 // the reader's selected lobe in the article.
 if(focus==='lungs')highlight('')
 const z=cam.zoom
 cam.pitch=clamp(cam.pitch,-1.48,1.48)
 if(focus){
   // At the opening scale keep the organ centre above the playback bar.
   // At higher zoom, allow travel along its projected width and height.
   const rot=transform(cam.yaw,cam.pitch)
   const extra=axis=>Math.max(0,z-1)*baseScale*.5*articleSize.reduce(
     (span,length,i)=>span+length*Math.abs(rot[axis+i]),0)
   const x=W*.34+extra(0),y=extra(3)
   const left=motionScene&&compactLandscape.matches&&demo.motion.landscapePanMin
     ?Math.max(-x,demo.motion.landscapePanMin(cx,baseScale,z)):-x
   cam.dx=clamp(cam.dx,left,x)
   cam.dy=clamp(cam.dy,.25*H-cy-y,.61*H-cy+y)
 }else{
   // Keep the head reachable and let a vertical swipe reveal the feet,
   // even when the overview starts at torso height.
   const mid=full?.86:1.28,vertical=baseScale*z*Math.cos(cam.pitch)
   const x=W*.37*Math.max(1,z*.68)
   cam.dx=clamp(cam.dx,-x,x)
   cam.dy=clamp(cam.dy,Math.min(-.15*H,.68*H-cy-mid*vertical),.60*H-cy+(1.72-mid)*vertical)
 }
}
function angles(k){
 return {back:Math.PI+.33,cerebellum:Math.PI-.34,calf:Math.PI-.33,scapula:Math.PI-.33,kidneys:Math.PI-.15,pancreas:.34,spine:-.85,ribs:-.53,skull:-.5,aorta:.58,esophagus:-.46,heart:-.41,lungs:-.26}[k]??-.27
}
// The default dental view tilts up to expose the teeth. Once a reader
// rotates the skull, compare the jaw and teeth from that same direction.
function skullPitch(){
 return selection&&!inBody ? .18 : 0
}
function turnedSkull(){
 return focus==='skull'&&(cam.yaw!==angles(focus)||cam.pitch!==skullPitch())
}
function articlePose(){
 // The breathing lesson starts in the default pose with both lungs visible.
 // Restore the individual lung angle only when leaving the lesson.
 if(breath?.active)return
 cam.yaw=angles(focus)
 if(selection&&!inBody&&digestivePairs.has(focus))cam.pitch=digestivePairs.get(focus).pitch??0
 if(focus==='lungs'&&!inBody)cam.yaw=lungYaw(selection)
 if(selection==='urinary')cam.yaw=Math.PI-.15
 // Leave the rib cage in view without losing the fine coronary branches.
 if(focus==='heart'&&inBody&&selection)cam.zoom=1.45
 if(focus==='brain'&&(!inBody||selection==='brainstem'||selection==='cerebellum')){
   cam.yaw=selection==='cerebellum'?angles('cerebellum'):-1.13
 }
 if(focus==='skull')cam.pitch=skullPitch()
 if(focus==='feet'&&!inBody){cam.pitch=1.05;cam.yaw=-.18}
}
function reset(){
 if(!seam.hidden)position=50
 highlight('')
 spin(false);cam=pose()
 if(demo?.active)cam.yaw=demo.motion.yaw
 else if(focus)articlePose()
 else {full=false;stage.classList.remove('fitted');setPressed($('#fit'),false);$('#fit').title=$('#fit').ariaLabel=ui.full}
 size()
}
$('#zin').onclick=()=>zoomAtMarker(1.27)
$('#zout').onclick=()=>zoomAtMarker(1/1.27)
$('#reset').onclick=reset
$('#fit').onclick=()=>{full=!full;cam={...pose(),yaw:cam.yaw};spin(false);sync()}
$('#tags').onclick=()=>{showNames=!showNames;setPressed($('#tags'),showNames);labels.hidden=!showNames;highlight('');request()}
$('#spin').onclick=()=>spin(!autoplay)
$('#context').onclick=()=>{
 const holdAngle=turnedSkull()||focus==='brain'&&selection==='skull'
 inBody=!inBody
 if(holdAngle){
   // Refit the head without turning the skull
   // from a profile into a front view. Reset still restores the preset.
   spin(false)
   cam={...pose(),yaw:cam.yaw,pitch:cam.pitch}
 }else reset()
 sync()
}
const points=new Map()
let lobeTimer,previewingLobe=false
let tapLabel,dragged=false,initial=null,moveTime=-Infinity,moveRAF=0,hoverPoint
function local(e){let r=space.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function hit(pt){
 if((focus&&!comparingPelvis())||!engine||!view||!loadingReference.hidden)return ''
 return pick(items,view,(pt[0]-cx)/scale,(H/2-pt[1])/scale,comparingPelvis()?'pelvic':layer)
}
// Limit mesh picking during motion, but always sample the final pointer position.
function sampleHover(time){
 if(time-moveTime<40){
   moveRAF=requestAnimationFrame(sampleHover)
   return
 }
 moveRAF=0
 moveTime=time
 hoverAt(hoverPoint)
}
function hoverAt(pt,touch=false){
 const key=focus==='lungs'?lobeAt(pt)||'':hit(pt)
 highlight(key)
 const tip=$('#hover')
 if(!key||[...labels.children].some(el=>!labels.hidden&&el.dataset.key===key&&el.style.display!== 'none')){tip.hidden=true;return}
 tip.hidden=false
 tip.classList.remove('lobe-side')
 tip.textContent=lobes[key]?lobeName(key):A[key].name
 // In landscape the left margin holds the zoom rail. Use the free
 // space beside Overview so a held name leaves the fissures visible.
 if(lobes[key]&&compactLandscape.matches){
   const room=space.getBoundingClientRect().right-$('#home').getBoundingClientRect().right
   compactLobeName(tip,key)
   if(room>=tip.offsetWidth+5){
     tip.style.left=(W-tip.offsetWidth-3)+'px'
     tip.style.top='4px'
     return
   }
   tip.classList.remove('lobe-side')
   tip.textContent=lobeName(key)
 }
 // Keep the full pair visible while comparing lobes. Check the highest
 // projected corner of each lobe again after a tilt, pan or zoom.
 if(lobes[key]&&!mobile.matches){
   const box=space.getBoundingClientRect()
   const home=$('#home').getBoundingClientRect()
   const left=(W-tip.offsetWidth)/2
   const top=home.top-box.top+(home.height-tip.offsetHeight)/2
   if(left>=home.right-box.left+10&&top>=5&&items.every(part=>{
     if(!lobes[part.name])return true
     const upper=part.min.map((v,i)=>view.rot[i+3]>0?part.max[i]:v)
     return project(upper,view,scale,cx,H/2)[1]>top+tip.offsetHeight+8
   })){
     tip.style.left=left+'px'
     tip.style.top=top+'px'
     return
   }
 }
 if(touch){
   // Keep the name clear of the finger and the bottom toolbar.
   const origin=space.getBoundingClientRect().top
   const top=$('#home').getBoundingClientRect().bottom-origin+5
   const floor=$('#bar').getBoundingClientRect().top-origin-5
   // A full-width tooltip can cover the other lobes on short phones.
   // Use the opposite margin when the name fits below the controls.
   if(W>=300&&W<=440&&H<=380){
     const right=pt[0]<W/2
     const ceiling=right?$('#reset').getBoundingClientRect().bottom-origin+6:top
     compactLobeName(tip,key)
     const last=floor-tip.offsetHeight
     if(last>=ceiling){
       tip.style.left=(right?W-tip.offsetWidth-5:5)+'px'
       tip.style.top=clamp(pt[1]-tip.offsetHeight/2,ceiling,last)+'px'
       return
     }
     tip.classList.remove('lobe-side')
     tip.textContent=lobeName(key)
   }
   const bottom=floor-tip.offsetHeight
   const above=Math.max(top,pt[1]-95)
   const below=pt[1]+56
   const row=above+tip.offsetHeight+20<=pt[1]?above:Math.min(bottom,below)
   tip.style.left=Math.max(0,(W-tip.offsetWidth)/2)+'px'
   tip.style.top=Math.max(5,Math.min(bottom,row))+'px'
   return
 }
 tip.style.left=clamp(pt[0]+17,5,W-tip.offsetWidth-5)+'px'
 tip.style.top=clamp(pt[1]-46,5,H-45)+'px'
}
function stopLobePreview(){
 clearTimeout(lobeTimer)
 if(previewingLobe)highlight('')
 previewingLobe=false
}
space.addEventListener('pointerdown',e=>{
 const label=e.target.closest('.call')
 if(e.button===2||(label&&e.pointerType!=='touch'))return
 e.preventDefault()
 // A touch on a label may start a pinch. Only activate it after a single tap.
 space.setPointerCapture(e.pointerId)
 if(points.size>=2)return
 stopLobePreview()
 tapLabel=label
 cancelAnimationFrame(moveRAF)
 points.set(e.pointerId,local(e))
 initial=local(e);dragged=points.size>1;highlight('');spin(false)
 space.classList.add('drag')
 if(!dragged&&focus==='lungs'&&e.pointerType==='touch'){
   lobeTimer=setTimeout(()=>{
     if(focus!=='lungs')return
     hoverAt(initial,true)
     previewingLobe=!!lobes[hov]
   },400)
 }
})
space.addEventListener('pointermove',e=>{
 const pt=local(e)
 if(!points.has(e.pointerId)){
   if(e.pointerType==='mouse'&&!autoplay&&(!focus||focus==='lungs'||comparingPelvis())&&!e.target.closest('.call')){
     hoverPoint=pt
     if(!moveRAF)moveRAF=requestAnimationFrame(sampleHover)
   }
   return
 }
 const prev=points.get(e.pointerId)
 const dx=pt[0]-prev[0],dy=pt[1]-prev[1]
 if(!dragged&&Math.hypot(pt[0]-initial[0],pt[1]-initial[1])<(tapLabel?8:4))return
 if(!dragged)stopLobePreview()
 dragged=true
 points.set(e.pointerId,pt)
 if(points.size>=2){
   const other=[...points.entries()].find(([id])=>id!==e.pointerId)[1]
   const dist=p=>Math.hypot(p[0]-other[0],p[1]-other[1])
   applyZoom(Math.max(5,dist(pt))/Math.max(5,dist(prev)),
     (prev[0]+other[0])*.5,(prev[1]+other[1])*.5)
   cam.dx+=dx*.5;cam.dy+=dy*.5
 }else if(e.shiftKey||e.buttons===4){cam.dx+=dx;cam.dy+=dy}
 else{
   cam.yaw+=dx*(mobile.matches?.010:.007)
   if(!focus&&cam.zoom>=1)cam.dy+=dy
   else cam.pitch+=dy*.006
 }
 limit();request()
})
function release(e){
 if(!points.has(e.pointerId))return
 const held=previewingLobe
 stopLobePreview()
 points.delete(e.pointerId)
 if(!points.size){
    space.classList.remove('drag');request()
    if(!held&&!dragged&&e.type==='pointerup'){
      if(tapLabel)return tapLabel.click()
      if(focus==='lungs')return tapLobe(local(e))
      const key=hit(local(e))
      if(key&&comparingPelvis())openPelvicOrgan(key)
      else if(key)openPart(key)
      else if(focus==='spine')tapSpine(local(e),e.pointerType==='touch')
    }
 }
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])space.addEventListener(event,release)
space.onpointerleave=()=>highlight('')
space.addEventListener('wheel',e=>{
 e.preventDefault()
 if(!e.deltaY)return
 previewMotion()
 const [x,y]=local(e)
 zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-180,180)*.00165),x,y)
 highlight('')
},{passive:false})
const splitHeart=matchMedia('(max-width:760px) and (orientation:landscape) and (max-height:510px)')
function vesselViewport(){
 return {w:W,h:H,scale,mobile:mobile.matches,split:splitHeart.matches,toolEdge}
}
function locateVessel(side,from,pinned=false){
 camera()
 if(from||!pinned){
   const screen=p=>project(p,view,scale,cx,H/2)
   if(!from&&vesselInView(side,screen,view.rot,vesselViewport()))return
   const [dx,dy]=heart.stepPan(from,side,screen,view.rot,cam.zoom,[cx,cy],[cam.dx,cam.dy])
   cam.dx+=dx
   cam.dy+=dy
   limit()
   // Stepping preserves the chosen angle. A pinned route also needs
   // room for its label, so check the view again after the pan.
   // A single beat can finish inside the draw loop. Apply the pan
   // before projecting the final arrow and rendering that frame.
   camera()
   if(!pinned)return
 }
 if(!vesselInView(side,p=>project(p,view,scale,cx,H/2),view.rot,vesselViewport()))reset()
 else if(autoplay)spin(false)
}
function select(key){
 const lesson=key&&sharedLesson(location.hash,key)
 flow?.remove()
 flow=null
 flowBookmark=null
 let beforeBreath
 breath=breathingParts.includes(key)?breathingControls(article,icon,key==='bronchi',reframe=>{
   if(reframe){
     if(breath.active){
       beforeBreath={cam,inBody}
       inBody=false
       cam=pose()
     }else{
       cam=beforeBreath.cam
       inBody=beforeBreath.inBody
     }
     spin(false)
     sync()
   }else{
     lastDraw=''
     request()
   }
 }):null
 if(!key){
   demo=null
   if(returnState){cam=returnState.cam;layer=returnState.layer;full=returnState.full}
   else if(focus){cam=pose();layer='all';full=false}
   focus='';inBody=false;returnState=null
 }else{
   let saved
   const motion=motions.get(key)
   const jawLink=motion?.name==='jaw'&&/^#(?:skull|mandible)@\d+-female(?:-|$)/.test(location.hash)
   const initial=motion&&sharedMotion(jawLink?location.hash.replace('-female',''):location.hash,key,motion)
   if(initial&&motion.name==='jaw')sex=jawLink?'female':'male'
   function enterMotion(){
     saved={cam,inBody}
     cam={...pose(),yaw:motion.yaw};inBody=false
   }
   demo=motion?motionControls(article,icon,motion,reframe=>{
     if(!reframe){request();return}
     if(demo.active){
       enterMotion()
     }else{
       cam=saved.cam;inBody=saved.inBody
     }
     spin(false);sync()
   },initial):null
   if(!focus)returnState={cam:{...cam},layer,full}
   sex=referenceFor(key)??sex
   focus=key;cam=pose();layer=articleLayer(key)
   inBody=false;full=false
   detailControls()
   const entry=lessonEntries.get(key)
   if(entry&&!article.classList.contains('guided')){
     const link=document.createElement('a')
     link.className='lesson-link'
     link.href=entry.href
     link.innerHTML=icon('Play')+'<span>'+entry.label+'<small>3D animation · Step '+entry.step+' of '+entry.total+'</small></span>'
     article.querySelector('.lead').after(link)
   }
   if(lesson?.withHeart){
     if(lesson.sex){sex=lesson.sex;inBody=true}
     selection='withHeart'
     pausedByUser=true
     setRate(0,lesson.percent/100)
   }
   if(lesson&&(key==='kidneys'||key==='bladder'))selection='urinary'
   articlePose()
   if(demo?.active)enterMotion()
   restoreComparison()
 }
 heart?.remove()
 heart=focus==='heart'?heartControls(article,icon,quiet,()=>{lastDraw='';request()},$('#viewer'),locateVessel):null
 spin(false);highlight('');sync()
 if(lesson&&!lesson.withHeart)(breath??heart??flow).restore(lesson)
}
function pan(dx,dy){
 spin(false)
 cam.dx+=dx
 cam.dy+=dy
 limit()
}
function keyboard(e){
 if(e.target===model&&lessonStep&&e.shiftKey&&e.key===' '){
   e.preventDefault()
   if(e.repeat)return
   const controls=lessonStep.parentElement
   // The heart between the lungs has separate speed and pause buttons.
   const nextRate=beatRate?0:singleBeatPending?'once':resumeRate
   const play=controls.querySelector('[data-lesson-play]')??
     controls.querySelector('[data-rate="'+nextRate+'"]')
   play?.click()
   return
 }
 const step=e.key==='.'?lessonStep:e.key===','?lessonBack:null
 if(step&&!e.shiftKey&&e.target===model){
   e.preventDefault()
   if(!e.repeat)step.click()
   return
 }
 if(e.repeat&&(['=','+','-','_'].includes(e.key)||
    (e.key.startsWith('Arrow')&&!e.target.closest('#article'))))previewMotion()
 if(e.key==='Escape'&&autoplay)spin(false)
 else if(e.key==='0')reset()
 else if(['=','+','-','_'].includes(e.key))zoomAtMarker(['=','+'].includes(e.key)?1.2:1/1.2)
 else if(e.key.startsWith('Arrow')&&!e.target.closest('#article')){
   e.preventDefault();spin(false)
   if(e.key==='ArrowLeft')cam.yaw-=.13
   if(e.key==='ArrowRight')cam.yaw+=.13
   if(e.key==='ArrowUp')cam.pitch-=.11
   if(e.key==='ArrowDown')cam.pitch+=.11
   limit();request()
 }
}
reducedMotion.addEventListener('change',event=>{
 quiet=event.matches
 if(quiet)spin(false)
 else if(focus==='heart')request()
})
pop.onclose=()=>{previous=0;if(autoplay||showsHeartbeat()||flow||breath?.playing)request()}
window.addEventListener('resize',size)
new ResizeObserver(size).observe(space)
document.addEventListener('visibilitychange',request)
pop.addEventListener('close',()=>{if(demo?.playing)request()})
$('#poster').src=$('#poster').dataset.src
init()
document.fonts.ready.then(size)
// Retry only the renderer so a failed transfer does not discard the
// current lesson, slider position or article history.
async function loadAnatomy(){
 mainLoad.setFailed(false)
 if(!$('#poster').hidden)anatomyStatus.hidden=true
 let next
 try{
   next=await renderer(model)
 }catch(error){
   console.error(error)
   mainLoad.setFailed(true)
   anatomyStatus.hidden=!loadingReference.hidden
   return
 }
 engine=next
 model=next.canvas
 sync()
}
loadAnatomy()
const shortcuts=demonstrations.map(({label,name,articles,keywords})=>({
 label,
 subject:A[articles[0]].name,
 terms:[name,keywords,...articles.map(key=>A[key].name)].join(' '),
 start(){
   openPart(articles[0])
   demo.start(demoPreference.matches)
 }
}))
for(const {article:key,label,terms} of organLessons){
 shortcuts.push({label,terms,subject:A[key].name,start(){
   openPart(key)
   if(key==='kidneys'){
     selection='urinary'
     reset()
     sync()
   }
   const lesson={lungs:breath,heart,kidneys:flow}[key]
   lesson.start(reducedMotion.matches)
 }})
}
return {select, keyboard, pan, size, shortcuts, get motionPosition(){
 if(demo?.active){
   const position=demo.position
   if(demo.motion.name==='jaw'&&sex==='female')position.suffix='-female'+position.suffix
   return position
 }
 if(breath?.active)return breath.position
 if(focus==='lungs'&&showsHeartbeat())return {percent:beatPercent(phaseAt()),suffix:inBody?'-beat-'+sex:'-beat'}
 if(heart&&showsHeartbeat())return heart.position
 return flow?.position
}}
}
