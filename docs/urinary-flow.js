import {onSeekLimit} from './lesson-slider.js'

// Illustrative paths sampled from the two ureter meshes, in model mm.
// Markers show direction only. The two sides share a teaching clock.
// Follow the center of the connected tube at successive heights, starting
// below the branching region. Keep extra samples around the pelvic bends.
const samples=[
  [
    [38.7,1101,-14.6],[37.4,1100,-14.1],[35.6,1095,-11.9],[33.7,1086,-7.9],
    [32.1,1074,-2.4],[31.3,1062,2.2],[30.1,1032,10.4],[29.8,1009,15.3],
    [29.8,1002,16.1],[30,995,15.3],[30.3,990,13.5],[30.8,982,9.9],
    [31.9,972,3.6],[32.3,969,1.2],[32.9,965,-3],[34.9,951,-20.1],
    [36.2,945,-26.9],[37.9,938,-32.3],[39.6,930,-35.6],[40.5,922,-36.8],
    [40.4,919,-36.9],[39.7,914,-36.5],[38.1,910,-36],[34.4,905,-34.1],
    [29.3,900,-28.9],[26.9,898,-25.9]
  ],
  [
    [-33.8,1085,-5.9],[-30.7,1082,-4.5],[-29.5,1079,-3.2],[-28.6,1074,-1.5],
    [-28.7,1064,0.4],[-31.4,1036,4.1],[-32.1,1025,7.1],[-32.2,1009,12.9],
    [-32,999,14.6],[-31.9,994,14.7],[-32.2,986,13.2],[-32.6,977,6.5],
    [-34,964,-10.3],[-35.7,951,-29.4],[-36.4,946,-34.6],[-36.6,943,-36.2],
    [-37,936,-37.6],[-37.4,927,-37.5],[-36.9,917,-36.1],[-35.5,911,-34.4],
    [-33.3,907,-33],[-29,902,-30.8],[-24.2,899,-29.1],[-17.1,895,-27.4]
  ]
]
// Give adjacent segments a shared tangent at each measured point.
// Use chord lengths because the samples are closer together at bends.
// The markers, trail and close-up camera all follow this same curve.
const chord=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const paths=samples.map(points=>{
  const tangents=points.map((point,i)=>{
    const a=points[i-1],b=points[i+1]
    const before=a&&chord(a,point),after=b&&chord(point,b)
    return point.map((v,k)=>{
      const incoming=a?(v-a[k])/before:0
      const outgoing=b?(b[k]-v)/after:0
      return (incoming+outgoing)/(a&&b?2:1)
    })
  })
  const path=[points[0]]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],span=chord(a,b)
    for(let j=1;j<6;j++){
      const t=j/6,u=1-t
      path.push(a.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)
        +span*t*u*(u*tangents[i-1][k]-t*tangents[i][k])))
    }
    path.push(b)
  }
  return path
})
// Advance by distance along the tube so bends do not speed up the dots.
const distances=paths.map(path=>{
  const lengths=[0]
  for(let i=1;i<path.length;i++){
    lengths.push(lengths[i-1]+chord(path[i-1],path[i]))
  }
  return lengths
})
export function urinePoint(side,progress){
  const path=paths[side],lengths=distances[side]
  const distance=lengths.at(-1)*progress
  let i=1
  while(i<path.length-1&&lengths[i]<distance)i++
  const t=(distance-lengths[i-1])/(lengths[i]-lengths[i-1])
  return path[i-1].map((x,k)=>(x+t*(path[i][k]-x))/1000)
}

