import * as T from '../lib/three.module.min.js'
import {onSeekLimit} from '../lesson-slider.js'

// Anatomical cutaway. The visual axis follows +X, with the front of the
// eye on the left. The exposed meridian is a plane through z = 0.
const {PI,sin,cos}=Math
const pt=p=>new T.Vector3(...p)
const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
function add(g,geo,color,opt={}){
  const paint=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.38,...opt})
  const obj=new T.Mesh(geo,paint)
  g.add(obj)
  return obj
}
function ellipsoid(g,c,r,color,opt){
  const o=add(g,new T.SphereGeometry(1,32,22),color,opt)
  o.position.set(...c)
  o.scale.set(...r)
  return o
}
function tube(g,c,r,color,n=28,opt){
  const path=new T.CatmullRomCurve3(c.map(pt))
  return add(g,new T.TubeGeometry(path,n,r,7),color,opt)
}
function surface(g,nu,nv,at,color,opt){
  const p=[],index=[]
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
    p.push(...at(i/nu,j/nv))
    const a=i*(nv+1)+j,b=a+nv+1
    if(i<nu&&j<nv)index.push(a,a+1,b,a+1,b+1,b)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return add(g,geo,color,opt)
}

// Slow the journey down and hold each landmark for a closer look.
// The three rays arrive together even though their lengths differ.
const interval=1.6
const progress=t=>t/interval+1e-9
const status=t=>Math.floor(progress(t))%7
const nerveStage=t=>Math.floor(progress(t))%3

// Skip the reading holds when dragging. The three Step positions sit
// at the start, midpoint and end of the lesson slider.
const travel=t=>Math.max(0,(progress(t)%1-.45)/.55)
// Ease the signal into and out of each reading hold. The light rays
// keep their own timing. Reserve 50 and 100 for the new captions.
const transmitting=t=>status(t)>4||status(t)===4&&travel(t)>0
const signalTravel=t=>(1-cos(PI*travel(t)))/2
export function signalPercent(t){
  const stage=nerveStage(t)
  return stage===2?100:50*stage+Math.min(49,Math.round(50*signalTravel(t)))
}
export function seekSignal(percent){
  const step=percent/50
  if(Number.isInteger(step))return step*interval
  const start=Math.floor(step)
  // Invert the playback curve so dragging still positions the ring
  // directly and resuming from a paused comparison never jumps.
  const u=Math.acos(1-2*(step-start))/PI
  return (start+.45+.55*u)*interval
}

// The isolated nerve repeats only the last three stops. Preserve the
// fraction between stops when switching views during playback.
function signalTime(t,from,to){
  if(from==='nerve'&&to==='nerve')return t
  const fraction=Math.max(0,t/interval-Math.floor(progress(t)))
  if(from==='nerve')return (4+nerveStage(t)+fraction)*interval
  if(to==='nerve')return Math.max(0,status(t)-4+fraction)*interval
  return t
}

// Alternate a still comparison with a gradual response to the new setting.
function comparisonPhase(t){
  const phase=progress(t)%4
  const u=Math.max(0,phase%2-1)
  const change=u*u*(3-2*u)
  return {index:phase>=1&&phase<3?1:0,amount:phase<2?change:1-change}
}

// Move the rim, disk and radial fibers together. Retain the outer attachment
// and the curved profile. Always start from the original mesh to avoid drift.
function aperture(meshes){
  const parts=meshes.map(({geometry})=>{
    // Include the largest displacement in the culling bounds, even if
    // the first frame happens to be the smallest opening.
    geometry.computeBoundingSphere()
    geometry.boundingSphere.radius+=.41
    const {position}=geometry.attributes
    const base=position.array.slice(),delta=new Float32Array(base.length)
    for(let k=0;k<base.length;k+=3){
      const y=base[k+1],z=base[k+2],r=Math.hypot(y,z)
      const weight=T.MathUtils.clamp((1.36-r)/.86,0,1)
      delta[k]=r
      delta[k+1]=weight*y/r
      delta[k+2]=weight*z/r
    }
    return {position,base,delta}
  })
  let previous=0
  return shift=>{
    if(previous===shift)return
    previous=shift
    for(const {position,base,delta} of parts){
      const out=position.array
      if(shift===0)out.set(base)
      else for(let k=0;k<base.length;k+=3){
        const y=base[k+1]+shift*delta[k+1]
        const z=base[k+2]+shift*delta[k+2]
        out[k+1]=y
        out[k+2]=z
        out[k]=base[k]+.095*(y*y+z*z-delta[k]*delta[k])
      }
      position.needsUpdate=true
    }
  }
}

