import {subdivide} from './anatomy-surface.js'
import {jointTarget} from './hinge.js'

// A jaw hinge can reach either side of the screen during a turn.
// Measure only the triangles in this view. The isolated lower jaw
// shares a vertex buffer with parts that are hidden.
export function jawTurnWidth(parts,mid){
  let squared=0
  for(const {vertices:v,indices} of parts){
    for(const index of indices){
      const i=index*7
      squared=Math.max(squared,(v[i]-mid[0])**2+(v[i+2]-mid[2])**2)
    }
  }
  return 2*Math.sqrt(squared)
}

// Approximate joint axis between the condyles of the source mandible.
// Illustrate the combined pivot and glide described by NIDCR (page 2).
// https://www.nidcr.nih.gov/sites/default/files/2022-02/tmj-disorders-archived.pdf
// The teeth mesh contains both arches. Classify whole connected pieces
// by the height of the roots so the crowns stay attached at every angle.
export function jawMask({name,vertices,indices}){
  // Keep full vertex IDs so detailed meshes cannot join the two arches.
  const count=vertices.length/7
  const parent=count>65536?new Uint32Array(count):new Uint16Array(count)
  for(let i=0;i<count;i++)parent[i]=i
  function root(i){
    while(parent[i]!==i){
      parent[i]=parent[parent[i]]
      i=parent[i]
    }
    return i
  }
  for(let i=0;i<indices.length;i+=3){
    const r=root(indices[i])
    parent[root(indices[i+1])]=r
    parent[root(indices[i+2])]=r
  }
  const moving=new Uint8Array(count)
  for(let i=0;i<parent.length;i++){
    const y=vertices[i*7+1]
    if(name==='teeth'?y<1.527:y>1.56)moving[root(i)]=1
  }
  for(let i=0;i<count;i++)moving[i]=moving[root(i)]
  return moving
}

// Approximate joint and chin landmarks in each mesh's own coordinates.
const standard={y:1.578,z:-.007,chinY:1.51,chinZ:.06477}
const female={y:1.586,z:0,chinY:1.51,chinZ:.06126}
export function jawPose(progress,pivot=standard){
  const opening=(1-Math.cos(progress*2*Math.PI))/2
  const glide=opening*opening
  return {angle:.36*opening,y:pivot.y-.004*glide,z:pivot.z+.009*glide}
}

// The source bundles the separate hyoid with the mandible. Keep it
// in body views but exclude it from the static and moving jaw studies.
export function studyJaw(items){
  // Only isolated brain overlays mark the bones with a brain surface key.
  // https://www.ncbi.nlm.nih.gov/books/NBK607450/
  return items.find(d=>d.name==='mandible'&&!d.dynamic&&
    (d.surfaceKey==='brain'||items.length<=3&&!d.cutaway))
}

export function jawSurface(part,mask=jawMask(part)){
  const jaw={...part,key:'mandible',indices:part.indices.filter(i=>mask[i])}
  return subdivide(subdivide(jaw),.000125)
}

export function jawScene(parts){
  const pivot=parts[0]?.referenceGeo?female:standard
  const groups=[]
  const items=parts.flatMap(d=>{
    if(d.name!=='mandible'&&d.name!=='teeth')return d
    let mask=jawMask(d)
    const moved={...d,dynamic:true,min:[-.055,1.46,-.05],max:[.055,1.59,.09]}
    if(d.name==='mandible'){
      moved.paintedBone=true
      moved.style=[1,'5dd6ce',1,0]
      Object.assign(moved,jawSurface(d,mask))
      const refined=new Uint8Array(moved.vertices.length/7).fill(1)
      refined.set(mask)
      mask=refined
    }
    const source=moved.vertices
    moved.rest=source
    moved.vertices=source.slice()
    groups.push({source,vertices:moved.vertices,mask})
    if(d.name==='teeth'){
      // Each connected component belongs to one arch. Keep the upper
      // teeth ivory and tint the moving row a lighter shade of the jaw.
      moved.indices=d.indices.filter(i=>mask[i])
      moved.paintedBone=true
      moved.style=[1,'9efbf1',1,0]
      const upper={...d,dynamic:true,rest:d.vertices,indices:d.indices.filter(i=>!mask[i])}
      return [moved,upper]
    }
    return moved
  })
  return {
    items,
    move(progress){
      const pose=jawPose(progress,pivot)
      const c=Math.cos(pose.angle),s=Math.sin(pose.angle)
      for(const {source,vertices,mask} of groups){
        if(!pose.angle){vertices.set(source);continue}
        for(let i=0;i<source.length;i+=7){
          if(!mask[i/7])continue
          const y=source[i+1]-pivot.y,z=source[i+2]-pivot.z
          vertices[i+1]=pose.y+y*c-z*s
          vertices[i+2]=pose.z+y*s+z*c
          const ny=source[i+4],nz=source[i+5]
          vertices[i+4]=ny*c-nz*s
          vertices[i+5]=ny*s+nz*c
        }
      }
    }
  }
}