// The two ureters have different lengths and heights. Anchor the
// close-up halfway between the markers, even after rotating the model.
function markerCentre(progress,project){
  const [a,b]=paths.map((_,side)=>project(urinePoint(side,progress)))
  return [(a[0]+b[0])/2,(a[1]+b[1])/2]
}
// At the widest bend the two paths are about 78 mm apart. Leave room
// for arrowheads on both sides and the vertical tools on narrow screens.
export function urineZoomLimit(width,baseScale,topTools){
  const available=width-(topTools?0:52)-32
  return Math.max(1,Math.min(6,available/(.08*baseScale)))
}
// A partial step at the panel limit changes the zoom sequence. Stop at
// the original framing before a further press shrinks the whole trace.
export function urineZoomStep(zoom,factor,limit){
  const next=zoom*factor
  if(factor>1)return Math.min(next,Math.max(zoom,limit))
  if(zoom>1&&next<1)return 1
  return Math.max(.5,next)
}
export function urineZoomOrigin(progress,project,{w,h,zoom},nextZoom){
  const [x,y]=markerCentre(progress,project)
  if(x<0||x>w||y<0||y>h)return []
  if(!nextZoom||nextZoom===zoom)return [x,y]
  // On portrait phones, separate the dots from Overview as they move
  // apart. Scale their vertical distance from the centre by 1 / zoom.
  // Solve for the zoom origin so reversing the button press restores it.
  const ratio=Math.max(1,zoom)/Math.max(1,nextZoom)
  const shift=(y-h*.53)*(ratio-1)
  // Leave a small gutter for the right-hand zoom buttons when the
  // higher kidney is on that side. Undo the offset when zooming out.
  const gutter=z=>10*(1-1/Math.max(1,z))
  const delta=1-nextZoom/zoom
  return [x+(gutter(zoom)-gutter(nextZoom))/delta,y+shift/delta]
}

// A close-up of the bladder can leave both starting markers off screen.
// Keep the current framing when both kidneys are already in view.
export function urineStartFits(project,{w,h,mobile,topTools}){
  return paths.every((_,side)=>{
    const [x,y]=project(urinePoint(side,0))
    // Leave the starting dots clear of Overview and the zoom toolbar.
    if(mobile&&(topTools?y<58:(x<132&&y<58)||(x>w-60&&y<136)))return false
    return x>=10&&x<=w-10&&y>=10&&y<=h-10
  })
}

// Match the vertical framing used by button zoom throughout playback.
export function urinePan(from,to,project,zoom,portrait=false){
  if(zoom<=1||from===to)return [0,0]
  const a=markerCentre(from,project),b=markerCentre(to,project)
  return a.map((x,i)=>(x-b[i])*(1-1/(portrait&&i===1?zoom*zoom:zoom)))
}

// Keep every bend already passed, even when seeking or rotating while paused.
const metres=paths.map(path=>path.map(point=>point.map(x=>x/1000)))
export function urineTrail(side,progress){
  if(progress<=0)return []
  const lengths=distances[side],distance=lengths.at(-1)*progress
  const stop=lengths.findIndex(length=>length>=distance)
  return [...metres[side].slice(0,stop),urinePoint(side,progress)]
}

// For a fixed camera only the tip moves. Append each bend once, then
// rebuild the prefix if the camera moves or we scrub behind a bend.
export function projectedUrineTrail(side){
  const lengths=distances[side],points=metres[side]
  let previousCamera,count=0,prefix='M'
  return (progress,project,camera,tip)=>{
    const distance=lengths.at(-1)*progress
    if(camera!==previousCamera||lengths[count-1]>=distance){
      previousCamera=camera
      count=0
      prefix='M'
    }
    while(lengths[count]<distance)prefix+=project(points[count++])+'L'
    return prefix+tip
  }
}

// Sample both sides of the marker to follow the bend even after rotation.
// Use a dot at the endpoints or when looking straight down the tube.
export function urineDirection(side,progress,project){
  if(progress<=0||progress>=1)return null
  const [x,y]=project(urinePoint(side,Math.max(0,progress-.035)))
  const [u,v]=project(urinePoint(side,Math.min(1,progress+.035)))
  return Math.hypot(u-x,v-y)<1?null:Math.atan2(x-u,v-y)
}

// Leave a gap between the two arrowheads where the tubes converge.
// Keep their centers on the actual paths, even in a foreshortened view.
export function urineArrowScale([x,y],[u,v]){
  return Math.max(.65,Math.min(1,Math.hypot(x-u,y-v)/20))
}