const comparisons={
  iris:{
    label:'Choose lighting and pause',options:['Bright light','Dim light'],
    notes:['The pupil narrows to let in less light.','The pupil widens to let in more light.']
  },
  lens:{
    label:'Choose a distance and pause',options:['Far away','Up close'],
    notes:['Tight fibers pull the lens flatter.','The fibers loosen and the lens rounds.']
  }
}
function articleDiagram(article,id,refresh){
  if(id==='nerve'){
    const label=article.querySelector('.latin')
    const captions=['A signal leaves the retina','It travels along nerve fibers','It heads toward the brain']
    const panel=document.createElement('label')
    panel.className='eye-comparison signal-control'
    // Mark the same three stops reached by Step, including the pause
    // inside the bundle. Percentages describe the lesson, not distance.
    const stops=captions.map((_,i)=>signalPercent(i*interval))
    panel.innerHTML='Retina<input type="range" min="0" max="100" list="optic-stops" aria-label="Optic nerve lesson progress">To brain'+
      '<datalist id="optic-stops">'+stops.map(value=>'<option value="'+value+'"></option>').join('')+'</datalist>'
    label.after(panel)
    const slider=panel.querySelector('input')
    let currentTime=0
    slider.onpointerdown=()=>refresh(true,currentTime)
    slider.oninput=()=>refresh(true,seekSignal(slider.valueAsNumber))
    onSeekLimit(slider,slider.onpointerdown)
    // A blur refresh would replace the Play button contents between
    // pointerdown and click. Restore live captions on the next draw.
    return (time,shown,playing)=>{
      currentTime=time
      if(panel.hidden!==!shown)panel.hidden=!shown
      panel.toggleAttribute('data-transmitting',!shown&&transmitting(time))
      if(!shown)return
      const text=captions[nerveStage(time)]
      const percent=signalPercent(time)
      if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
      const stop=stops.indexOf(percent)
      const step=stop<0?'':'Step '+(stop+1)+' of '+stops.length+'. '
      const description=percent+'%. '+step+text
      if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
      const live=playing||document.activeElement===slider?'off':'polite'
      if(label.getAttribute('aria-live')!==live)label.setAttribute('aria-live',live)
      if(label.textContent!==text)label.textContent=text
    }
  }
  const choice=comparisons[id]
  if(!choice)return
  const panel=document.createElement('div')
  panel.className='eye-comparison'
  panel.innerHTML='<div role="group"></div><span></span>'
  const [group,note]=panel.children
  group.setAttribute('aria-label',choice.label)
  const buttons=choice.options.map((text,i)=>{
    const button=document.createElement('button')
    button.textContent=text
    button.onclick=()=>refresh(true,i*2*interval)
    group.append(button)
    return button
  })
  group.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
    const target=['ArrowLeft','Home'].includes(e.key)?buttons[0]:
      ['ArrowRight','End'].includes(e.key)?buttons[1]:null
    if(!target)return
    e.preventDefault()
    target.focus()
    target.click()
  }
  article.querySelector('.latin').after(panel)
  let previous
  return (time,shown,playing)=>{
    const live=playing?'off':'polite'
    if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
    const hidden=!shown
    if(panel.hidden!==hidden)panel.hidden=hidden
    const {index}=comparisonPhase(time)
    if(previous===index)return
    previous=index
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    note.textContent=choice.notes[index]
  }
}