const mid=[0,1.595,-.014]
// Keep the height halfway through the glide for the whole cycle.
// The shared depth leaves room for the toolbar in either side view.
const focusJoint=pivot=>jointTarget([0,(pivot.y+jawPose(.5,pivot).y)/2,mid[2]])
const standardTarget=focusJoint(standard),femaleTarget=focusJoint(female)
export const jawMotion={
  guide:jawGuide,name:'jaw',label:'Move jaw',mid,yaw:-1.16,
  target(point,zoom,sex,portraitHeight,cy,baseScale){
    const target=sex==='female'?femaleTarget:standardTarget
    const center=target.call(this,point,zoom)
    // At high zoom the chin leaves the screen. Centre the joint between
    // the 45 px tool row and the 57 px guide bar on short phones.
    if(zoom>1&&portraitHeight<234){
      const shift=(portraitHeight/2-6-cy)*Math.min(1,(zoom-1)/3)
      center[1]+=shift/(baseScale*zoom)
    }
    return center
  },
  scale:(w,h,mobile)=>Math.min(w/.31,h*(mobile?2.52:2.78)),
  // Leave room below the open chin for the guide bar. Use a single
  // framing for both references so the skull stays still during a bite.
  fitChin(y,w,h,barTop,toolsBottom=0){
    const scale=this.scale(w,h,true)
    // In landscape the horizontal zoom controls cross the crown.
    // Keep both references below them throughout the opening cycle.
    if(toolsBottom)y=Math.max(y,toolsBottom+5+.123*scale)
    return Math.min(y,barTop-5-.118*scale)
  },
  keywords:'opening closing mouth chewing',
  steps:[
    {from:0,at:0,turn:'Turn the skull sideways to see the jaw joint.',plain:'Watch the lower jaw move beneath the skull.',text:'The ring marks the joint. The dot tracks the chin.'},
    {from:0.15,at:.25,text:'The chin drops as the jaw pivots and slides forward.'},
    {from:0.38,at:.5,turn:'Turn the skull sideways to see the joint slide.',plain:'The jaw joint slides forward as the mouth opens.',text:'In side view, the joint moves past the dotted ring.'},
    {from:0.56,at:.75,text:'The chin rises as the joints slide back.'},
    {from:1,at:1,text:'The lower teeth moved with the jaw. The upper teeth stayed still.'}
  ]
}

// Follow the front of the chin with the same rotation and glide as the
// lower jaw. The midline landmark is rounded from the two source meshes.
// Sample the midline below the incisor sockets, on the front surface
// of each refined mandible. https://www.ncbi.nlm.nih.gov/mesh/D002680
export function chinAt(progress,sex){
  const pivot=sex==='female'?female:standard
  const pose=jawPose(progress,pivot)
  const y=pivot.chinY-pivot.y,z=pivot.chinZ-pivot.z
  const c=Math.cos(pose.angle),s=Math.sin(pose.angle)
  return [0,pose.y+y*c-z*s,pose.z+y*s+z*c]
}

// Side-view detail in local SVG units. Reflect the entire diagram when
// viewing the other side so both the glide and rotation change direction.
export function jointDetail({angle,y,z},pivot=standard){
  return {x:14-(z-pivot.z)*3200,y:-20+(pivot.y-y)*3200,turn:15-angle*180/Math.PI}
}

// Follow translation alone. The chin also swings about the joint and
// its direction arrow would give the wrong slope for the sliding pivot.
export function glideArrow(progress){
  const before=jointDetail(jawPose(progress-.015))
  const after=jointDetail(jawPose(progress+.015))
  const dx=after.x-before.x,dy=after.y-before.y
  const speed=Math.hypot(dx,dy)
  return {turn:Math.atan2(dy,dx)*180/Math.PI,opacity:Math.min(1,speed/2)}
}