// A contraction travels behind each bolus. The chevrons are schematic.
// https://pmc.ncbi.nlm.nih.gov/articles/pmid/24742475/
export function urineSqueeze(side,progress,project,scale){
  const distance=distances[side].at(-1)*scale/1000
  const spacing=18
  let t=progress-spacing/distance
  if(t<=0||progress>=1)return null
  const [a,b]=project(urinePoint(side,progress))
  let [x,y]=project(urinePoint(side,t))
  // A bend into the screen foreshortens the gap. Follow the tube a
  // little farther back without crossing the start of the trail.
  const gap=Math.hypot(x-a,y-b)
  if(gap<spacing){
    t=Math.max(0,progress-Math.min(1.5,spacing/gap)*spacing/distance)
    ;[x,y]=project(urinePoint(side,t))
  }
  const [u,v]=project(urinePoint(1-side,t))
  // Shrink the paired chevrons before fading them. On a short phone
  // the tubes can be only 17 pixels apart at the halfway stop.
  const angle=urineDirection(side,t,project)
  if(angle===null)return null
  // Measure across the tube. A height difference alone does not
  // separate the arrows when the paths line up in a side view.
  const separation=Math.abs((x-u)*Math.cos(angle)+(y-v)*Math.sin(angle))
  const size=Math.max(.7,Math.min(1,separation/22))
  const opacity=Math.min(1,t*distance/6,(1-progress)*distance/6,
    (Math.hypot(x-a,y-b)-12)/4,(separation-13)/4)
  return opacity>0?{x,y,angle,opacity,size}:null
}

// Seek by distance so every slider movement advances the dots.
// The initial explanation plays only when starting from the kidneys.
export function urineTime(percent){
  return percent===0?0:3000+50*percent
}
const stops=[0,50,100].map(urineTime)
export function urineFrame(ms){
  const stage=ms<3000?0:ms<8000?1:2
  return {stage,progress:Math.max(0,Math.min(1,(ms-3000)/5000))}
}

export function urineStep(ms,direction){
  const index=urineFrame(ms).stage
  return stops[(index+direction+stops.length)%stops.length]
}

// Reserve the endpoints for the kidney and bladder captions in shared links.
export function urinePercent(ms){
  if(ms<3000)return 0
  if(ms>=8000)return 100
  return Math.max(1,Math.floor((ms-3000)/50))
}

// In body hides the markers. Keep the paused distance for the return
// to the close-up, distinguishing a still study from a trace at 0%.
export function urinaryBodySuffix(sex,bookmark){
  return '@body-'+sex+'-urinary'+(bookmark?'-'+urinePercent(bookmark.time):'')
}
export function sharedUrinaryBody(hash,key){
  if(key!=='kidneys'&&key!=='bladder')return
  const match=/^#(kidneys|bladder)@body-(female|male)-urinary(?:-(100|[1-9]?\d))?$/.exec(hash)
  if(!match||match[1]!==key)return
  return {sex:match[2],bookmark:match[3]===undefined?null:{time:urineTime(Number(match[3]))}}
}

// Point to one example on the side opposite the zoom controls. The
// ureter landmark stays at mid-length until a close-up crops it.
const landmarks=[
  [[.063,1.108,-.02],[-.061,1.094,-.012]],
  [urinePoint(0,.5),urinePoint(1,.5)],
  [[0,.887,.013]]
]
export function urineLabel(stage,project,{w,h,scale,rot,left,topTools}){
  if(Math.abs(rot[8])<.8||Math.abs(rot[7])>.4)return null
  const sign=left?-1:1
  const points=landmarks[stage].map(project)
  const side=points.length===2&&sign*(points[1][0]-points[0][0])>0?1:0
  let [x,y]=points[side]
  // Landscape phones can have a horizontal zoom bar above right-hand
  // labels. Use the same clear row as the portrait Overview button.
  const ty=Math.max(left||topTools?68:20,Math.min(h-66,y))
  if(stage===1&&ty!==y){
    // Intersect the projected tube with the nearest clear label row.
    // Extending a leader to the cropped midpoint can cross Overview.
    const path=metres[side]
    let [a,b]=project(path[0]),found=false
    for(let i=1;i<path.length;i++){
      const [u,v]=project(path[i])
      if(b<=ty&&ty<=v&&v>b){
        x=a+(u-a)*(ty-b)/(v-b)
        y=ty
        found=true
        break
      }
      a=u;b=v
    }
    if(!found)return null
  }
  const room=left?x:w-x
  const clearance=stage===1?16:.041*scale
  if(room>w||y<12||y>h-48)return null
  // In a narrow landscape pane the short Kidney and Ureter names
  // need less space than Bladder. Drop the kidney label below its
  // outer edge when the line would otherwise end inside the organ.
  const narrow=!left&&w<185
  const reserve=narrow?(stage===2?55:48):!left&&w<240&&stage!==2?59:69
  if(room<clearance+reserve){
    const row=y+.065*scale+15
    if(stage===0&&reserve<=59&&room>=reserve&&row<=h-66)
      return {x,y,tx:w-reserve,ty:row}
    return null
  }
  const tx=x+sign*Math.min(room-reserve,clearance+Math.max(26,.04*scale))
  return {x,y,tx,ty}
}