export function create(){
  // The iris and lens each have a separate experiment. Changing light
  // or focus should not rewind a signal already on its way to the brain.
  const comparisonTimes=new Map()
  let pathTime=0
  function timeForView(t,from,to){
    if(comparisons[from]){
      comparisonTimes.set(from,t)
      t=pathTime
    }
    t=signalTime(t,from,to)
    if(!comparisons[to])return t
    pathTime=t
    // A ray stop may coincide with the first frame of a transition.
    // Start each new experiment with its first setting fully applied.
    return comparisonTimes.get(to)??0
  }
  const root=new T.Group(),targets={}
  function part(name,anchor){
    const g=targets[name]=new T.Group()
    g.name=name
    g.userData.anchor=anchor
    root.add(g)
    return g
  }
  const cornea=part('cornea',[-2.26,1.24,0])
  const iris=part('iris',[-1.98,-1.26,0])
  const lens=part('lens',[-1.22,-.78,0])
  const sclera=part('sclera',[.24,2.40,0])
  const retina=part('retina',[1.46,1.37,-.85])
  const nerve=part('nerve',[3.16,-.77,-.08])

  // Back hemisphere with concentric cut edges.
  const phi=2.515
  const polar=(r,u,a)=>[r*cos(u), r*sin(u)*cos(a),-r*sin(u)*sin(a)]
  for(const [g,r,inner,c,edge] of [
    [sclera,2.5,2.36,0xe3efff,0xf4fbff],
    [retina,2.355,2.26,0x672a42,0x932e44],
    [retina,2.255,2.16,0xe97047,0xffc08c]
  ]){
    surface(g,41,40,(u,v)=>polar(r,phi*u,PI*v),c)
    surface(g,41,40,(u,v)=>polar(inner,phi*u,PI*v),c,g===retina?{roughness:.79}:undefined)
    for(const a of [0,PI])surface(g,56,1,(u,v)=>polar(inner+(r-inner)*v,phi*u,a),edge)
    surface(g,42,1,(u,v)=>polar(r+(inner-r)*v,phi,PI*u),edge)
  }
  // Keep each fork on the inner wall, offset from the optical axis.
  const site=(a,b,r=2.12)=>[r*cos(a)*cos(b),r*sin(a),-r*cos(a)*sin(b)]
  // The optic disc follows the lining, just beneath the vessel roots.
  const disc=surface(retina,6,40,(u,v)=>site(-.22+.115*u*sin(2*PI*v),
    .19+.104*u*cos(2*PI*v),2.14+.01*u*u),0xffd9a4,{roughness:.78})
  disc.name='optic disc'
  function vessel(path,n,radius,color){
    const mesh=tube(retina,series(n,path),radius,color,n,{roughness:.7})
    mesh.name='retinal vessel'
    // TubeGeometry stores distance along the tube in the U coordinate.
    const {position,normal,uv}=mesh.geometry.attributes
    const p=new T.Vector3(),axis=new T.Vector3()
    for(let k=0;k<position.count;k++){
      const shrink=radius*.72*uv.getX(k)
      p.fromBufferAttribute(position,k).addScaledVector(axis.fromBufferAttribute(normal,k),-shrink)
      position.setXYZ(k,p.x,p.y,p.z)
    }
  }
  for(const sign of [-1,1])for(const side of [-1,1]){
    const hue=side>0?0xb12431:0x802345
    const bend=sign>0?.99:.77
    const path=(u,div=0)=>site(
      -.22+sign*(bend*sin(1.91*u)+side*.066*sin(2.4*u)+.023*sin(15*u)+div),
      .19+1.98*u-.075*sin(6*u)+side*.023*cos(10*u))
    if(sign>0)ellipsoid(retina,path(0),[.038,.038,.038],hue,{roughness:.7})
    vessel(u=>path(u),48,.038,hue)
    for(let i=1;i<=4;i++){
      const split=(i*9+(side>0?0:3))/48
      const spread=(side>0?.39:-.43)*(1-.07*i)
      const fork=(u,div=0)=>path(split+(.23+.022*sin(i+sign))*u,
        spread*(.72*u+.28*u*u)+.016*sin(8*u)+div)
      vessel(u=>fork(u),16,.021,hue)
      if(i<4)vessel(u=>fork(.5+.39*u,-spread*.53*u),8,.012,hue)
    }
  }
  // Reserve space around the pin for the ring at the far end of the
  // bundle. A constant screen margin covers only the center of the nerve.
  nerve.userData.labelClearance=.86
  const cord=t=>[2.08+1.70*t,-.47-.62*t+.106*sin(PI*t),-.39-.21*t]
  function cordAxis(t){
    return new T.Vector3(1.70,-.62+.106*PI*cos(PI*t),-.21).normalize()
  }
  // Close each cut with the tube's own rim so that rotating the nerve
  // reveals solid bundles even at the steeper, brain-facing end.
  const centers=series(18,i=>{
    const angle=2.4*i*18,r=.86*Math.sqrt(i)
    return [r*cos(angle),r*sin(angle)]
  })
  function nerveCap(body,center,rim,offset,sides,cutColor,core){
    const boundary=Array.from({length:sides},(_,i)=>new T.Vector3().fromBufferAttribute(rim,offset+i))
    const points=[],indices=[],colors=[],tint=new T.Color(cutColor)
    function vertex(point,k){
      colors.push(tint.r*k,tint.g*k,tint.b*k)
      return points.push(point)-1
    }
    function fillCell(site,polygon){
      const hub=vertex(site,1)
      for(const point of polygon){
        vertex(point,core?.51:.45)
        vertex(point.clone().lerp(site,core?.18:.5),core?.93:.99)
      }
      for(let i=0;i<polygon.length;i++){
        const a=hub+1+i*2,b=hub+1+(i+1)%polygon.length*2
        indices.push(hub,a+1,b+1,a+1,a,b,b+1,a+1,b)
      }
    }
    if(!core)fillCell(center,boundary)
    else{
      // Schematic bundles separated by fine partitions, not an axon count.
      // https://morancore.utah.edu/section-04-ophthalmic-pathology/optic-nerve/
      const u=boundary[0].clone().sub(center),v=boundary[sides/4].clone().sub(center)
      const sites=centers.map(([x,y])=>center.clone().addScaledVector(u,x).addScaledVector(v,y))
      for(const site of sites){
        let polygon=boundary
        // Clip to each perpendicular bisector. Squared distance differences
        // vary linearly along an edge, so adjacent cells share a straight cut.
        for(const other of sites){
          if(other===site)continue
          const difference=p=>p.distanceToSquared(site)-p.distanceToSquared(other)
          const clipped=[]
          let a=polygon.at(-1),da=difference(a)
          for(const b of polygon){
            const db=difference(b)
            if((da<0)!==(db<0))clipped.push(a.clone().lerp(b,da/(da-db)))
            if(db<0)clipped.push(b)
            a=b
            da=db
          }
          polygon=clipped
        }
        fillCell(site,polygon)
      }
    }
    const face=new T.BufferGeometry().setFromPoints(points)
    face.setIndex(indices)
    face.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    face.computeVertexNormals()
    const cap=add(body,face,0xffffff,{roughness:.7,vertexColors:true})
    cap.material.userData.literalRGB=true
  }
  function bundle(path,radius,color,sides,cutColor,core=false){
    const curve=new T.CatmullRomCurve3(path.map(pt))
    const geometry=new T.TubeGeometry(curve,20,radius,sides)
    const body=add(nerve,geometry,color,{roughness:.66})
    for(const end of [0,1]){
      const offset=end*geometry.parameters.tubularSegments*(sides+1)
      const rim=geometry.attributes.position
      const center=curve.getPoint(end)
      nerveCap(body,center,rim,offset,sides,cutColor,core)
    }
  }
  // Recess the core slightly at both ends. Coplanar caps otherwise
  // obscure half of the outer bundles as the view rotates.
  bundle(series(16,t=>cord(.005+.99*t)),.308,0xb07845,32,0xeec788,true)
  for(let j=0;j<13;j++){
    const a=j*2*PI/13
    const path=series(16,t=>{
      const axis=cordAxis(t)
      const up=new T.Vector3().crossVectors(new T.Vector3(0,0,1),axis).normalize()
      const across=new T.Vector3().crossVectors(axis,up)
      return pt(cord(t)).addScaledVector(up,.273*cos(a)).addScaledVector(across,.273*sin(a)).toArray()
    })
    bundle(path,.064,j%2?0xe7b86d:0xcd904c,10,0xffdfaa)
  }

  // A ring marks the signal's position across the bundle. Its plane
  // follows the local direction of the cord, even when viewed from behind.
  const signal=new T.Group()
  signal.name='optic signal'
  nerve.add(signal)
  const band=(x,r,color,intensity)=>{
    const mesh=add(signal,new T.TorusGeometry(.419,r,10,40),color,
      {emissive:color,emissiveIntensity:intensity})
    mesh.rotation.y=PI/2
    mesh.position.x=x
  }
  band(-.071,.039,0x003451,.2)
  band(.071,.039,0x003451,.2)
  band(0,.064,0x26ffea,.83)
  function traceSignal(t,id){
    const close=id==='nerve'
    const stage=close?nerveStage(t):status(t)-4
    const u=signalTravel(t)
    signal.visible=close||(!id&&transmitting(t))
    if(!signal.visible)return
    // Keep the first whole-eye stop between the sclera and the label pin.
    const start=.085,middle=.37
    const at=stage===0?start+(middle-start)*u:stage===1?middle+(.93-middle)*u:.93
    signal.position.set(...cord(at))
    signal.rotation.z=Math.atan2(-.62+.106*PI*cos(PI*at),Math.hypot(1.70,.21))
    signal.rotation.y=Math.atan2(.21,1.70)
  }

  // Keep the aperture fixed in the cutaway so all three rays clear it.
  // Only the isolated iris changes shape in response to light.
  const dome=(r,a)=>[-2.86+.84*r*r,1.465*r*cos(a),1.465*r*sin(a)]
  const glass=surface(cornea,23,72,(u,v)=>dome(u,2*PI*v),0x70ebff,
    {transparent:true,opacity:.21,depthWrite:false,roughness:.17})
  tube(cornea,series(70,t=>dome(1,t*2*PI)),.045,0x8fdef0,76)
  tube(cornea,series(25,t=>dome(.64,t*.83+.48)),.036,0xd8faff)
  for(const side of [-1,1])tube(cornea,series(28,t=>dome(t,side>0?0:PI)),.028,0x93f4ff)
  const pupil=(r,a)=>[-2.06+.095*r*r,r*cos(a),r*sin(a)]
  const irisDisk=surface(iris,8,78,(u,v)=>pupil(.438+.98*u,v*2*PI),0x126791)
  const frontFibers=[]
  for(let j=0;j<86;j++){
    const a=j*2*PI/86
    const r0=.458+.07*(1+sin(51*a))
    const width=.013+.005*cos(37*a)
    const tone=[0x6fcbd0,0x245283,0x419fae,0x408bb4,0xa0cfbe,0x246082,0x3ca3ae][j%7]
    const fiber=tube(iris,series(7,u=>{
      const twist=.012*sin(u*7+13*a)+.009*sin(u*11+7*a)
      const p=pupil(r0+u*(1.28-r0+.085*sin(33*a)),a+twist)
      p[0]-=width*.7
      return p
    }),width,tone,7,{roughness:.66})
    if(j<=43)frontFibers.push(fiber)
  }
  const innerRim=tube(iris,series(64,u=>pupil(.447,2*PI*u)),.047,0x082744,68)
  const outerRim=tube(iris,series(64,u=>pupil(1.38,2*PI*u)),.081,0x0a354d,70)
  // Lens, suspensory fibers and a cut ciliary body.
  const crystal=ellipsoid(lens,[-1.51,0,0],[.46,1.01,1.01],0x8ddff7,
    {transparent:true,opacity:.74,depthWrite:false,roughness:.17})
  crystal.name='crystalline lens'
  const outline=tube(lens,series(56,t=>[.462*cos(t*2*PI),1.01*sin(t*2*PI),0]),.032,0xa9ecff,62)
  outline.position.copy(crystal.position)
  const ring=new T.Group()
  lens.add(ring)
  // In profile the back of the ring would show through the transparent
  // lens. Keep two short sections and their attached fibers in that view.
  const edge=3
  const arc=(start,end)=>{
    const geo=new T.TorusGeometry(1.39,.184,16,2*(end-start),(end-start)*PI/26)
    geo.rotateZ(start*PI/26)
    geo.rotateX(-PI/2)
    geo.rotateZ(PI/2)
    const piece=add(ring,geo,0xae4141)
    piece.position.x=-1.65
    return piece
  }
  arc(0,edge)
  const rear=arc(edge,26-edge)
  arc(26-edge,26)
  function cutFace(j){
    const angle=j*PI/26
    const cap=add(ring,new T.CircleGeometry(.184,16),0xe88970)
    cap.position.set(-1.65,1.39*cos(angle),-1.39*sin(angle))
    cap.rotation.x=-angle
    return cap
  }
  cutFace(0)
  cutFace(26)
  const rearCuts=[cutFace(edge),cutFace(26-edge)]
  let lastProfile
  ring.name='ciliary body'
  const fibers=[]
  const strand=new T.CylinderGeometry(.013,.013,1,7).translate(0,.5,0)
  for(let j=0;j<=26;j++){
    const a=j*PI/26
    for(const dx of [-.126,.126]){
      const fiber=add(lens,strand,0xffddbd)
      fiber.name='zonule'
      fibers.push({fiber,dx,y:cos(a),z:-sin(a),back:j>edge&&j<26-edge})
    }
  }
  const up=new T.Vector3(0,1,0),direction=new T.Vector3()
  let lastFocus
  function accommodate(near,profile){
    if(lastProfile!==profile){
      lastProfile=profile
      for(const cut of rearCuts)cut.visible=profile
      rear.visible=!profile
      for(const {fiber,back} of fibers)if(back)fiber.visible=!profile
    }
    if(near===lastFocus)return
    lastFocus=near
    // Exaggerate the profile change while keeping the lens volume fixed.
    // The ring moves inward farther than the lens edge, reducing tension.
    const depth=1+.3*near,radius=1/Math.sqrt(depth),muscle=1-.175*near
    crystal.scale.set(.46*depth,1.01*radius,1.01*radius)
    outline.scale.set(depth,radius,radius)
    ring.scale.set(1,muscle,muscle)
    for(const {fiber,dx,y,z} of fibers){
      fiber.position.set(-1.62,1.32*muscle*y,1.32*muscle*z)
      direction.set(-1.51+dx*depth,.959*radius*y,.959*radius*z).sub(fiber.position)
      fiber.scale.y=direction.length()
      fiber.quaternion.setFromUnitVectors(up,direction.normalize())
    }
  }
  // Extend the cut through the iris and lens so their front surfaces
  // cannot hide the pupil or the markers. Keep the complete close-ups.
  const fullIris=[irisDisk,innerRim,outerRim,...frontFibers]
  const resizePupil=aperture(iris.children.filter(mesh=>mesh!==outerRim))
  innerRim.name='pupil edge'
  outerRim.name='iris edge'
  const cutIris=[
    surface(iris,8,39,(u,v)=>pupil(.438+.98*u,-v*PI),0x126791),
    ...[.447,1.38].map(r=>tube(iris,series(32,u=>pupil(r,-PI*u)),.05,0x082744,34))
  ]
  const halfLens=new T.Mesh(new T.SphereGeometry(1,16,22,PI,PI),crystal.material)
  halfLens.position.copy(crystal.position)
  halfLens.scale.copy(crystal.scale)
  lens.add(halfLens)
  const beams=new T.Group()
  beams.name='light path'
  root.add(beams)
  const flashes=[]
  for(const h of [-.57,0,.57]){
    const path=[[-3.48,h,0],[-2.86+.84*(h/1.465)**2,h,0],[-1.95,.57*h,0],[-1.07,.40*h,0],[2.16,0,0]]
    const curve=new T.CurvePath()
    for(let i=1;i<path.length;i++)curve.add(new T.LineCurve3(pt(path[i-1]),pt(path[i])))
    add(beams,new T.TubeGeometry(curve,48,.018,5),0xffda64,{emissive:0xffad27,emissiveIntensity:.83})
    const pulse=ellipsoid(beams,path[0],[.095,.069,.069],0xfffaaf,{emissive:0xffdd4b,emissiveIntensity:1.5})
    // Intersect the first refracted segment with the pupil plane.
    const pupil=pt(path[1]).lerp(pt(path[2]),(-2.06-path[1][0])/(-1.95-path[1][0]))
    pulse.name='light marker'
    const [front,,back]=curve.getCurveLengths()
    const opening=front+pt(path[1]).distanceTo(pupil)
    const stops=[0,front,opening,back,curve.getLength()].map(d=>d/curve.getLength())
    flashes.push({pulse,curve,stops})
  }
  const frame={
    lens:[-1.52,0,0,3.85,-.2],cornea:[-2.39,0,0,3.85,-.85],
    iris:[-1.94,0,0,3.65,-1.48],nerve:[2.96,-.72,-.45,2.28,-.14],
    retina:[.18,0,-.64,5.5,-.38],sclera:[.22,0,-.45,6.3,-.32]
  }
  function update(t=0,id=''){
    for(const [key,g] of Object.entries(targets))g.visible=!id||key===id
    const amount=comparisons[id]?comparisonPhase(t).amount:0
    resizePupil(id==='iris'?-.14+.53*amount:0)
    accommodate(id==='lens'?amount:0,id==='lens')
    traceSignal(t,id)
    beams.visible=!id&&status(t)<=4
    for(const mesh of fullIris)mesh.visible=!!id
    for(const mesh of cutIris)mesh.visible=!id
    crystal.visible=!!id
    halfLens.visible=!id
    const phase=Math.min(status(t),4)
    const u=travel(t)
    for(const {pulse,curve,stops} of flashes){
      const start=stops[phase],end=stops[phase+1]??start
      pulse.position.copy(curve.getPoint(start+u*(end-start)))
    }
    crystal.material.opacity=id?.87:.74
    glass.material.opacity=id?.64:.24
    root.rotation.y=id&&id!=='nerve'&&!comparisons[id]?.033*sin(.39*t):0
  }
  function view(id,aspect=1){
    const [x,y,z,span,yaw]=frame[id]||[.06,0,-.10,8.53/Math.min(1.23,Math.max(1,aspect)),-.085]
    return {center:pt([x,y,z]).applyEuler(root.rotation).toArray(),span,yaw,pitch:id==='lens'?.035:.12}
  }
  update()
  function nextStep(t,id){
    if(comparisons[id])return (Math.floor(progress(t)/2)+1)*2*interval
  }
  return {root,targets,view,update,interval,status,nextStep,articleDiagram,timeForView,
    statusInWhole:true,stepInArticle:id=>id==='nerve'||!!comparisons[id]}
}
