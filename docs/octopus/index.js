import {onSeekLimit} from '../lesson-slider.js'
import {patch,relief,pigmentControl,skinControl} from './skin.js'
import {jetDiagram} from './jet.js'
import {grip,gripDiagram} from './grip.js'
import {Color,ConeGeometry,Raycaster} from '../lib/three.module.min.js'
import {scene,curve,TAU,V} from '../lib/organics.js'
import {tint,blend} from '../lib/animal-skin.js'
const {sin,cos,PI}=Math
const wine=new Color(0x50152b),rust=new Color(0xbe4226),sand=new Color(0xffbe83)
const skin=0xad412e,ink=0x170f20
const cream=new Color(0xffdaa6),rose=new Color(0x903936)
const profile=[[0,.085],[.14,.112],[.21,.205],[.28,.17],[.30,-.04]]

// Mottling follows local coordinates so the pigment moves with the skin.
function mantleSkin(x,y,z){
  x+=.071*sin(5*y+4*z)
  y+=.053*cos(7*z-3*x)
  z+=.065*sin(6*x+2*y)
  const fields=patch(x,y,z,3.5),flecks=patch(x,y,z,12)
  const rosettes=patch(x,y,z,7.5)
  const base=blend(wine,rust,.05+.93*fields+.31*(flecks-.5))
  return blend(base,sand,.012+.105*flecks**3+3.8*Math.max(0,rosettes-.6)**2)
}

// Move tube rings and paired cups along one centreline. Turn each short
// segment without stretching it, then rotate its cross-section and normals
// together. Always sample the resting mesh so scrubbing never accumulates drift.
function flexArm(line,limb,cups,rows,phase){
  function rest(mesh){
    const {position,normal}=mesh.geometry.attributes
    return {mesh,position,normal,p:position.array.slice(),n:normal.array.slice()}
  }
  const skin=rest(limb),discs=rest(cups.children[0])
  const {tubularSegments,radialSegments}=limb.geometry.parameters
  const ring=radialSegments+1,pair=discs.position.count/rows.length
  const path=rows.map(({v,mark},i)=>({v,mark,data:discs,start:i*pair,count:pair}))
  for(let i=0;i<=tubularSegments;i++){
    path.push({v:i/tubularSegments,data:skin,start:i*ring,count:ring})
  }
  const anchor=line.getPointAt(.54)
  path.push({v:.54,mark:anchor})
  path.sort((a,b)=>a.v-b.v)
  for(const frame of path){
    frame.origin=line.getPointAt(frame.v)
    frame.point=frame.mark?.clone()
  }
  let last
  function bend(t){
    if(t===last)return
    last=t
    let dx=0,dy=0,angle=0,prev=path[0].origin
    for(const {v,origin,point,mark,data,start,count} of path){
      const wave=phase-8*v
      const next=.37*v*v*(sin(wave+1.8*t)-sin(wave))
      const turn=(angle+next)*.5
      const x=origin.x-prev.x,y=origin.y-prev.y
      dx+=(cos(turn)-1)*x-sin(turn)*y
      dy+=sin(turn)*x+(cos(turn)-1)*y
      prev=origin
      angle=next
      const c=cos(angle),s=sin(angle)
      const tx=dx+(1-c)*origin.x+s*origin.y,ty=dy-s*origin.x+(1-c)*origin.y
      if(mark)mark.set(c*point.x-s*point.y+tx,s*point.x+c*point.y+ty,point.z)
      if(!data)continue
      const {p,n,position,normal}=data
      for(let i=start*3,end=i+count*3;i<end;i+=3){
        position.array[i]=c*p[i]-s*p[i+1]+tx
        position.array[i+1]=s*p[i]+c*p[i+1]+ty
        normal.array[i]=c*n[i]-s*n[i+1]
        normal.array[i+1]=s*n[i]+c*n[i+1]
      }
    }
    for(const {mesh,position,normal} of [skin,discs]){
      position.needsUpdate=normal.needsUpdate=true
      mesh.geometry.boundingSphere=null
    }
  }
  return {bend,anchor}
}

