import {createLocator,locatePart} from './locator.js'
import {picker} from './lib/picking.js'
import * as T from './lib/three.module.min.js'
import { A, current, section } from './sections.js'
import { ui } from './locale.js'

const clamp=T.MathUtils.clamp
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const point=new T.Vector3()

// The scene modules supply geometry, article anchors and framing.
// This viewer owns playback, camera, labels, input and rendering.
export async function mount({$,openPart,icon,setPressed}){
  let model=$('#model'),space=$('#space'),labels=$('#labels'),dialog=$('#dialog')
  if(current.category==='space')document.body.classList.add('starfield')
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,300)
  const module=await current.load()
  const world=module.create()
  scene.add(world.root)
  let renderer,refreshShadows
  let gl=model.getContext('webgl2',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true,powerPreference:'low-power'})
  const details=gl?.getExtension('WEBGL_debug_renderer_info')
  if(details&&/SwiftShader|llvmpipe|Software Rasterizer/i.test(gl.getParameter(details.UNMASKED_RENDERER_WEBGL))){
    const alt=model.cloneNode()
    model.replaceWith(alt)
    model=alt
    gl=null
  }
  if(gl){
    renderer=new T.WebGLRenderer({canvas:model,context:gl,alpha:true,antialias:true})
    renderer.setClearColor(0,0)
    if(world.light!==false){
      const {RoomEnvironment}=await import('./lib/RoomEnvironment.js')
      const studio=new RoomEnvironment()
      const pmrem=new T.PMREMGenerator(renderer)
      scene.environment=pmrem.fromScene(studio,.04).texture
      scene.environmentIntensity=.69
      pmrem.dispose()
      studio.dispose()
      const key=new T.DirectionalLight(0xfff4e4,2.05), rim=new T.DirectionalLight(0xb7e4ff,2.6)
      key.position.set(-4,7,5)
      rim.position.set(4,2,-4)
      // Only compact exhibits with a known light-space extent opt into shadows.
      if(world.shadowExtent){
        const size=world.shadowExtent
        renderer.shadowMap.enabled=true
        renderer.shadowMap.type=T.PCFShadowMap
        // The light sees the same geometry while the camera orbits a paused exhibit.
        key.shadow.autoUpdate=false
        let lastTime,lastDetail,lastAspect
        refreshShadows=(time,detail,aspect)=>{
          if(time===lastTime&&detail===lastDetail&&aspect===lastAspect)return
          key.shadow.needsUpdate=true
          lastTime=time
          lastDetail=detail
          lastAspect=aspect
        }
        model.addEventListener('webglcontextrestored',()=>{lastTime=undefined})
        key.castShadow=true
        key.position.set(-4,8,4)
        key.intensity=2.45
        rim.intensity=1.28
        scene.environmentIntensity=.34
        key.shadow.mapSize.setScalar(1024)
        Object.assign(key.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.1,far:20})
        key.shadow.camera.updateProjectionMatrix()
        key.shadow.normalBias=.012
        key.shadow.bias=-.00018
        key.shadow.radius=2
        world.root.traverse(o=>{
          if(!o.isMesh)return
          o.castShadow=!o.material.transparent
          o.receiveShadow=true
        })
      }
      scene.add(key,rim,new T.HemisphereLight(0xd4e9ff,0x526884,.72))
    }
  }else{
    const fallback=section==='solar'?await import('./solar/software.js'):await import('./software-scene.js')
    renderer=fallback.software(model,scene,camera)
  }
  let width,height,aspect,playing=!reducedMotion.matches,show=true,focus='',time=0,last=0,frame
  let wholeModel=false,locatorText=''
  const locator=createLocator(space)
  const initial=()=>({yaw:0,pitch:0,x:0,y:0,zoom:1})
  let cam=initial(),before,zoom,detailCamera
  const ray=new T.Raycaster(),mouse=new T.Vector2()
  const hitTarget=picker(world.targets)
  let diagram
  let hovering=false
  const tags=Object.entries(world.targets).map(([id,target])=>{
    const el=document.createElement('button')
    el.className='marker'
    el.dataset.key=id
    el.innerHTML='<span>'+A[id].name+'</span><svg width="1" height="1" aria-hidden="true"><line/><circle r="3"/></svg>'
    el.onclick=()=>{hovering=false;openPart(id)}
    el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovering=true})
    el.addEventListener('pointerleave',()=>{hovering=false;last=0;request()})
    labels.append(el)
    return {id,target,el,line:el.querySelector('line'),dot:el.querySelector('circle')}
  })

  // Input and resize always redraw, even during a stationary lesson step.
  let timer,dirty=true
  function request(){
    dirty=true
    clearTimeout(timer)
    schedule()
  }
  function schedule(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function setResolution(ratio){
    const dpr=Math.min(ratio,2,Math.sqrt((gl?2500000:840000)/(width*height)))
    renderer.setSize(Math.round(width*dpr),Math.round(height*dpr),false)
  }
  function size(){
    const previousSize=Math.min(width,height)
    width=Math.max(1,space.clientWidth)
    height=Math.max(1,space.clientHeight)
    if(detailCamera&&previousSize){
      const ratio=Math.min(width,height)/previousSize
      detailCamera.x*=ratio
      detailCamera.y*=ratio
    }
    aspect=width/height
    if(cam.trackedNumber)cam.trackedNumber=null
    setResolution(devicePixelRatio||1)
    model.style.width=width+'px'
    model.style.height=height+'px'
    if(diagram?.frameCenter){
      const tools=$('.tools').getBoundingClientRect()
      const box=space.getBoundingClientRect()
      diagram.leftInset=tools.right<box.left+width/2?Math.max(0,(tools.right-box.left)/width):0
    }
    if(current.category==='space')stars($('#stars'))
    for(const tag of tags)tag.width=0
    request()
  }
  // Hold moving labels steady while someone tabs through the model.
  labels.addEventListener('focusout',()=>{last=0;request()})
  function draw(now){
    frame=0
    const running=playing&&!dialog.open&&!document.hidden&&!hovering&&!labels.contains(document.activeElement)
    if(running){
      const elapsed=last?Math.min(.125,(now-last)/1000):0
      // A guided action can use the same Play button and frame clock.
      time=diagram?.advance?.(time,elapsed)??time+elapsed
    }
    last=now
    // Keep ticking below the 125 ms time cap without redrawing a held pose.
    if(running&&!dirty&&diagram?.holdFrame?.(time)){
      timer=setTimeout(schedule,75)
      return
    }
    dirty=false
    const shown=wholeModel?'':focus
    // Thin retinal branches can fall between pixels on a small canvas.
    // The software renderer reuses its buffer while the size is unchanged.
    if(!gl&&section==='eye'&&focus==='retina'){
      const detail=shown&&!playing&&width*height<200000
      setResolution(detail?2:devicePixelRatio||1)
    }
    world.update(time,shown,aspect,focus)
    diagram?.(time,shown,playing)
    const pose=world.view(shown,aspect)
    const yaw=pose.yaw+cam.yaw,pitch=clamp(pose.pitch+cam.pitch,-1.54,1.54)
    const center=point.fromArray(cam.center??pose.center)
    if(cam.center)diagram?.frameCenter?.(center,yaw,pitch,pose.span/cam.zoom,aspect)
    camera.position.setFromSphericalCoords(100,Math.PI/2-pitch,yaw).add(center)
    camera.lookAt(center)
    if(shown)diagram?.camera?.(yaw,pitch)
    const factor=(!shown&&section==='engine'&&aspect<.88)?Math.min(1.55,.92/aspect):1
    zoom=Math.min(width,height)*cam.zoom*factor/pose.span
    // Bring a newly chosen arm into view without changing the angle
    // or zoom. Leave direct panning and pinch gestures in control.
    const number=diagram?.locatorNumber
    // Remember the arm even at 1× so the first pinch or wheel event
    // keeps the point under the fingers or cursor.
    if(number){
      camera.updateMatrixWorld()
      const target=world.targets[focus]
      target.updateWorldMatrix(true,false)
      point.fromArray(target.userData.anchor).applyMatrix4(target.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      // Follow only the projected displacement during rotation so a
      // manual pan or pinch keeps its offset from the selected arm.
      const offset=zoom*Math.max(0,1-1/(cam.zoom*cam.zoom))
      if(number===cam.trackedNumber){
        cam.x-=(point.x-cam.trackedX)*offset
        cam.y+=(point.y-cam.trackedY)*offset
      }else if(cam.zoom>1){
        cam.x=-point.x*offset
        cam.y=point.y*offset
      }
      cam.trackedX=point.x
      cam.trackedY=point.y
      cam.trackedNumber=number
    }else if(cam.trackedNumber){
      if(cam.zoom>1)cam.x=cam.y=0
      cam.trackedNumber=null
    }
    camera.left=(-width/2-cam.x)/zoom
    camera.right=(width/2-cam.x)/zoom
    camera.top=(height/2+cam.y)/zoom
    camera.bottom=(-height/2+cam.y)/zoom
    refreshShadows?.(time,shown,aspect)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
    renderer.render(scene,camera)
    if(wholeModel||number){
      // A lesson can move the ring between several parts of one article.
      // Measure the caption again only when the selected part changes.
      const name=diagram?.locatorText||A[focus].name
      if(name!==locatorText){
        locatorText=name
        locator.select(name)
        locator.select.setNumber(diagram?.locatorNumber)
      }
      locatePart(point,section,world.targets[focus],camera)
      locator.pointAt((1+point.x)*width/2,(1-point.y)*height/2,width,height)
    }else if(locatorText){
      // End the numbered close-up when the counting activity stops.
      locatorText=''
      locator.select('')
    }
    space.classList.remove("pending")
    if(show&&!focus)place()
    if(world.status&&current.phases){
      const inArticle=focus&&(focus===world.statusArticle||(wholeModel&&world.statusInWhole))
      const label=inArticle?$('#article .latin'):$('#status')
      let txt=current.phases[world.status(time)]
      if(inArticle&&!playing&&world.illuminatedFraction){
        txt+=' · '+Math.round(100*world.illuminatedFraction(time))+ui.discover.percentLit
      }
      if(world.statusArticle||world.statusInWhole){
        const live=playing?'off':'polite'
        if(label.getAttribute('aria-live')!==live)label.setAttribute('aria-live',live)
      }
      if(label.textContent!==txt)label.textContent=txt
    }
    if(running){
      // Keep enough headroom for labels, picking and touch gestures.
      const cost=performance.now()-now
      const interval=gl?1000/45:1000/24
      // Keep a slow CPU renderer from monopolizing the UI thread.
      timer=setTimeout(schedule,Math.max(gl?0:Math.min(110,cost*.38),interval-9-cost))
    }
  }

  // Dock labels for assemblies in two independently spaced rails. The
  // annotation dot follows its part even while a moving label is being tapped.
  function dock(){
    const rails=[[],[]], gap=width<510?41:49
    // In the opening view, keep the two lower labels beneath the
    // transparent wall. Only the dots need to follow the water and boat.
    const lockGap=section==='lockchamber'&&height/2>2.05*zoom+36&&
      !cam.yaw&&!cam.pitch&&!cam.x&&!cam.y&&cam.zoom<=1?2.05*zoom+5:0
    for(const tag of tags){
      const {target,el}=tag
      const p=point.fromArray(target.userData.anchor||[0,0,0]).applyMatrix4(target.matrixWorld).project(camera)
      const x=(1+p.x)*width/2,y=(1-p.y)*height/2
      if(x<0||x>width||y<0||y>height){el.hidden=true;continue}
      el.hidden=false
      const side=tag.side??(x>width/2?1:0)
      if(tag.side==null||Math.abs(x-width/2)>width*.135)tag.side=x>=width/2?1:0
      if(lockGap)tag.side=tag.id==='water'?1:0
      rails[tag.side??side].push({tag,x,y})
    }
    const anchors=rails.flat()
    for(const [side,items] of rails.entries()){
      items.sort((a,b)=>a.y-b.y)
      const spacing=Math.min(gap,(height-10)/items.length)
      let prev=0
      for(let j=0;j<items.length;j++){
        const {tag,x,y}=items[j],{el,line,dot}=tag
        const w=el.offsetWidth,h=el.offsetHeight
        const edge=Math.min(width*.365,Math.max(height*.48,width*.32))
        const left=clamp((width-w)/2+(side?1:-1)*edge,3,width-w-3)
        const py=lockGap&&tag.id!=='gates'
          ?height/2+lockGap+h/2
          :(y-height/2)*(width<500?1.38:1.13)+height/2
        const low=j?prev+spacing:h/2+3, high=height-h/2-3-(items.length-1-j)*spacing
        const aim=clamp(py,low,high)
        // A moving moon or a gear can pass behind either column. Leave
        // enough room around projected anchors, even on narrow devices.
        const blocked=[]
        for(const anchor of anchors){
          const moon=section==='saturn'&&!['saturn','rings'].includes(anchor.tag.id)
          const padding=moon?zoom*anchor.tag.target.scale.x+6:Math.max(10,zoom*(anchor.tag.target.userData.labelClearance??0))
          if(anchor.x>left-padding && anchor.x<left+w+padding)
            blocked.push([anchor.y-padding-h/2,anchor.y+padding+h/2])
        }
        const choices=[aim,...blocked.flat()].filter(c=>c>=low&&c<=high&&!blocked.some(([a,b])=>c>a&&c<b))
        prev=choices.sort((a,b)=>Math.abs(a-aim)-Math.abs(b-aim))[0]??aim
        const top=prev-h/2
        el.classList.add('leader')
        el.style.transform='translate('+left.toFixed(1)+'px,'+top.toFixed(1)+'px)'
        const dx=x-left,dy=y-top
        line.setAttribute('x1',w/2);line.setAttribute('y1',h/2)
        line.setAttribute('x2',dx);line.setAttribute('y2',dy)
        dot.setAttribute('cx',dx);dot.setAttribute('cy',dy)
      }
    }
  }
  function place(){
    if(!['solar','engine','molecules'].includes(section))return dock()
    const placed=[]
    const bodies=section==='solar'?tags.map(({target,id})=>{
      const p=point.setFromMatrixPosition(target.matrixWorld).project(camera)
      return {x:(1+p.x)*width/2,y:(1-p.y)*height/2,r:target.scale.x*zoom*(id==='saturn'?1.45:1)}
    }):[]
    const tiny=width<520
    for(const {target,id,el,line,dot} of tags){
      const p=point.fromArray(target.userData.anchor||[0,0,0]).applyMatrix4(target.matrixWorld).project(camera)
      const x=(1+p.x)*width/2,y=(1-p.y)*height/2
      if(x<0||y<0||x>width||y>height){el.hidden=true;continue}
      el.hidden=false
      const w=el.offsetWidth, h=el.offsetHeight
      let [ox,oy]=target.userData.labelOffset||[0,0]
      if(section==='solar')oy=target.scale.x*zoom+19
      if(section==='molecules')oy=12
      if(section==='engine'){
        ox=Math.sign(ox)*Math.min(width*(tiny?.355:.32),zoom*3.75)-x+width/2+cam.x
        oy*=tiny?.56:1
      }
      let tx=clamp(x+ox,w/2+2,width-w/2-2)
      let ty=clamp(y+oy,h/2+2,height-h/2-2)
      const overlap=b=>placed.some(r=>Math.abs(r.x-tx)<(r.w+w)/2+3&&Math.abs(b-r.y)<h+3)
      if(section==='solar'){
        // Try both sides of each orbit. Never put a marker over a planet.
        const free=(cx,cy)=>cx>=w/2+1&&cx<width-w/2-1&&cy>=h/2+1&&cy<height-h/2-1&&
          !placed.some(r=>Math.abs(r.x-cx)<(r.w+w)/2+3&&Math.abs(cy-r.y)<h+3)&&
          !bodies.some(r=>Math.hypot(Math.max(0,Math.abs(r.x-cx)-w/2),Math.max(0,Math.abs(r.y-cy)-h/2))<r.r+3)
        const dir=x<width/2?-1:1
        const v=target.scale.x*zoom+(tiny?17:19)
        const u=target.scale.x*zoom+w/2+6
        const choices=[[0,v],[0,-v],[u*dir,0],[-u*dir,0]]
        for(let i=0;i<5;i++){
          for(const side of [dir,-dir])for(const edge of [1,-1]){
            choices.push([side*u*.8,edge*(v+13*i)],[side*(u+i*14),edge*(v+i*5)],[0,edge*(v+25*(i+1))])
          }
        }
        const place=choices.find(([dx,dy])=>free(x+dx,y+dy))
        if(place){tx=x+place[0];ty=y+place[1]}
      }
      if(overlap(ty)){
        const steps=[1,-1,2,-2,3,-3]
        const options=steps.map(i=>ty+i*(h+4))
        ty=options.find(v=>v>h/2&&v<height-h/2&&!overlap(v))??ty
      }
      placed.push({x:tx,y:ty,w})
      const left=tx-w/2,top=ty-h/2
      el.style.transform='translate('+left.toFixed(2)+'px,'+top.toFixed(2)+'px)'
      const connector=section==='engine'||(section==='solar'&&Math.hypot(tx-x,ty-y)>oy+4)
      el.classList.toggle('leader',connector)
      if(!connector)continue
      const dx=x-left,dy=y-top
      line.setAttribute('x1',w/2);line.setAttribute('y1',h/2)
      line.setAttribute('x2',dx);line.setAttribute('y2',dy)
      dot.setAttribute('cx',dx);dot.setAttribute('cy',dy)
    }
  }

  // A close-up can replay a shorter segment of the whole animation.
  function changeView(next,whole){
    const from=wholeModel?'':focus
    const to=whole?'':next
    if(from!==to)time=world.timeForView?.(time,from,to)??time
    focus=next
    wholeModel=whole
    updateWholeButton()
  }
  function select(next){
    detailCamera=null
    if(next&&!focus)before=cam
    cam=(!next&&before)?before:initial()
    if(!next)before=null
    if(next!==focus)time=world.timeForArticle?.(time,focus,next)??time
    diagram=next?world.articleDiagram?.($('#article'),next,(restart,position=0)=>{
      if(restart){playing=false;last=0;time=position;reframeSelection()}
      buttons()
    },({yaw,pitch,zoom=1,center})=>{
      // Compare the same instant from a different angle, even mid-step.
      const pose=world.view(next,aspect)
      cam={...initial(),yaw:yaw-pose.yaw,pitch:pitch-pose.pitch,zoom,center}
      // A custom orbit center belongs to this article. Keep the same
      // camera object so later orbit, zoom and pan adjustments survive.
      detailCamera=center?cam:null
      playing=false
      last=0
      buttons()
    },()=>cam.center):null
    hovering=false
    changeView(next,!!next&&$('#article').classList.contains('guided')&&
      ['prism/spectrum','neuron/axon','eclipse/moon'].includes(section+'/'+next))
    labels.hidden=!show||!!focus
    buttons()
    size()
  }
  function updateWholeButton(){
    if(!wholeModel&&detailCamera)cam=detailCamera
    if(world.statusInWhole){
      $('#step').hidden=!!focus&&!wholeModel&&!world.stepInArticle?.(focus)
      if(focus&&!wholeModel)$('#article .latin').textContent=A[focus].subtitle
    }
    locatorText=''
    locator.select('')
    const text=wholeModel?ui.discover.closeup:ui.discover.whole
    $('#home').innerHTML=icon(wholeModel?'Focus':'Layers')+'<span>'+text+'</span>'
  }
  function zoomAtMarker(factor){
    if(diagram?.locatorNumber){
      cam.trackedNumber=null
      zoomBy(factor)
      if(cam.zoom<=1)cam.x=cam.y=0
    }else zoomBy(factor,...locator.zoomOrigin(width/2,height/2))
  }
  function toggleWhole(){
    cam=initial()
    changeView(focus,!wholeModel)
    buttons()
  }
  function pick(e){
    if(focus&&(!diagram?.pickButton||wholeModel&&!diagram.pickInWhole))return ''
    const box=space.getBoundingClientRect()
    // Point targets use a screen-space allowance independent of zoom.
    if(focus)ray.params.Points.threshold=(e.pointerType==='touch'?9:2)/zoom
    mouse.set((e.clientX-box.left)*2/width-1,1-(e.clientY-box.top)*2/height)
    ray.setFromCamera(mouse,camera)
    return focus?diagram.pickButton(ray):hitTarget(ray)
  }
  function buttons(){
    $('#zin').disabled=cam.zoom>=6
    $('#zout').disabled=cam.zoom<=.5
    const text=playing?ui.pause:ui.play
    $('#spin').innerHTML=icon(playing?'Pause':'Play')+'<span>'+text+'</span>'
    $('#spin').setAttribute('aria-label',text)
    setPressed($('#spin'),playing)
    request()
  }
  function zoomBy(factor,x=0,y=0,panX=0,panY=0){
    const old=cam.zoom
    cam.zoom=clamp(cam.zoom*factor,.5,6)
    cam.x=(cam.x-x)*cam.zoom/old+x+panX
    cam.y=(cam.y-y)*cam.zoom/old+y+panY
    constrain()
    buttons()
  }
  function reframeSelection(){
    // A prior drag or off-center pinch can move the selected claw outside
    // the canvas. Reapply its framing only for an explicit choice or Step.
    if(cam.center&&diagram?.frameCenter)cam.x=cam.y=0
  }
  function constrain(){
    cam.x=clamp(cam.x,-width*.45*cam.zoom,width*.45*cam.zoom)
    cam.y=clamp(cam.y,-height*.45*cam.zoom,height*.45*cam.zoom)
    const pitch=world.view(wholeModel?'':focus,aspect).pitch
    cam.pitch=clamp(cam.pitch,-1.54-pitch,1.54-pitch)
    request()
  }
  const points=new Map()
  let start,tapLabel,drag=false
  space.addEventListener('pointerdown',e=>{
    const label=e.target.closest('.marker')
    if(e.button===2||(label&&e.pointerType!=='touch'))return
    e.preventDefault()
    // A touch on a label may start a pinch. Only activate it after a single tap.
    space.setPointerCapture(e.pointerId)
    if(points.size>=2)return
    tapLabel=label
    points.set(e.pointerId,e)
    start=e;drag=points.size>1;space.classList.add('drag')
  })
  let previousHover=0
  space.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId)){
      if(e.pointerType==='mouse'&&performance.now()-previousHover>55){
        previousHover=performance.now()
        space.classList.toggle('hot',!!pick(e))
      }
      return
    }
    if(!drag&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<(tapLabel?8:4))return
    drag=true
    const old=points.get(e.pointerId),dx=e.clientX-old.clientX,dy=e.clientY-old.clientY
    points.set(e.pointerId,e)
    if(points.size>1){
      const other=[...points.values()].find(p=>p.pointerId!==e.pointerId)
      const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
      // Anchor the previous midpoint in viewer coordinates, then follow both fingers.
      const box=space.getBoundingClientRect()
      const x=(old.clientX+other.clientX-width)/2-box.left
      const y=(old.clientY+other.clientY-height)/2-box.top
      zoomBy(Math.max(4,dist(e))/Math.max(4,dist(old)),x,y,dx/2,dy/2)
      return
    }else if(e.shiftKey||e.buttons===4){cam.x+=dx;cam.y+=dy}
    else{cam.yaw-=dx*.009;cam.pitch+=dy*.008}
    constrain()
  })
  function release(e){
    if(!points.delete(e.pointerId)||points.size)return
    space.classList.remove('drag')
    if(!drag&&e.type==='pointerup'){
      if(tapLabel)return tapLabel.click()
      const target=pick(e)
      if(!target)return
      if(focus)target.click()
      else openPart(target)
    }
  }
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])space.addEventListener(evt,release)
  space.addEventListener('wheel',e=>{
    e.preventDefault()
    const box=space.getBoundingClientRect()
    zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode?14:1),-180,180)*.002),e.clientX-box.left-width/2,e.clientY-box.top-height/2)
  },{passive:false})
  $('#zin').onclick=()=>zoomAtMarker(1.28)
  $('#zout').onclick=()=>zoomAtMarker(1/1.28)
  // Discrete visualizations can expose a single-step playhead.
  if(Number.isFinite(world.interval)&&world.interval>0){
    const step=document.createElement('button')
    step.id='step'
    step.title=step.ariaLabel=ui.discover.advance
    step.innerHTML=icon('Step')+'<span>'+ui.discover.step+'</span>'
    $('#spin').after(step)
    step.onclick=()=>{
      reframeSelection()
      playing=false
      last=0
      time=diagram?.nextStep?.(time)??world.nextStep?.(time,wholeModel?'':focus,focus)??
        (Math.floor(time/world.interval+1e-6)+1.0000001)*world.interval
      buttons()
    }
  }
  $('#spin').onclick=()=>{playing=!playing;last=0;buttons()}
  $('#tags').onclick=()=>{
    show=!show
    setPressed($('#tags'),show)
    labels.hidden=!show
    request()
  }
  $('#reset').onclick=()=>{
    if(!wholeModel)detailCamera=null
    cam=initial()
    if(!world.keepTimeOnReset)time=0
    buttons()
  }
  function keyboard(e){
    if(e.key==='0')$('#reset').click()
    if(e.key==='Escape'&&playing)$('#spin').click()
    if(['+','=','-','_'].includes(e.key))zoomAtMarker(['+','='].includes(e.key)?1.2:1/1.2)
    if(e.key.startsWith('Arrow')&&!e.target.closest('#article')){
      e.preventDefault()
      if(e.key==='ArrowLeft')cam.yaw+=.13
      if(e.key==='ArrowRight')cam.yaw-=.13
      if(e.key==='ArrowUp')cam.pitch+=.11
      if(e.key==='ArrowDown')cam.pitch-=.11
      constrain()
    }
  }
  reducedMotion.addEventListener('change',event=>{
    if(event.matches&&playing)$('#spin').click()
  })
  dialog.addEventListener('close',()=>{last=0;request()})
  document.addEventListener('visibilitychange',()=>{last=0;request()})
  new ResizeObserver(size).observe(space)
  document.fonts.ready.then(size)
  function pan(dx,dy){
    cam.x+=dx
    cam.y+=dy
    constrain()
  }
  return {select,keyboard,pan,size,toggleWhole}
}

function stars(canvas){
  canvas.hidden=false
  const ctx=canvas.getContext('2d')
  const w=canvas.width=canvas.clientWidth*2,h=canvas.height=canvas.clientHeight*2
  let seed=842
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  for(let i=0;i<w*h/3300;i++){
    const r=.5+rand()**5*1.68
    ctx.fillStyle='rgba(195,218,255,'+(.11+rand()*.68)+')'
    ctx.beginPath()
    ctx.arc(rand()*w,rand()*h,r,0,Math.PI*2)
    ctx.fill()
  }
}