// Schematic cutaway beside the ureter name. The same distance slider
// moves the fluid and the narrowing behind it in either direction.
// https://pubmed.ncbi.nlm.nih.gov/2779185/
export function ureterWave(progress){
  const y=-14+36*progress,pinch=y-13
  const wall=[]
  for(let v=-32;v<=32;v+=2){
    const width=8-6*Math.exp(-(((v-pinch)/6)**2))+2*Math.exp(-(((v-y)/8)**2))
    wall.push([Math.round(width*100)/100,v])
  }
  return {wall,y,pinch,opacity:Math.min(1,progress*10,(1-progress)*10)}
}

// Use the free space beneath the name. Reserve room for both squeeze
// arrows and keep the whole cutaway above the lower controls.
export function ureterInset(tag,left,{w,h,zoom,mobile,barTop=h}){
  if(zoom>1)return null
  const x=tag.tx+(left?-28:28),top=tag.ty+16
  const bottom=Math.min(h-(left?58:mobile?44:8),barTop-6)
  const scale=Math.min(mobile?1.25:1.6,(bottom-top)/66,(Math.min(x,w-x)-2)/16)
  const below=scale>=.75?{x,y:top+33*scale,scale}:null
  // On short portrait phones the cutaway fits beside the word Ureter.
  // Keep it below Overview and leave room for both contraction arrows.
  if(scale>=1||!left||!mobile||tag.ty>bottom)return below
  const start=55,space=tag.tx-56
  const beside=Math.min(1.25,(bottom-start)/66,(space-4)/32)
  if(beside<.75||beside<=scale)return below
  return {x:space-16*beside,y:start+33*beside,scale:beside}
}

function waveGuide(guide){
  const group=document.createElementNS(guide.namespaceURI,'g')
  group.innerHTML='<path fill="#102338"/><path stroke="#f3bb85" stroke-width="3" fill="none"/>'+
    '<ellipse rx="5" ry="7" fill="#ffce53" stroke="white"/>'+
    '<path d="M-15 -4L-6 0L-15 4ZM15 -4L6 0L15 4Z" fill="#75fff2" stroke="#102030"/>'
  const [inside,edges,drop,arrows]=group.children
  guide.append(group)
  let drawn
  return (tag,progress,left,view)=>{
    const inset=progress>0&&progress<1&&ureterInset(tag,left,view)
    const display=inset?'inline':'none'
    if(group.getAttribute('display')!==display)group.setAttribute('display',display)
    if(!inset)return
    const {x,y:cy,scale}=inset
    const transform='translate('+x+' '+cy+') scale('+scale+')'
    if(group.getAttribute('transform')!==transform)group.setAttribute('transform',transform)
    // Rotation can move the cutaway while the contraction stays paused.
    if(progress===drawn)return
    drawn=progress
    const {wall,y,pinch,opacity}=ureterWave(progress)
    const right=wall.join('L'),other=wall.reverse().map(([u,v])=>[-u,v]).join('L')
    group.setAttribute('opacity',opacity)
    inside.setAttribute('d','M'+right+'L'+other+'Z')
    edges.setAttribute('d','M'+right+'M'+other)
    drop.setAttribute('cy',y)
    arrows.setAttribute('transform','translate(0 '+pinch+')')
  }
}