// A short phone still has space beside Guides for the magnified joint.
// Keep the circle below the zoom buttons and its caption clear of the bar.
export function jawInset(w,h,scale,sign,compactLandscape=false){
  // A narrower panel has no room beside Guides. Fit the joint and
  // its caption above the bar, just behind the lower jaw.
  if(compactLandscape&&w>=166&&w<249&&h>=270){
    return {factor:.62,dx:sign>0?w-33:33,dy:h-86,aboveBar:true}
  }
  // Wider split views have enough room beside Guides.
  if(compactLandscape&&w>=249&&w<320&&h>=250){
    return {factor:.7,dx:sign>0?w-37:37,dy:h-54}
  }
  // Short portrait phones put the zoom controls in a single row.
  const compact=compactLandscape?w>=320&&h>=218:w>=300&&h>=175
  const factor=Math.min(1.4,w/420,Math.max(compact ? .7 : 0,h/335))
  const reach=Math.max(compact?110:0,scale*.15)
  const dx=w/2+sign*Math.min(w/2-56*factor,reach)
  return {factor,dx,dy:h-76*factor}
}

// The near joint stays visible after the front of the chin turns
// behind the jaw. Fade the chin dot and its track together after profile.
export function chinOpacity(forward){
  return Math.max(0,Math.min(1,1+3*forward))
}

// Keep each guide tied to a visible landmark. Fade the joint diagram
// and its leader together as the moving ring crosses a viewport edge.
export function guideOpacity(x,y,w,h,padding,fade){
  const margin=Math.min(x,w-x,y,h-y)
  return Math.max(0,Math.min(1,(margin-padding)/fade))
}

// The offset arrow can stay visible after the chin has left the frame.
// Fade the connector with whichever endpoint reaches an edge first.
export function chinTrackOpacity(x,y,shift,w,h){
  return Math.min(guideOpacity(x,y,w,h,0,8),guideOpacity(x+shift,y,w,h,6,12))
}

export function jointRadius(scale,portraitHeight=Infinity){
  // Leave room for the full glide on both sides of the midpoint.
  return Math.max(9,Math.min(.012*scale,portraitHeight/2-56-.002*scale))
}

