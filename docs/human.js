import {renderer,sceneParts,project,transform,pick,articleLayer,bounds} from './renderer.js'
import { ui } from './locale.js'
import {swallowScene,swallowMotion} from './swallow.js'
import {jawScene,jawMotion} from './jaw.js'
import {elbowScene,elbowMotion,elbowGuide} from './elbow.js'
import {kneeMotion,kneeScene} from './knee-motion.js'
import {hipMotion,hipScene} from './hip.js'
import {ankleMotion,ankleScene} from './ankle.js'
import {wristMotion,wristScene} from './wrist.js'
import {motionControls,sharedPosition} from './anatomy-motion.js'
import { A } from './sections.js'
export function mount({$, $$, openPart, icon, notice, setPressed}) {
const stage=$('#stage'),space=$('#space'),labels=$('#labels'),article=$('#article'),pop=$('#dialog')
let model=$('#model')
const leftBones=keys=>keys.flatMap(key=>sceneParts('skeleton',key)).filter(d=>d.name.endsWith('_l'))
const demonstrations=[
  {...jawMotion,articles:['mandible','skull'],scene:()=>jawScene(sceneParts('skeleton','skull'))},
  {...swallowMotion,articles:['esophagus','stomach'],scene:()=>swallowScene(
    sceneParts('organs','esophagus')[0],sceneParts('organs','stomach')[0])},
  {...elbowMotion,guide:elbowGuide,articles:['upperarm','humerus','forearm'],scene:()=>elbowScene(
    leftBones(['humerus','forearm','hands']))},
  {...hipMotion,articles:['femur','pelvis'],scene:()=>hipScene([
    ...sceneParts('skeleton','pelvis'),...leftBones(['femur','patella','shin','feet'])])},
  {...kneeMotion,articles:['thigh'],scene:()=>kneeScene(
    leftBones(['femur','patella','shin','feet']),sceneParts('muscles','thigh'))},
  {...ankleMotion,articles:['feet','shin','calf'],scene:()=>ankleScene(
    leftBones(['femur','patella','shin','feet']),['calf','shin_muscles'].flatMap(key=>sceneParts('muscles',key)))},
  {...wristMotion,articles:['hands'],scene:()=>wristScene(
    leftBones(['humerus','forearm','hands']),['forearm_muscles','hand_muscles'].flatMap(key=>sceneParts('muscles',key)))}
]
const motions=new Map(demonstrations.flatMap(motion=>motion.articles.map(key=>[key,motion])))

let demo,motionScene,demoTimer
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
 const show=items===motionScene.bones
 items=show?motionScene.items:motionScene.bones
 setPressed(muscles,show)
 lastDraw=''
 request()
}
guides.onclick=()=>{
 if(!motionScene)return
 const show=!motionScene.guide
 motionScene.guide?.remove()
 motionScene.guide=show?demo.motion.guide($('#viewer')):null
 setPressed(guides,show)
 demo.showGuides(show)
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
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(a,l,h)=>Math.min(h,Math.max(l,a)), toRad=Math.PI/180
const spots={
 brain:[-.034,1.662,.037],trachea:[.002,1.432,.006],lungs:[-.092,1.341,.054],heart:[.041,1.293,.073],liver:[-.068,1.187,.062],stomach:[.077,1.147,.059],small:[.031,.991,.075],colon:[-.097,1.008,.048],bladder:[0,.882,.06],
 skull:[-.048,1.651,.053],mandible:[.042,1.529,.048],clavicle:[-.093,1.426,.027],humerus:[.194,1.264,-.023],spine:[-.003,1.118,-.037],ribs:[-.111,1.31,.052],pelvis:[.111,.977,-.013],forearm:[-.25,1.008,.001],hands:[.284,.826,.034],femur:[-.093,.663,.013],shin:[-.076,.315,.01],feet:[.106,.049,.075],
 deltoid:[-.195,1.371,.005],chest:[.094,1.318,.084],upperarm:[-.184,1.208,.006],abs:[.035,1.103,.104],thigh:[-.101,.716,.076],calf:[.112,.352,-.064],back:[-.054,1.28,-.113],
 arteries:[-.19,1.248,-.003],veins:[.213,1.152,.012],aorta:[.012,1.38,.016],esophagus:[.008,1.278,-.018],kidneys:[.064,1.118,-.023],cerebellum:[.035,1.589,-.075]
}
const layouts={
 all:[['brain',-1,-.022],['trachea',1,-.036],['lungs',-1,-.048],['heart',1,-.046],['liver',-1,.034],['stomach',1,.043],['colon',-1,.039],['small',1,.062]],
 organs:[['brain',-1,-.022],['trachea',1,-.036],['lungs',-1,-.048],['heart',1,-.046],['liver',-1,.034],['stomach',1,.043],['colon',-1,.039],['small',1,.062]],
 skeleton:[['skull',-1,-.03],['mandible',1,-.043],['clavicle',-1,-.046],['ribs',1,-.049],['spine',-1,-.04],['humerus',1,.073],['pelvis',1,.04],['forearm',-1,.058],['femur',-1,.06],['shin',-1,.05],['feet',1,-.05]],
 muscles:[['deltoid',-1,-.065],['chest',1,-.045],['upperarm',-1,.053],['abs',1,.064],['thigh',-1,.05],['calf',1,-.05]],
 vessels:[['aorta',1,-.095],['heart',-1,-.077],['arteries',-1,.06],['veins',1,.062]]
}
const tagCache=new Map()
let beatTimer,lastDraw='',engine,items=[],W,H,cx,cy,plotWidth,baseScale,view,scale,raf,previous=0,focus='',layer='all',inBody=false,autoplay=false,showNames=true,full=false,hov='',toastID,returnState=null
const pose=()=>({yaw:-.32,pitch:0,zoom:1,dx:0,dy:0})
let cam=pose()
function init(){
 $('#modes').innerHTML=Object.entries(modes).map(([id,label])=>'<button class="mode" data-mode="'+id+'" aria-pressed="'+(layer===id)+'"><img src="img/'+id+'.webp" alt="" draggable="false">'+label+'<b class="dot"></b></button>').join('')
 $('#catalog span').textContent=Object.keys(A).length
 $('#modes').onclick=e=>{let id=e.target.closest('button')?.dataset.mode;if(id)setLayer(id)}

}
function setLayer(id){
 layer=id;cam=pose();full=false
 spin(false);highlight('')
 sync()
}
function sync(){
 stage.classList.toggle('reading',!!focus)
 stage.classList.toggle('fitted',full)
 $('#home').hidden=!focus
 $('#tags').hidden=!!focus
 $('#context').hidden=!focus
 setPressed($('#context'),inBody)
 setPressed($('#fit'),full)
 $('#fit').title=$('#fit').ariaLabel=full?ui.torso:ui.full
 for(const b of $$('.mode'))setPressed(b,b.dataset.mode===layer)
 article.hidden=!focus
 items=sceneParts(layer,focus,inBody)
 makeTags()
 motionScene?.guide?.remove()
 motionScene=null
 guides.hidden=true
 muscles.hidden=true
 if(demo?.active){
   $('#context').hidden=true
   if(engine){
     motionScene=demo.motion.scene()
     guides.hidden=!demo.motion.guide
     setPressed(guides,demo.guided)
     if(demo.guided)motionScene.guide=demo.motion.guide?.($('#viewer'))
     muscles.hidden=!motionScene.bones
     setPressed(muscles,true)
     items=motionScene.items
   }
 }
 size()
}
function size(){
 lastDraw=''
 W=space.clientWidth;H=space.clientHeight
 cx=focus?W/2:$('#bar').offsetLeft-space.offsetLeft
 if(mobile.matches)cx=W/2
 cy=H/2
 plotWidth=Math.ceil(2*Math.max(W-cx,cx))
 if(focus){
   const {mid,size}=bounds(focus)
   const [sx,sy,sz]=size
   const span=Math.max(sx,sz)
   baseScale=Math.min((W*(mobile.matches?.68:.71))/(span+.008),H*(mobile.matches?.59:.655)/(sy+.008))
   if(inBody)baseScale=Math.min(baseScale*.86,H/Math.max(.46,sy*1.45),W/.42)
   cy=H*(mobile.matches?.437:.46)
 }else if(full){
   baseScale=Math.min(H*.803/1.72,W*.75/.665)
   cy=H*.449
 }else {
   baseScale=mobile.matches?Math.min(H*1.025,W*1.60):Math.min(H*1.015,W*.91)
   cy=H*.493
 }
 if(demo?.active)baseScale=demo.motion.scale(W,H,mobile.matches)
 const post=$('#poster')
 post.hidden=!!engine||!!focus||layer!=='all'||full
 Object.assign(post.style,{height:baseScale+'px',left:cx+'px',top:cy+'px'})
 const dpr=engine?.gpu?clamp(devicePixelRatio,1.35,2.5):clamp(devicePixelRatio,1.2,1.75)
 const ratio=Math.min(dpr,Math.sqrt((engine?.gpu?4000000:1600000)/(plotWidth*H)))
 const cw=Math.round(plotWidth*ratio),ch=Math.round(H*ratio)
 if(model.width!==cw)model.width=cw
 if(model.height!==ch)model.height=ch
 Object.assign(model.style,{left:(cx-plotWidth/2)+'px',width:plotWidth+'px',height:H+'px'})
 tagCache.clear()
 request()
}
function camera(){
 const rot=transform(cam.yaw,cam.pitch)
 scale=baseScale*cam.zoom
 const mid=focus?bounds(focus).mid:[0,full?.86:1.28,0]
 const center=mid.map((v,i)=>v-rot[i]*cam.dx/scale+rot[i+3]*(cam.dy+cy-H/2)/scale)
 if(motionScene){
   const target=demo.motion.mid
   for(let i=0;i<3;i++)center[i]+=target[i]-mid[i]
 }
 view={rot,center,extent:[2*scale/plotWidth,2*scale/H]}
 motionScene?.guide?.draw(p=>project(p,view,scale,cx,H/2),scale,{progress:motionScene.progress,muscles:items!==motionScene.bones,w:W,h:H,mobile:mobile.matches,rot})
}
function request(){if(!raf)raf=requestAnimationFrame(draw)}
let slowFrames=0, pendingCPU=false
async function adaptRenderer(){
  if(pendingCPU||!engine?.gpu)return
  pendingCPU=true
  try{
    const alt=model.cloneNode()
    const fallback=await renderer(alt,true)
    model.replaceWith(alt)
    model=alt;engine=fallback;size()
  }catch{pendingCPU=false}
}
function draw(t){
 raf=null
 clearTimeout(demoTimer)
 if(motionScene){
   const running=!document.hidden&&!pop.open
   const progress=demo.tick(t,running)
   // Rotating a paused model changes the projection, not the vertices.
   if(progress!==motionScene.progress){
     motionScene.move(progress)
     motionScene.progress=progress
     for(const item of motionScene.items)if(item.dynamic)item.pose=progress
     lastDraw=''
   }
   if(running&&demo.playing&&!autoplay)demoTimer=setTimeout(request,26)
 }
 const gap=t-(previous||t)
 const dt=Math.min(190,gap)
 if(autoplay&&engine?.gpu&&!document.hidden&&gap>275){
   if(++slowFrames>=2)adaptRenderer()
 }else slowFrames=0
 previous=t
 if(autoplay)cam.yaw+=dt*.00042
 camera()
 if(engine){
   const beat=focus==='heart'&&!quiet&&!inBody&&!document.hidden&&!pop.open
   const phase=t*.00118%1
   const pulse=beat?-.057*Math.exp(-Math.pow((phase-.22)*8,2))+.013*Math.sin(phase*6.283):0
   const next=[focus,layer,inBody,full,autoplay||dragged&&points.size>0,cam.yaw,cam.pitch,cam.zoom,cam.dx,cam.dy].join(',')
   if(next===lastDraw&&!beat&&!autoplay){placeTags();return}
   lastDraw=next
   for(const d of items){
     d.hover=0
     d.pulse=(d.key==='heart'||d.name==='coronary_arteries'||d.name==='arch'||d.name==='vena_cava_superior')?pulse:0
   }
   engine.draw(items,view,autoplay||dragged&&points.size>0)
   $('#poster').hidden=true
   clearTimeout(beatTimer)
   if(beat&&!autoplay)beatTimer=setTimeout(()=>{if(focus==='heart'&&!inBody)request()},26)
 }
 placeTags()
 $('#zin').disabled=cam.zoom>=5.999
 $('#zout').disabled=cam.zoom<=.501
 if(autoplay&&!document.hidden)request()
}
function makeTags(){
 labels.replaceChildren();tagCache.clear()
 if(focus)return
 for(const [key,side,bend] of layouts[layer]){
   const el=document.createElement('button')
   el.className='call'+(side===-1?' is-left':'')
   el.dataset.key=key
   el.innerHTML='<span>'+(names[key]||A[key].name)+'</span><svg width="1" height="1" aria-hidden="true"><path/></svg><b class="orb"></b>'
   el.onclick=()=>openPart(key)
   el.onmouseenter=()=>{cancelAnimationFrame(moveRAF);highlight(key)}
   el.onmouseleave=()=>highlight('')
   el.onfocus=()=>highlight(key)
   el.onblur=()=>highlight('')
   labels.append(el)
 }
}
function placeTags(){
 if(focus||!showNames)return
 const tiny=mobile.matches, mini=tiny&&W<540
 const rail=$('#modes').getBoundingClientRect(),dock=$('.tools').getBoundingClientRect()
 const edgeR=tiny?W-13:W-dock.width-(W-dock.right)-20
 const edgeL=tiny?13:rail.right+15
 const taken=[0,0]
 let visible=0
 const all=[...labels.children].map((el,i)=>{
   let [key,side,bend]=layouts[layer][i]
   let spot=spots[key]
   if(key==='ribs'&&layer==='skeleton')spot=[.11,1.306,.05]
   let [x,y]=project(spot,view,scale,cx,H/2)
   return {el,key,side,bend,x,y}
 }).sort((a,b)=>a.y-b.y)
 for(const {el,key,side,bend,x,y} of all){
   if(!tagCache.get(key))el.style.display=''
   const width=tagCache.get(key)||el.getBoundingClientRect().width
   tagCache.set(key,width)
   const s=side===1?1:0
   const lean=key==='brain'||key==='skull'||key==='trachea'||key==='mandible'
   const distance=Math.min(W*(tiny?.38:.255),Math.max(lean?136:175,baseScale*(lean?.315:.392)))
   let X=side===1?Math.min(cx+distance,edgeR-width):Math.max(cx-distance,edgeL+width)
   if(tiny){X=side===1?Math.min(W-width-14,cx+distance):Math.max(14+width,cx-distance)}
   const top=tiny?24:26,bot=H-(tiny?60:38)
   if(mini&&key==='stomach'&&!full)X=Math.min(X,W-width-59)
   let Y=clamp(y+bend*baseScale*(full?.78:1),top,bot)
   const barTop=$('#bar').offsetTop-space.offsetTop
   Y=Math.max(Y,taken[s]+(mini?43:48))
   const obscured=tiny&&side===1&&Y>dock.top-space.getBoundingClientRect().top-20&&X+width>W-58
   const len=(X-x)*side
   const hide=(mini&&['forearm','mandible'].includes(key)&&!full)||(full&&['trachea','colon','small','mandible','forearm'].includes(key))||x<8||x>W-8||y<10||y>H-12||Y>bot||len<(tiny?10:26)||obscured||(Y>barTop-16&&Math.abs(X-cx)<170)
   el.style.display=hide?'none':''
   if(hide)continue
   taken[s]=Y
   visible++
   let l=side===1?X:X-width
   el.style.transform='translate('+l+'px,'+(Y-22)+'px)'
   const ax=x-l,ay=y-Y+22,from=(side===1?0:width)-side*(mini?6:11)
   const end=ax+side*Math.min(Math.abs(Y-y),Math.max(0,len-18))
   el.querySelector('path').setAttribute('d','M'+from+' 22H'+end+'L'+ax+' '+ay)
   const orb=el.lastElementChild
   orb.style.left=ax+'px';orb.style.top=ay+'px'
 }
}
function highlight(key){
 if(key===hov)return
 hov=key
 for(const el of labels.children)el.classList.toggle('lit',el.dataset.key===key)
 space.classList.toggle('hot',!!key)
 $('#hover').hidden=true
 request()
}
function spin(on){
 autoplay=on;previous=0
 setPressed($('#spin'),on)
 $('#spin').innerHTML=icon(on?'Pause':'Orbit')+'<span>'+(on?ui.pause:ui.rotate)+'</span>'
 $('#spin').ariaLabel=on?ui.pause:ui.rotate
 request()
}
function zoomBy(f,x=cx,y=cy){
 let old=cam.zoom
 cam.zoom=clamp(cam.zoom*f,.5,6)
 let mul=cam.zoom/old
 cam.dx=cam.dx*mul+(x-cx)*(1-mul)
 cam.dy=cam.dy*mul+(y-cy)*(1-mul)
 limit();request()
}
function limit(){
 const z=cam.zoom
 cam.dx=clamp(cam.dx,-W*.37*Math.max(1,z*.68),W*.37*Math.max(1,z*.68))
 cam.dy=clamp(cam.dy,-H*(focus||full?.42:.36)*z,(focus||full?.48:1.22)*baseScale*z)
 cam.pitch=clamp(cam.pitch,-1.48,1.48)
}
function angles(k){
 return {back:Math.PI+.33,cerebellum:Math.PI-.34,calf:Math.PI-.33,scapula:Math.PI-.33,kidneys:Math.PI-.15,pancreas:.34,spine:-.85,ribs:-.53,skull:-.5,aorta:.58,esophagus:-.46,heart:-.41,lungs:-.26}[k]??-.27
}
function reset(){
 spin(false);cam=pose()
 if(focus)cam.yaw=demo?.active?demo.motion.yaw:angles(focus)
 else {full=false;stage.classList.remove('fitted');setPressed($('#fit'),false);$('#fit').title=$('#fit').ariaLabel=ui.full}
 size()
}
$('#zin').onclick=()=>zoomBy(1.27)
$('#zout').onclick=()=>zoomBy(1/1.27)
$('#reset').onclick=reset
$('#fit').onclick=()=>{full=!full;cam=pose();spin(false);sync()}
$('#tags').onclick=()=>{showNames=!showNames;setPressed($('#tags'),showNames);labels.hidden=!showNames;highlight('');request()}
$('#spin').onclick=()=>spin(!autoplay)
$('#context').onclick=()=>{inBody=!inBody;reset();sync()}
const points=new Map()
let dragged=false,initial=null,moveTime=0,moveRAF=0
function local(e){let r=space.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function hit(pt){
 if(focus||!engine||!view)return ''
 return pick(items,view,(pt[0]-cx)/scale,(H/2-pt[1])/scale,layer)
}
function hoverAt(pt){
 const key=hit(pt)
 highlight(key)
 const tip=$('#hover')
 if(!key||[...labels.children].some(el=>!labels.hidden&&el.dataset.key===key&&el.style.display!== 'none')){tip.hidden=true;return}
 tip.hidden=false
 tip.textContent=A[key].name
 tip.style.left=clamp(pt[0]+17,5,W-tip.offsetWidth-5)+'px'
 tip.style.top=clamp(pt[1]-46,5,H-45)+'px'
}
space.addEventListener('pointerdown',e=>{
 if(e.target.closest('.call')||e.button===2)return
 e.preventDefault()
 cancelAnimationFrame(moveRAF)
 space.setPointerCapture(e.pointerId)
 points.set(e.pointerId,local(e))
 initial=local(e);dragged=points.size>1;highlight('');spin(false)
 space.classList.add('drag')
})
space.addEventListener('pointermove',e=>{
 const pt=local(e)
 if(!points.has(e.pointerId)){
   if(e.pointerType==='mouse'&&!autoplay&&!focus&&!e.target.closest('.call')&&performance.now()-moveTime>40){
     moveTime=performance.now()
     cancelAnimationFrame(moveRAF)
     moveRAF=requestAnimationFrame(()=>hoverAt(pt))
   }
   return
 }
 const prev=points.get(e.pointerId)
 const dx=pt[0]-prev[0],dy=pt[1]-prev[1]
 if(!dragged&&Math.hypot(pt[0]-initial[0],pt[1]-initial[1])<4)return
 dragged=true
 points.set(e.pointerId,pt)
 if(points.size>=2){
   const other=[...points.entries()].find(([id])=>id!==e.pointerId)[1]
   const dist=p=>Math.hypot(p[0]-other[0],p[1]-other[1])
   zoomBy(dist(pt)/Math.max(5,dist(prev)),(prev[0]+other[0])*.5,(prev[1]+other[1])*.5)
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
 points.delete(e.pointerId)
 if(!points.size){
    space.classList.remove('drag');request()
    if(!dragged&&e.type==='pointerup'){
      const key=hit(local(e))
      if(key)openPart(key)
    }
 }
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])space.addEventListener(event,release)
space.onpointerleave=()=>{cancelAnimationFrame(moveRAF);highlight('')}
space.addEventListener('wheel',e=>{
 e.preventDefault()
 const [x,y]=local(e)
 zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-180,180)*.00165),x,y)
 highlight('')
},{passive:false})
function select(key){
 if(!key){
   demo=null
   if(returnState){cam=returnState.cam;layer=returnState.layer;full=returnState.full}
   else if(focus){cam=pose();layer='all';full=false}
   focus='';inBody=false;returnState=null
 }else{
   let saved
   const motion=motions.get(key)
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
   },sharedPosition(location.hash,key)):null
   if(!focus)returnState={cam:{...cam},layer,full}
   focus=key;cam=pose();cam.yaw=angles(key);layer=articleLayer(key)
   inBody=false;full=false
   if(demo?.active)enterMotion()
 }
 spin(false);highlight('');sync()
}
function keyboard(e){
 if(e.key==='Escape'&&autoplay)spin(false)
 else if(e.key==='0')reset()
 else if(['=','+','-','_'].includes(e.key))zoomBy(['=','+'].includes(e.key)?1.2:1/1.2)
 else if(e.key.startsWith('Arrow')&&!e.target.closest('#article')){
   e.preventDefault();spin(false)
   if(e.key==='ArrowLeft')cam.yaw-=.13
   if(e.key==='ArrowRight')cam.yaw+=.13
   if(e.key==='ArrowUp')cam.pitch-=.11
   if(e.key==='ArrowDown')cam.pitch+=.11
   limit();request()
 }
}
pop.onclose=()=>{if(focus==='heart')request()}
window.addEventListener('resize',size)
new ResizeObserver(size).observe(space)
document.addEventListener('visibilitychange',request)
pop.addEventListener('close',()=>{if(demo?.playing)request()})
$('#poster').src=$('#poster').dataset.src
init()
document.fonts.ready.then(size)
renderer(model).then(r=>{engine=r;model=r.canvas;sync()}).catch(e=>{console.error(e);notice(ui.error)})
const shortcuts=demonstrations.map(({label,name,articles,keywords})=>({
 label,
 subject:A[articles[0]].name,
 terms:[name,keywords,...articles.map(key=>A[key].name)].join(' '),
 start(){
   openPart(articles[0])
   demo.start(demoPreference.matches)
 }
}))
return {select, keyboard, size, shortcuts, get motionPercent(){return demo?.active?demo.percent:null}}
}