// Only move the article in response to a stage selection, never during playback.
function revealDiagram(article,figure){
  const panel=article.getBoundingClientRect()
  const bounds=figure.getBoundingClientRect()
  const top=article.querySelector('.article-controls').getBoundingClientRect().bottom
  const overflow=bounds.bottom-panel.bottom
  if(overflow>0 && bounds.top>top) article.scrollTop+=Math.min(overflow+4,bounds.top-top)
}

// Slow the pump for reading. Step samples the latter part of each
// stroke so the mantle widths differ and the jet is still visible.
const interval=3
export function pumpFrame(t){
  const angle=PI*(t/interval+.2)
  return {q:(1+sin(angle))*.5,rate:cos(angle)}
}
// Hold each light level for reading. The transition is slowed for comparison.
export function pupilFrame(t){
  const cycle=t/interval+.5,step=Math.floor(cycle)
  const u=Math.min(1,(cycle-step)*2)
  const change=u*u*(3-2*u)
  return {dim:step%2===1,openness:step%2===1?change:1-change}
}
// Seek within one response. The second half of each light level
// holds the end pose for reading and is outside the slider travel.
export function responseTime(dim,percent){
  return ((dim ? .5 : 1.5)+percent/200)*interval
}
export function responsePercent(t){
  const phase=t/interval+.5
  return Math.min(100,Math.round(200*(phase-Math.floor(phase))))
}
// Use the same front-facing aperture for the mesh and both reference
// pictures so the two endpoints can be compared even while paused.
export function aperture(openness){
  return {width:.168-.044*openness,height:.033+.080*openness}
}
function pupilIcon(t){
  const {width,height}=aperture(pupilFrame(t).openness)
  return '<svg aria-hidden="true" width="32" height="28" viewBox="-250 -220 500 440">'+
    '<ellipse rx="237" ry="208" fill="#f4bb59" stroke="#482b20" stroke-width="22"/>'+
    '<ellipse rx="'+Math.round(width*1000)+'" ry="'+Math.round(height*1000)+'" fill="#170f20"/></svg>'
}
const status=t=>pumpFrame(t).rate>0?0:1

// Captions change before the representative pose. If playback has already
// reached that caption, advance to the following pose on the first press.
function nextStep(time,id,article=id){
  const next=(Math.floor(time/interval)+1)*interval
  // The light changes before the pupil finishes moving. Step completes
  // that response first, then switches light at the next press.
  if(id==='arms'||article==='eyes')return next
  // The sucker diagram stays visible while viewing the whole animal.
  const stage=article==='suckers'?t=>grip(t/interval).index:status
  return stage(time)===stage(next)?next+interval:next
}

export function armIndex(t){
  return Math.floor(t/interval)%8
}

// Left and right follow the ring. Up and down switch rows in the
// four-column picker without changing the column.
export function armKey(index,key){
  if(key==='ArrowRight')return (index+1)%8
  if(key==='ArrowLeft')return (index+7)%8
  if(key==='ArrowUp'||key==='ArrowDown')return (index+4)%8
  if(key==='Home')return 0
  if(key==='End')return 7
}

// Refill and squeeze form a cycle, as do the four sucker stages.
function bindChoices(choices,buttons,move){
  const count=buttons.length
  choices.setAttribute('aria-keyshortcuts',move?'ArrowLeft ArrowRight ArrowUp ArrowDown Home End':'ArrowLeft ArrowRight Home End')
  choices.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
    const index=buttons.indexOf(e.target)
    if(index<0)return
    const next=move?move(index,e.key):{
      ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1
    }[e.key]
    if(!buttons[next])return
    e.preventDefault()
    buttons[next].focus()
    buttons[next].click()
  }
}

// Preserve the mottling and restore the exact original colors on exit.
function armHighlight(limb){
  const geometry=limb.geometry,skin=geometry.attributes.color
  let highlight
  return on=>{
    if(on&&!highlight){
      highlight=skin.clone()
      for(let i=0;i<skin.count;i++){
        // Keep the cyan cue below clipping in bright light. Map the
        // original red pigment to teal shadows and pale blue flecks.
        const light=skin.getX(i)**1.4
        highlight.setXYZ(i,.12*light*light,.04+light,.12+.78*light)
      }
    }
    const color=on?highlight:skin
    if(geometry.attributes.color===color)return
    geometry.setAttribute('color',color)
    // Keep the selected arm visible in the mantle's shadow. Each tinted
    // limb owns its material, so the other seven keep their natural light.
    limb.material.emissive.setHex(on?0x007076:0)
  }
}