export function urinaryFlow(group,viewer,ui,icon,request,viewport,pan,fit,syncLessonKeys){
  const box=document.createElement('section')
  box.className='urine-flow'
  // Add playback controls to the left so Step stays under the finger.
  box.innerHTML='<div><button aria-label="End urine flow demonstration">'+icon('X')+'</button>'+
    '<button data-lesson-play class="urine-play"></button>'+
    '<button data-lesson-back aria-label="Previous urine flow step">'+icon('ChevronLeft')+'</button>'+
    '<button data-lesson-step aria-label="Next urine flow step">'+icon('Step')+ui.discover.step+'</button>'+
    '</div>'+
    '<div class="urine-path">'+ui.kidneyStart+'<input type="range" min="0" max="100" value="0" list="urineStops" aria-label="'+ui.urinePosition+'">'+
    '<datalist id="urineStops">'+stops.map(ms=>'<option value="'+urinePercent(ms)+'"></option>').join('')+'</datalist>'+ui.bladderEnd+'</div><p></p>'
  group.before(box)
  const lead=group.closest('#article').querySelector('.lead')
  const summary=lead.textContent
  function hint(text){
    if(lead.textContent!==text)lead.textContent=text
  }
  const [end,play,back,step]=box.querySelectorAll('button'),note=box.lastElementChild
  const slider=box.querySelector('input')
  const guide=document.createElementNS('http://www.w3.org/2000/svg','svg')
  guide.classList.add('urine-guide')
  guide.setAttribute('aria-hidden','true')
  guide.setAttribute('display','none')
  guide.innerHTML='<line stroke="currentColor" stroke-width="1.5"/><text fill="currentColor" dy="5"/>'
  const [line,label]=guide.children
  const wave=waveGuide(guide)
  // The organ covers the inner end of the leader.
  viewer.prepend(guide)
  // Draw the travelled route above the model but below the moving markers.
  const trail=guide.cloneNode(false)
  trail.classList.add('urine-trail')
  trail.innerHTML='<path fill="none" stroke="#ffe47c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'.repeat(paths.length)
  const traces=paths.map((_,i)=>projectedUrineTrail(i))
  const squeezes=paths.map(()=>{
    const mark=document.createElementNS(guide.namespaceURI,'path')
    mark.setAttribute('d','M-9 -4L-3 0L-9 4ZM9 -4L3 0L9 4Z')
    mark.setAttribute('fill','#75fff2')
    mark.setAttribute('stroke','#102030')
    mark.setAttribute('class','ureter-squeeze')
    trail.append(mark)
    return mark
  })
  viewer.append(trail)
  const landscape=matchMedia('(max-width:760px) and (orientation:landscape) and (max-height:510px)')
  const dots=paths.map(()=>{
    const dot=document.createElement('i')
    dot.className='urine-dot'
    dot.innerHTML='<svg viewBox="0 0 18 20"><path d="M6 2h6v8l5-2-8 10L1 8l5 2Z"/></svg>'
    dot.hidden=true
    dot.setAttribute('aria-hidden','true')
    viewer.append(dot)
    return dot
  })
  let elapsed=0,playing=false,active=false,last,lastProgress
  function position(){
    return urinePercent(elapsed)
  }
  // The focused slider already reads the stage and its full caption.
  function syncCaption(){
    const live=playing||document.activeElement===slider?'off':'polite'
    if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
  }
  slider.onfocus=slider.onblur=syncCaption
  // Shared links and manual steps can arrive before the first 3D frame.
  function syncStage(stage){
    const percent=position()
    if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
    hint(ui.urineHints[stage])
    const text=ui.urineStages[stage]
    const description=percent+'%. '+text
    if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
    if(note.textContent!==text)note.textContent=text
  }
  function controls(){
    last=undefined
    const label=!active?ui.traceUrine:playing?ui.pause:elapsed===8000?ui.replayUrine:ui.resumeUrine
    if(play.textContent!==label)play.innerHTML=icon(playing?'Pause':'Play')+label
    // The trace can open or close without rebuilding the article.
    const changed=back.hidden===active
    slider.parentElement.hidden=note.hidden=end.hidden=back.hidden=!active
    if(!active)hint(summary)
    if(changed)syncLessonKeys()
    syncCaption()
    if(active)syncStage(urineFrame(elapsed).stage)
    request()
  }
  slider.onpointerdown=()=>{
    if(playing){playing=false;controls()}
  }
  onSeekLimit(slider,slider.onpointerdown)
  slider.oninput=()=>{
    elapsed=urineTime(slider.valueAsNumber)
    playing=false
    controls()
  }
  play.onclick=()=>{
    if(elapsed===8000)elapsed=0
    active=true
    playing=!playing
    controls()
  }
  back.onclick=()=>move(-1)
  step.onclick=()=>move(1)
  function move(direction){
    elapsed=active?urineStep(elapsed,direction):0
    active=true
    playing=false
    controls()
  }
  end.onclick=()=>{
    elapsed=0
    active=playing=false
    // Leave the close-up with the entire route visible at the chosen angle.
    fit()
    controls()
    play.focus()
  }
  controls()
  return {
    zoomLimit(){
      if(!active||!landscape.matches)return 6
      const {w,scale,zoom,topTools}=viewport()
      return urineZoomLimit(w,scale/zoom,topTools)
    },
    zoomOrigin(project,nextZoom){
      // During playback the next pan starts at the last displayed markers.
      if(!active)return []
      const view=viewport()
      const origin=urineZoomOrigin(urineFrame(elapsed).progress,project,view,
        view.mobile&&!landscape.matches?nextZoom:undefined)
      if(origin.length&&landscape.matches&&!view.topTools&&view.zoom!==nextZoom){
        // Move into the clear lane beside the tools. Undo the same
        // translation when zooming out, including a partial final step.
        const offset=z=>26*Math.min(1,Math.max(0,z-1))
        origin[0]+=(offset(nextZoom)-offset(view.zoom))/(1-nextZoom/view.zoom)
      }
      return origin
    },
    get position(){return active?{percent:position(),suffix:'-flow'}:{suffix:'urinary'}},
    // A local return can preserve time within the initial three-second hold.
    // Shared links continue to use a rounded distance along the ureters.
    get bookmark(){return active?{time:elapsed}:null},
    restore({percent=0,still=false,time=urineTime(percent)}){
      elapsed=time
      active=!still
      playing=false
      controls()
    },
    start(paused){
      elapsed=0
      active=true
      playing=!paused
      controls()
      play.focus({preventScroll:true})
    },
    remove(){hint(summary);guide.remove();trail.remove();box.remove();dots.forEach(dot=>dot.remove())},
    pause(){if(playing){playing=false;controls()}},
    draw(time,running,project,camera){
      if(playing&&running&&last!==undefined)elapsed=Math.min(8000,elapsed+Math.min(180,time-last))
      if(playing&&elapsed===8000){playing=false;controls()}
      last=playing&&running?time:undefined
      if(playing&&running)request()
      const {stage,progress}=urineFrame(elapsed)
      if(active&&lastProgress!==undefined&&progress!==lastProgress){
        const view=viewport()
        const [dx,dy]=urinePan(lastProgress,progress,project,view.zoom,view.mobile&&!landscape.matches)
        if(dx||dy)pan(dx,dy)
      }
      if(active&&progress===0&&(lastProgress===undefined||lastProgress===1)&&
         !urineStartFits(project,viewport()))fit()
      lastProgress=active?progress:undefined
      if(active)syncStage(stage)
      const view=viewport()
      const left=view.mobile&&!landscape.matches
      const tag=active&&urineLabel(stage,project,{...view,left})
      guide.setAttribute('display',tag?'inline':'none')
      if(tag){
        const {x,y,tx,ty}=tag
        label.style.fontSize=!left&&view.w<185?'12px':''
        wave(tag,progress,left,view)
        const name=ui.urineLabels[stage]
        if(label.textContent!==name)label.textContent=name
        label.setAttribute('text-anchor',left?'end':'start')
        label.setAttribute('x',tx+(left?-6:6))
        label.setAttribute('y',ty)
        line.setAttribute('x1',tx)
        line.setAttribute('y1',ty)
        line.setAttribute('x2',x)
        line.setAttribute('y2',y)
      }
      trail.setAttribute('display',active&&progress>0?'inline':'none')
      const centers=active&&paths.map((_,i)=>project(urinePoint(i,progress)))
      const arrowScale=active&&urineArrowScale(...centers)
      dots.forEach((dot,i)=>{
        dot.hidden=!active
        if(!active)return
        const [x,y]=centers[i]
        if(progress>0){
          trail.children[i].setAttribute('d',traces[i](progress,project,camera,centers[i]))
        }
        const pinch=urineSqueeze(i,progress,project,view.scale)
        const mark=squeezes[i]
        mark.setAttribute('opacity',pinch?.opacity??0)
        if(pinch)mark.setAttribute('transform','translate('+pinch.x+' '+pinch.y+') rotate('+pinch.angle*180/Math.PI+') scale('+pinch.size+')')
        const angle=urineDirection(i,progress,project)
        dot.classList.toggle('directed',angle!==null)
        dot.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+(angle??0)+'rad) scale('+(angle===null?1:arrowScale)+')'
      })
    }
  }
}