// Track the near condyle in profile. Fade the marker as the
// camera turns toward the front or back of the skull.
function jawGuide(viewer,sex,setView){
  const pivot=sex==='female'?female:standard
  const chin=t=>chinAt(t,sex)
  const chinPath=Array.from({length:21},(_,i)=>chin(i/40))
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.style.position='absolute'
  svg.innerHTML=`
    <g fill="none" stroke-linecap="round">
      <g stroke-dasharray="1 5">
        <circle stroke="#132738" stroke-width="4"/>
        <circle stroke="#ffda87" stroke-width="2"/>
      </g>
      <circle stroke="#182633" stroke-width="4"/>
      <circle stroke="#ffda87" stroke-width="2"/>
      <g stroke="#83fff5" stroke-linejoin="round">
        <path stroke-width="1.5" stroke-dasharray="2 4" opacity=".6"/>
        <g class="chin-link">
          <path stroke-width="1.5"/>
        </g>
        <path d="M-5 -5L0 0L-5 5M-14 0H0" stroke-width="2.5"/>
      </g>
      <g>
        <path stroke="#ffda87" stroke-dasharray="2 4"/>
        <g>
          <circle r="46" fill="#102338" stroke="#ffda87" stroke-opacity=".65"/>
          <g>
            <path d="M14 -20L3 21" stroke="#95b2c5" stroke-width="2" stroke-dasharray="3 5"/>
            <circle cx="14" cy="-20" r="11" stroke="#ffda87" stroke-width="1.5" stroke-dasharray="2 4"/>
            <path stroke="#ffda87" stroke-width="2.5"/>
            <g>
              <path d="M0 0V42" stroke="#5dd6ce" stroke-width="11"/>
              <path d="M0 10V35" stroke="#143849" stroke-width="2"/>
              <circle r="9" fill="#142839" stroke="#ffda87" stroke-width="3"/>
              <circle r="3" fill="#ffda87"/>
            </g>
            <path d="M-12 0H12M6 -6L12 0L6 6" stroke="#ffda87" stroke-width="3" stroke-linejoin="round"/>
          </g>
          <text y="63" fill="#ffda87" font-size="15" text-anchor="middle">Jaw joint</text>
        </g>
      </g>
    </g>
    <circle class="chin-marker" r="3.5" stroke="#102338" stroke-width="1.5" fill="#83fff5"/>`
  const [group,marker]=svg.children
  const [rest,edge,ring,guide,detail]=group.children
  const [leader,dial]=detail.children
  const diagram=dial.children[1],slide=diagram.lastElementChild
  const [,origin,trail,lever]=diagram.children
  const [path,link,arrow]=guide.children
  const connector=link.firstElementChild
  let trackView
  viewer.append(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{progress,rot,w,h,mobile,compactLandscape}){
      const side=rot[6]
      const opacity=Math.min(1,Math.max(0,(Math.abs(side)-.45)*4))
      group.setAttribute('opacity',opacity)
      // The chin remains visible head-on. Keep the offset path and
      // joint diagram in profile, and hide the dot behind the skull.
      const [cx,cy]=project(chin(progress))
      marker.setAttribute('cx',cx)
      marker.setAttribute('cy',cy)
      const facing=chinOpacity(rot[8])
      marker.setAttribute('opacity',facing*Math.max(opacity,Math.min(1,rot[8]*2)))
      if(opacity<.5||facing<.5)setView?.('turn')
      if(!opacity)return
      const x=Math.sign(side)*.045,pose=jawPose(progress,pivot)
      const radius=jointRadius(scale,mobile&&!compactLandscape?h:undefined)
      const start=project([x,pivot.y,pivot.z]),now=project([x,pose.y,pose.z])
      const sign=Math.sign(side)
      const {factor,dx,dy,aboveBar}=jawInset(w,h,scale,sign,compactLandscape)
      const distance=Math.hypot(dx-now[0],dy-now[1])
      const jointOpacity=guideOpacity(now[0],now[1],w,h,0,radius)
      if(opacity>=.5&&facing>=.5){
        const chinVisible=guideOpacity(cx,cy,w,h,0,5)>=.5
        setView?.(jointOpacity>=.5&&(progress>=jawMotion.steps[1].from||chinVisible)?'profile':'cropped')
      }
      // Above the bar the diagram sits diagonally below the joint.
      // Allow less sideways clearance only while the skull fits at 1×.
      const clearance=scale*(aboveBar?.025:.055)+42*factor
      const fits=aboveBar?scale<=jawMotion.scale(w,h,true):factor>=.7
      const show=jointOpacity>0&&fits&&Math.abs(side)>.78&&distance>radius+52*factor&&
        sign*(dx-now[0])>clearance&&dy>now[1]+38*factor
      detail.setAttribute('display',show?'inline':'none')
      if(show){
        const {x,y,turn}=jointDetail(pose,pivot)
        detail.setAttribute('opacity',jointOpacity)
        // Trace the glide from the resting pivot, behind the solid ring.
        // This remains visible when the arrow stops at the open pause.
        // Reveal the resting outline as the pivot clears it. Keep it
        // behind the moving joint so its dashes never cross the center.
        origin.setAttribute('opacity',Math.min(1,Math.hypot(x-14,y+20)/11))
        trail.setAttribute('d',`M14 -20L${x} ${y}`)
        const glide=glideArrow(progress)
        slide.setAttribute('opacity',glide.opacity)
        slide.setAttribute('transform',`translate(-12 -31) rotate(${glide.turn})`)
        const u=radius/distance
        leader.setAttribute('d',`M${now[0]+(dx-now[0])*u} ${now[1]+(dy-now[1])*u}L${dx} ${dy}`)
        dial.setAttribute('transform',`translate(${dx} ${dy}) scale(${factor})`)
        dial.lastElementChild.setAttribute('font-size',Math.max(14,13/factor))
        diagram.setAttribute('transform',`scale(${sign} 1)`)
        lever.setAttribute('transform',`translate(${x} ${y}) rotate(${turn})`)
      }
      // Shift the entire track into clear space in front of the teeth.
      const shift=-Math.sign(side)*Math.max(34,.045*scale)
      guide.setAttribute('transform',`translate(${shift} 0)`)
      // The track spans the entire opening motion. The resting joint
      // captures pan and framing changes in the orthographic projection.
      const camera=[scale,...rot,...start]
      if(!trackView||camera.some((value,i)=>value!==trackView[i])){
        path.setAttribute('d','M'+chinPath.map(project).join('L'))
        trackView=camera
      }
      // Link the offset track to the actual chin, including at both
      // stationary endpoints where the direction arrow fades away.
      link.setAttribute('transform',`translate(${cx} ${cy})`)
      connector.setAttribute('d',`M0 0H${-shift}`)
      guide.setAttribute('opacity',facing*chinTrackOpacity(cx,cy,shift,w,h))
      const [ax,ay]=project(chin(progress-.015))
      const [bx,by]=project(chin(progress+.015))
      const angle=Math.atan2(by-ay,bx-ax)*180/Math.PI
      // At either reversal the chin is stationary.
      arrow.setAttribute('opacity',Math.min(1,Math.abs(Math.sin(progress*2*Math.PI))*4))
      arrow.setAttribute('transform',`translate(${cx} ${cy}) rotate(${angle})`)
      for(const circle of [...rest.children,edge,ring]){
        const [cx,cy]=circle.parentNode===rest?start:now
        circle.setAttribute('cx',cx)
        circle.setAttribute('cy',cy)
        circle.setAttribute('r',radius)
      }
    }
  }
}