export function create(){
  const {root,targets,part,group,add,oval,tube,sheet,batch,show,camera}=scene()
  const mantle=part('mantle',[-.56,2.03,.57]),eyes=part('eyes')
  const arms=part('arms',[-2.37,-.793,.25]),suckers=part('suckers',[1.59,-1.91,1.65])
  const siphon=part('siphon',[.972,.241,.901])
  const bulb=group(mantle,[0,.61,0])
  const dome=tint(sheet(bulb,112,74,(u,v)=>{
    const a=TAU*u,h=sin(v*PI),k=cos(v*PI)
    const r=h*(1+.09*k+.08*Math.max(0,k)**2+.017*sin(9*a+v*17)*h+.012*cos(17*a-31*v)*h)
    return [r*sin(a)+.09*v*v,.99-1.19*k,.96*r*cos(a)-.92*v*v]
  },skin,true),mantleSkin,.57)

  const raise=relief(dome.geometry)
  const shade=pigmentControl(dome.geometry)
  let texture=.35,pigment=.5

  // One continuous collar flares between the eight arm roots.
  const head=group(eyes)
  function collar(u,v){
    const a=TAU*u,fold=.5-.5*cos(8*a)
    const skirt=(1-v)**3
    const r=.82+.14*sin(v*PI)+(.27+.14*fold)*skirt-.82*v**10
    return [r*sin(a),-.53+1.65*v-.25*fold*skirt,.93*r*cos(a)-.06*v]
  }
  tint(sheet(arms,96,30,collar,skin,true),mantleSkin,.57)
  tint(sheet(arms,96,6,(u,v)=>{
    const [x,y,z]=collar(u,0)
    return [x*(1-v),y*(1-v)-.60*v-.08*sin(PI*v),z*(1-v)]
  },skin,true),mantleSkin)
  const bridge=oval(head,[0,.565,0],[.87,.565,.866],skin,38)
  tint(bridge,mantleSkin,.61)
  const eyeDepth=(x,y)=>.157*Math.sqrt(Math.max(0,1-(x/.237)**2-(y/.208)**2))
  const pupilBase=.159
  // Sample the reflection in eye coordinates so it stays under the
  // glint while the pupil dilates. Reuse the color during animation.
  const shadow=new Color(0x0c0813),sky=new Color(0x475974),sample=new Color()
  function pupilTint(x,y){
    const u=(x+.052)/.096,v=(y-.044-.18*x+.85*x*x)/.047
    const glow=Math.exp(-u*u-v*v)
    return sample.copy(shadow).lerp(sky,.78*glow)
  }
  const pupils=[]
  for(const s of [-1,1]){
    const g=group(head,[s*.57,.646,.47])
    g.rotation.y=s*.68
    // Center the whole-model marker and zoom on the near pupil, not its glint.
    if(s===1)eyes.userData.anchor=V([0,0,pupilBase+eyeDepth(0,0)])
      .applyQuaternion(g.quaternion).add(g.position).toArray()
    const socket=oval(g,[0,.01,-.07],[.376,.397,.35],skin,40)
    socket.rotation.z=-s*.26
    // Both surfaces use the same aperture. The iris stretches between
    // its moving inner edge and a fixed outer rim hidden under the lids.
    // Soften reflections to keep the edge of the slit visible
    // as the reader rotates the eye. Keep the small painted glint.
    const eyeRoughness=.69
    function eyeSurface(isIris,spokes,rings,material){
      const mesh=sheet(g,spokes,rings,(u,v)=>[cos(TAU*u),-sin(TAU*u),v],material,true)
      mesh.name=isIris?'iris':'pupil'
      const {position,normal}=mesh.geometry.attributes
      const rest=position.array.slice()
      if(isIris){
        const gold=new Color(0xffc658),bronze=new Color(0x492013)
        tint(mesh,(x,y,v)=>{
          const a=Math.atan2(-y,x)
          // Sample pigment on the resting rings. Streaks follow the opening
          // while the darker inner rim stays distinct from the pupil.
          const phase=a+.017*sin(9*a+3*v)+.012*cos(16*a-2*v)
          const streaks=.17*sin(31*phase+3*v)+.15*cos(51*phase)+.11*sin(79*a-3*v)
          const flecks=patch(x,y,v,19)-.5
          const band=sin(PI*v**.62)
          const shade=.17+.46*band-.07*y+.11*sin(17*a-4*v)
          return blend(bronze,gold,shade+band*(streaks+.53*flecks)-.13*Math.exp(-v*12))
        },eyeRoughness)
      }else tint(mesh,()=>shadow,eyeRoughness)
      const pigment=mesh.geometry.attributes.color
      return (width,height)=>{
        for(let i=0;i<position.count;i++){
          const j=3*i,v=rest[j+2]
          // A small overlap prevents gaps between the two tessellations.
          const x=rest[j]*(isIris?(width-.003)*(1-v)+.237*v:width*v)
          const y=rest[j+1]*(isIris?(height-.002)*(1-v)+.208*v:height*v)
          const z=eyeDepth(x,y)
          if(!isIris)pupilTint(x,y).toArray(pigment.array,j)
          position.setXYZ(i,x,y,(isIris?.155:pupilBase)+z)
          normal.setXYZ(i,x/.237**2,y/.208**2,z/.157**2)
        }
        if(!isIris)pigment.needsUpdate=true
        mesh.geometry.normalizeNormals()
        position.needsUpdate=normal.needsUpdate=true
        mesh.geometry.boundingSphere=null
      }
    }
    const iris=eyeSurface(true,192,14,skin)
    const pupil=eyeSurface(false,64,12,ink)
    let last
    pupils.push(openness=>{
      if(last===openness)return
      last=openness
      const {width,height}=aperture(openness)
      iris(width,height)
      pupil(width,height)
    })
    // A soft reflection on the pupil dome. Keep its footprint inside
    // the narrow daylight opening so it never obscures the iris edge.
    const glint=sheet(g,16,6,(u,v)=>{
      const dx=.029*v*cos(TAU*u),dy=-.009*v*sin(TAU*u)
      const x=-.06+dx,y=.013+dy+.22*dx
      return [x,y,pupilBase+.0005+eyeDepth(x,y)]
    },ink,true)
    glint.name='eye reflection'
    const light=new Color(0xd6f4ff)
    tint(glint,(x,y,z,i)=>blend(pupilTint(x,y),light,(1-((i%7)/6)**2)**3),eyeRoughness)
    // Roll the skin around the opening and taper the outer fold into
    // the socket. Leave the full pupil clear at both light levels.
    const lidRings=16
    const lid=sheet(g,112,lidRings,(u,v)=>{
      const a=TAU*u,c=cos(a),h=-sin(a)
      const brow=Math.max(0,h)*sin(PI*v)
      const edge=.008*sin(5*a+2*v)+.005*cos(9*a-v)
      return [(.188+.143*v)*c,(.127+.172*v+edge*v)*h+.045*brow,
        .248+.058*Math.exp(-((v-.18)**2)/.016)-.205*v*v+.042*brow+edge*v]
    },skin,true)
    tint(lid,(x,y,z,i)=>{
      const v=(i%(lidRings+1))/lidRings
      const pigment=blend(mantleSkin(x+.31,y,z),wine,.56*patch(x,y,z,39))
      const freckles=Math.max(0,patch(x,y,z,52)-.60)
      const rim=.23*Math.exp(-((v-.21)**2)/.009)
      return blend(blend(wine,pigment,Math.min(1,4*v)),sand,rim+2*freckles**2*sin(PI*v))
    },.49)
    tint(socket,mantleSkin,.63)
  }

  const vent=[[.27,-.01,.08],[.627,.077,.498],[1.043,.227,.963]]
  const outlet=V(vent[2]),dir=outlet.clone().sub(V(vent[1])).normalize()
  const funnel=tube(siphon,vent,u=>.233-.114*u+.018*u**9,skin,24,24)
  tint(funnel,(x,y,z)=>blend(mantleSkin(x,y,z),sand,.74*z),.56)
  // Turn the last ring of the funnel inward to form a hollow outlet.
  const lip=[[.137,0],[.133,.017],[.117,.025],[.1,.017],[.094,-.018],[.09,-.14],[0,-.16]]
  const normals=funnel.geometry.attributes.normal,sides=funnel.geometry.parameters.radialSegments
  const lining=sheet(siphon,sides,lip.length-1,(u,v)=>{
    const [r,h]=lip[Math.round(v*(lip.length-1))]
    const radial=V([0,0,0]).fromBufferAttribute(normals,normals.count-sides-1+Math.round(u*sides))
    return outlet.clone().addScaledVector(radial,r).addScaledVector(dir,h).toArray()
  },skin,true)
  const inside=new Color(ink)
  tint(lining,(x,y,z,i)=>blend(inside,sand,[.73,.88,1,.62,.14,.01,0][i%lip.length]),.43)
  const flow=[]
  for(let i=0;i<4;i++){
    const marker=oval(siphon,[0,0,0],.043,0x6ce3f4,8)
    marker.quaternion.setFromUnitVectors(V([0,0,1]),dir)
    flow.push(marker)
  }

  // In the mantle view mark the refill and jet separately. Water enters
  // around the head and leaves through the funnel, even when paused mid-stroke.
  // https://ocean.si.edu/ocean-life/invertebrates/octopus-shows-its-funnel
  const water=group(mantle)
  water.name='mantle-flow'
  const cone=new ConeGeometry(.068,.16,12)
  const intake=V([.36,.95,-.67]),inward=V([-.1,.36,1]).normalize()
  const up=V([0,1,0])
  for(let i=0;i<4;i++)add(water,cone,0x6ce3f4)

  const swivel=[]
  const radius=t=>.409*(1-t)**1.32+.012
  for(let j=0;j<8;j++){
    const a=TAU*(j+.50)/8
    const arm=group(arms),cups=group(suckers)
    const h=.36*cos(2.6*j),len=.30*sin(1.53*j),sway=.37*sin(j*2.22)
    const bend=[.55,1.02,.72,.38,1.1,.54,.81,.93][j]
    const line=curve([[.32,.045,0],[.78,-.29,.05],[1.13,-.99,.08+sway*.4],
      [1.62,-1.46+h,sway],[2.24+len,-1.51+h,sway*.8],
      [2.8+len,-1.32+h+.32*bend,-.21],[2.96+len,-1.29+h+1.05*bend,-.35],
      [2.67+len,-1.27+h+1.34*bend,-.19],[2.46+len,-1.4+h+1.03*bend,.02],
      [2.58+len,-1.49+h+.87*bend,.08]])
    const limb=tube(arm,line,radius,skin,82,18)
    tint(limb,(x,y,z)=>mantleSkin(x,y,z+j*.79),.58)
    // Orient both cup rows perpendicular to the local arm tangent.
    const rows=[]
    for(let i=0;i<20;i++){
      const v=.105+.049*i-.00073*i*i,r=radius(v)
      const row={v}
      rows.push(row)
      const p=line.getPointAt(v),u=line.getTangentAt(v)
      const n=V([u.y,-u.x,0]).normalize(),across=n.clone().cross(u).normalize()
      for(const side of [1,-1]){
        const d=n.clone().multiplyScalar(.81).addScaledVector(across,side*.59)
        const c=p.clone().addScaledVector(d,.93*r)
        // Recessed centre, raised sealing rim, then a skirt into the skin.
        const cup=sheet(cups,11,4,(t,k)=>{
          const [w,h]=profile[Math.round(k*4)]
          return [cos(t*TAU)*w*r,-sin(t*TAU)*w*r,h*r]
        },0xffcf9d,true)
        cup.position.copy(c)
        cup.quaternion.setFromUnitVectors(V([0,0,1]),d)
        if(j===0&&i===8&&side===1)cups.userData.mark=row.mark=c
      }
    }
    batch(cups)
    tint(cups.children[0],(x,y,z,i)=>blend(rose,cream,[0,.34,1,.87,.27][i%5]),.52)
    swivel.push({a,arm,cups,highlight:armHighlight(limb),...flexArm(line,limb,cups,rows,j*2.22)})
  }
  // Pick the closest surface, including the cups on the underside.
  // A hit on the shared collar must not select an arm behind it.
  function pickArm(ray,tolerance=0){
    // In Whole model the mantle can hide a far arm. Test only visible
    // surfaces so hidden body parts never block a close-up tap.
    const surfaces=[]
    root.traverseVisible(node=>{if(node.isMesh)surfaces.push(node)})
    const parent=ray.intersectObjects(surfaces,false)[0]?.object.parent
    if(parent)return swivel.findIndex(({arm,cups})=>parent===arm||parent===cups)
    if(!tolerance)return -1
    // The curled tips can be only a pixel wide. On a miss, check the
    // center of each moving end ring without reaching through the body.
    const tip=V([0,0,0]),opposite=V([0,0,0])
    let selected=-1
    for(const [index,{arm}] of swivel.entries()){
      const mesh=arm.children[0],{parameters,attributes}=mesh.geometry
      const n=parameters.radialSegments,start=attributes.position.count-n-1
      tip.fromBufferAttribute(attributes.position,start)
      opposite.fromBufferAttribute(attributes.position,start+n/2)
      tip.lerp(opposite,.5).applyMatrix4(mesh.matrixWorld)
      if(ray.ray.distanceToPoint(tip)>tolerance)continue
      // A tap in empty space can be next to a tip hidden by another
      // arm. Check the parallel sightline to the tip in this orthographic view.
      const {origin,direction}=ray.ray
      const depth=opposite.subVectors(tip,origin).dot(direction)
      if(depth<ray.near||depth>ray.far)continue
      const sight=new Raycaster(tip.addScaledVector(direction,-depth),direction,ray.near,depth)
      const front=sight.intersectObjects(surfaces,false)[0]?.object.parent
      if(front&&front!==arm&&front!==swivel[index].cups)continue
      if(selected!==-1)return -1
      selected=index
    }
    return selected
  }
  let counting=false,lightTime=0,bodyTime=0
  function update(t=0,id='',aspect=1,article=id){
    raise(id==='mantle'?texture:.35)
    shade(id==='mantle'?pigment:.5)
    const pump=id==='mantle'||id==='siphon'
    show(id,pump?['eyes','mantle','arms','siphon']:id==='suckers'||id==='arms'?['arms','suckers']:[])
    bridge.visible=id==='eyes'
    // Keep both pupils in the chosen light while viewing the whole animal.
    const openness=article==='eyes'?pupilFrame(t).openness:0
    for(const pupil of pupils)pupil(openness)
    // Freeze the mantle and arms at the pose the reader was studying.
    // Only the pupils follow the light clock, even in Whole model.
    // Use the count clock only for the highlight. Holding the pose makes
    // it possible to follow a single arm through a cluster of tips.
    const selected=counting&&article==='arms'?swivel[armIndex(t)]:null
    if(article==='eyes'||selected)t=bodyTime
    else if(article==='arms')bodyTime=t
    const {q,rate}=pumpFrame(t)
    bulb.scale.set(1-.074*q,1+.063*q,1-.074*q)
    for(const limb of swivel){
      const {a,arm,cups,bend}=limb
      limb.highlight(limb===selected)
      if(arms.visible)bend(t)
      for(const g of [arm,cups])g.rotation.set(0,a-PI/2,.105*sin(a*3+1.46*t),'YXZ')
    }
    const front=swivel[0].cups,marked=selected||swivel[6]
    suckers.userData.anchor=front.userData.mark.clone().applyQuaternion(front.quaternion).toArray()
    arms.userData.anchor=marked.anchor.clone().applyQuaternion(marked.arm.quaternion).toArray()
    const jet=Math.max(0,rate)
    water.visible=id==='mantle'
    if(water.visible){
      const out=rate>0,strength=Math.abs(rate)
      water.children.forEach((marker,i)=>{
        const u=(t*.75+i/4)%1
        marker.position.copy(out?outlet:intake).addScaledVector(out?dir:inward,out ? .12+.98*u : -1.15+u)
        marker.quaternion.setFromUnitVectors(up,out?dir:inward)
        marker.scale.setScalar(strength)
      })
    }
    flow.forEach((m,i)=>{
      const u=(t*.75+i/4)%1
      // A frozen jet can look like another highlighted arm from above.
      m.visible=!selected&&article!=='eyes'&&!water.visible&&jet>.01
      m.position.copy(outlet).addScaledVector(dir,.05+.93*u)
      const width=(.049-.02*u)*jet
      m.scale.set(width,width,width*1.85)
    })
    root.rotation.y=id==='eyes'?0:.078*sin(.641*t)
  }
  const frames={mantle:[0,1.34,0,4.25,1.48,.04],arms:[0,-.64,0,7.48,.205,1.47],eyes:[...eyes.userData.anchor,.82,.68,.025],
    suckers:[.46,-1.27,1.76,3.58,.21,-1.32],siphon:[1.16,.31,1.104,1.91,1.76,-.24]}
  // Look nearly straight down in both views so the mantle clears the far tips.
  const view=(id,aspect=1)=>camera((!id&&counting?frames.arms:frames[id])||[0,.27,0,7.58/Math.min(1.14,Math.max(1,aspect)),.22,.254])
  update()
  // The light comparison has its own clock, including in Whole model.
  // Changing the light must not advance the jet or the sucker sequence.
  function timeForArticle(time,from,to){
    if(from==='arms'&&counting){
      time=bodyTime
      counting=false
    }
    if(from==='eyes'){
      lightTime=time
      return bodyTime
    }
    if(to==='eyes'){
      bodyTime=time
      return lightTime
    }
    return time
  }
  function articleDiagram(article,id,refresh){
    counting=false
    if(id==='eyes'){
      const panel=document.createElement('div')
      panel.className='pupil-study'
      panel.innerHTML='<div role="group" aria-label="Choose a light level and pause">'+
        '<button>'+pupilIcon(0)+'Bright light</button><button>'+pupilIcon(interval)+'Dim light</button></div><p class="pupil-phase">'+pupilIcon(0)+'<span></span></p>'
      article.querySelector('.latin').after(panel)
      const [bright,dim]=panel.querySelectorAll('button')
      bright.onclick=()=>refresh(true,0)
      dim.onclick=()=>refresh(true,interval)
      const row=panel.lastElementChild,note=row.lastElementChild
      const scrub=document.createElement('label')
      scrub.className='pupil-time'
      scrub.innerHTML='Start<input type="range" min="0" max="100" aria-label="Pupil response progress">Settled'
      // Keep the track still when the caption wraps during a drag.
      row.before(scrub)
      const slider=scrub.querySelector('input')
      // Freeze the actual frame even when the thumb is already at Settled.
      let frame=0
      slider.onpointerdown=()=>refresh(true,frame)
      onSeekLimit(slider,slider.onpointerdown)
      slider.oninput=()=>refresh(true,responseTime(previous,slider.valueAsNumber))
      const opening=row.querySelector('svg').lastElementChild
      let previous,lastOpening
      return (t,shown,playing)=>{
        const live=playing?'off':'polite'
        if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
        panel.classList.toggle('close-eye',shown==='eyes')
        // Light changes first. Describe the response until the aperture
        // reaches its resting shape, including when paused mid-change.
        frame=t
        const {dim:low,openness}=pupilFrame(t)
        const percent=responsePercent(t)
        if(slider.valueAsNumber!==percent)slider.value=percent
        const description=percent+'% of the response to '+(low?'dim':'bright')+' light'
        if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
        // At whole-animal scale the locator ring can cover the pupil.
        // Repeat its actual shape beside the caption, even mid-response.
        if(!shown&&lastOpening!==openness){
          const {width,height}=aperture(openness)
          opening.setAttribute('rx',Math.round(width*1000))
          opening.setAttribute('ry',Math.round(height*1000))
          lastOpening=openness
        }
        const moving=low?openness<1:openness>0
        const caption=moving
          ?(low?'The pupil opens wider.':'The pupil narrows.')
          :(low?'A rounder pupil lets more light in.':'A narrow slit lets less light in.')
        if(note.textContent!==caption)note.textContent=caption
        if(previous===low)return
        previous=low
        panel.classList.toggle('dim',low)
        bright.setAttribute('aria-pressed',String(!low))
        dim.setAttribute('aria-pressed',String(low))
      }
    }
    if(id==='arms'){
      const row=document.createElement('div')
      row.className='arm-count'
      row.innerHTML='<button aria-pressed="false">Count arms</button><span role="status" aria-live="polite"></span><div hidden role="group" aria-label="Choose an arm and pause"></div>'
      article.querySelector('.latin').after(row)
      const [toggle,number,choices]=row.children
      const armName=document.createElement('span')
      const buttons=swivel.map((_,index)=>{
        const button=document.createElement('button')
        button.textContent=String(index+1)
        button.setAttribute('aria-label','Arm '+(index+1))
        button.onclick=()=>refresh(true,index*interval)
        choices.append(button)
        return button
      })
      bindChoices(choices,buttons,armKey)
      // Count distinct highlights, including taps made out of order.
      const seen=new Set()
      let previous=-1
      toggle.onclick=()=>{
        seen.clear()
        previous=null
        counting=!counting
        toggle.setAttribute('aria-pressed',String(counting))
        choices.hidden=!counting
        refresh(true,counting?0:bodyTime)
      }
      // Keep the toggle in both views so stopping the count preserves
      // keyboard focus. Announce manual choices without narrating a loop.
      const draw=(t,shown,playing)=>{
        const live=playing?'off':'polite'
        if(number.getAttribute('aria-live')!==live)number.setAttribute('aria-live',live)
        const current=counting?armIndex(t):-1
        if(previous===current)return
        previous=current
        if(counting)seen.add(current)
        draw.locatorText=counting?'Arm '+(current+1):''
        const complete=seen.size===buttons.length
        const progress=complete?'All 8 seen!':'Seen '+seen.size+' of '+buttons.length
        // The numbered ring is visual only. Step must also identify a
        // revisited arm when the visible count stays the same.
        if(counting){
          armName.textContent=draw.locatorText+'. '
          number.replaceChildren(armName,progress)
        }else number.replaceChildren()
        draw.locatorNumber=counting?current+1:null
        buttons.forEach((button,i)=>{
          const pressed=String(i===current)
          if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed)
          const visited=seen.has(i)
          if(button.hasAttribute('data-seen')===visited)return
          button.toggleAttribute('data-seen',visited)
          button.setAttribute('aria-label','Arm '+(i+1)+(visited?', seen':''))
        })
      }
      draw.holdFrame=t=>counting&&previous===armIndex(t)
      draw.pickInWhole=true
      draw.pickButton=ray=>counting?buttons[pickArm(ray,ray.params.Points.threshold)]:undefined
      return draw
    }
    if(id!=='mantle'&&id!=='siphon'&&id!=='suckers')return
    let picked=false,previous,panel
    function choose(time){
      picked=true
      refresh(true,time)
    }
    const suction=id==='suckers'
    const draw=suction
      ?gripDiagram(article,index=>choose(index*interval))
      :jetDiagram(article,out=>choose(out?0:interval))
    const figure=article.querySelector('.grip')
    const stages=figure.querySelector('.grip-stages')
    bindChoices(stages,Array.from(stages.children))
    const caption=figure.querySelector('figcaption span')
    if(id==='mantle'){
      texture=.35
      pigment=.5
      panel=skinControl(article,(height,amount)=>{
        texture=height
        pigment=amount
        refresh(true,previous??0)
      })
    }
    return (time,shown,playing)=>{
      if(panel)panel.hidden=shown!=='mantle'
      const live=playing?'off':'polite'
      if(caption.getAttribute('aria-live')!==live)caption.setAttribute('aria-live',live)
      draw(suction?time/interval:pumpFrame(time))
      // Measure after the caption wraps. Step changes time while paused,
      // and a direct choice can select the same instant again.
      if(!playing&&(picked||(previous!==undefined&&previous!==time)))revealDiagram(article,figure)
      previous=time
      picked=false
    }
  }
  return {root,targets,update,view,interval,status,articleDiagram,timeForArticle,pickArm,
    nextStep:(t,id,article)=>nextStep(t,counting?'arms':id,article)}
}
