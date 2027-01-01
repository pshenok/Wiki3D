import {sweepScale,bendDegrees,poseName,hingeScene,jointSurface,jointTarget,muscleLayer,restGuide,drawTrail,tipArc,wrist,landscapePhone,landscapeLabel} from './hinge.js'

// Illustrate flexion and extension only. Treat the hand as one unit,
// without simulating motion between the individual carpal bones.
// https://graphics.cs.cmu.edu/nsp/course/16848-s24/lectures/03.humanHand.pdf#page=6
export function bend(t){
  if(t===0||t===.5||t===1)return 0
  return Math.sin(2*Math.PI*t)*Math.PI/6
}
// The source combines several muscles in each mesh. Keep both groups
// visible without attributing the entire forearm to a single action.
// https://my.clevelandclinic.org/health/body/25060-anatomy-of-the-hand-and-wrist
export function wristScene(parts,softTissue=[]){
  const hand=hingeScene(parts.filter(d=>d.key==='hands').map(jointSurface),'forearm',wrist,bend,[.21,.69,-.1],[.34,.93,.2])
  const bones=[...parts.filter(d=>d.key!=='hands'),...hand.items]
  const layers=softTissue.filter(d=>['forearm_muscles_l','hand_muscles_l'].includes(d.name)).map(part=>{
    const layer=muscleLayer(part,wrist,bend,{
      low:.853,span:.074,min:[.17,.68,-.11],max:[.34,1.24,.2]
    })
    layer.item.style[1]=part.key==='hand_muscles'?'ffad78':'db594b'
    return layer
  })
  return {
    bones,items:[...bones,...layers.map(layer=>layer.item)],
    move(t){
      hand.move(t)
      for(const layer of layers)layer.move(t)
    }
  }
}

export const wristMotion={
  hasMuscles:true,
  pose:t=>poseName(bend(t)),
  measure:t=>bendDegrees(bend(t)),
  guide:wristGuide,
  // If the minimum hand scale leaves too little space for the full
  // fingertip arc, lift the wrist and its gold starting ring together.
  portraitFrame(cy,scale,barTop){
    return {cy:Math.min(cy,barTop-6-15-.137*scale),scale}
  },
  landscapeFrame(width,height,toolsRight){
    const scale=wristMotion.scale(width,height,true)
    // At full flexion the projected fingertips sweep about 10 cm to
    // the left. Reserve the trail and arrowhead for the entire cycle.
    const reach=.10*scale+16
    return {scale,shift:Math.max(0,toolsRight+reach-width/2)}
  },
  name:'wrist',label:'Bend wrist',mid:[.25,.852,.048],yaw:-1.16,
  scale:(w,h,mobile)=>Math.min(w/.44,mobile?Math.min(h*1.95,sweepScale(h,.137,15)):h*2.14),
  target:jointTarget(wrist),
  keywords:'flexion extension palm fingers forearm tendons hand muscles',
  steps:[
    {from:0,at:0,plain:'Watch the fingertips while the forearm stays still.',text:'Gold marks where the fingertips start in side view.'},
    {from:.12,at:.25,bones:'The hand tilts toward the palm side of the wrist.',text:'The palm bends toward the forearm (flexion).'},
    {from:.30,at:.50,bones:'The hand lines up with the forearm again.',text:'Tendons link forearm muscles to bones in the hand.'},
    {from:.51,at:.75,bones:'The hand bones tilt back while the forearm stays still.',text:'The hand bends back at the wrist (extension).'},
    {from:.80,at:1,text:'The fingers return to their starting position.'}
  ]
}


// Use the same rigid motion for the palm landmark and the hand bones.
export function palmAt(t){
  return tipArc(wrist,[.258,.823,.055],bend(t)).at(-1)
}

// When zoom crops the fingertips, show the same sweep closer to
// the wrist. A single scale about the joint preserves the direction
// and the projected curvature even when the model is turned around.
const fingertips=[.278,.733,.093]
let arcScale,arc
export function wristSweep(points,project,scale,{w,h,compactLandscape,rot,mobile=true}){
  if(!mobile||scale<=wristMotion.scale(w,h,true))return null
  const [x,y]=project(wrist)
  const left=compactLandscape?52:10,bottom=h-62
  if(Math.abs(rot[6])<.8||x<left||x>w-10||y<56||y>bottom)return null
  // Fit both extremes together so the arrow stays on one arc when
  // passing from flexion through neutral to extension.
  if(arcScale!==scale){
    arcScale=scale
    arc=tipArc(wrist,fingertips,bend(.25),bend(.25)-bend(.75),15/scale)
  }
  let fit=1
  for(const p of arc){
    const [u,v]=project(p)
    if(u<left)fit=Math.min(fit,(x-left)/(x-u))
    if(u>w-10)fit=Math.min(fit,(w-10-x)/(u-x))
    if(v>bottom)fit=Math.min(fit,(bottom-y)/(v-y))
  }
  if(fit===1)return null
  const reach=.17*scale+15
  const factor=Math.min(fit,72/reach)
  if(factor*reach<34)return null
  return points.map(([u,v])=>[x+(u-x)*factor,y+(v-y)*factor])
}

// Reserve a gap between the palm leader and the shortened arrow.
// Use the full palm radius so the label stays put throughout a bend.
export function closePalmLabel(scale,wristY,height,flexedY){
  const reach=Math.min(72,height-62-wristY)
  if(.074*scale+14>reach)return null
  return Math.max(68,flexedY-30)
}

function wristGuide(viewer){
  const flexedPalm=palmAt(.25)
  const guide=restGuide(viewer,wrist,fingertips,bend,wristMotion.pose)
  const callout=document.createElementNS('http://www.w3.org/2000/svg','g')
  callout.innerHTML='<path stroke="#ffeecc" stroke-width="1.5"/>'+
    '<text fill="#ffeecc" font-size="14" font-weight="600">Palm</text>'
  guide.svg.append(callout)
  const overlay=guide.svg.cloneNode(false)
  overlay.style.cssText='position:absolute;inset:0'
  const sweep=guide.trail.cloneNode(true)
  // The turquoise hand bones can hide the arrowhead. Outline the
  // moving path with a second stroke that follows the same geometry.
  overlay.setAttribute('stroke','#83fff5')
  overlay.setAttribute('stroke-width',3)
  overlay.innerHTML='<use href="#wrist-arrow" stroke="#071524" stroke-width="5.5"/>'
  sweep.id='wrist-arrow'
  sweep.removeAttribute('stroke')
  sweep.removeAttribute('stroke-width')
  overlay.append(sweep)
  viewer.append(overlay)
  const [line,label]=callout.children
  return {
    remove(){overlay.remove();guide.remove()},
    draw(project,scale,frame){
      const points=guide.draw(project,scale,frame)
      const close=wristSweep(points,project,scale,frame)
      sweep.setAttribute('display',close?'inline':'none')
      guide.trail.setAttribute('display',close?'none':'inline')
      if(close)drawTrail(sweep,close,frame.progress)
      const {progress,rot,w,h}=frame
      const [x,y]=project(palmAt(progress))
      const side=-Math.sign(rot[6])
      const gap=side*(24+scale*.04)
      const tx=x+gap
      let point=tx>46&&tx<w-46?{tx,ty:y-10}:null
      // Keep the word still while its leader follows the palm. Fall
      // back to the current landmark if zoom crops the flexed pose.
      if(frame.mobile){
        const [fx,fy]=project(flexedPalm)
        const fits=fy>(frame.compactLandscape?70:56)&&fy<h-58
        if(close){
          const ty=closePalmLabel(scale,project(wrist)[1],h,fy)
          const anchor=fx+gap
          const right=side>0&&ty<160?w-90:w-46
          point=!frame.compactLandscape&&ty!==null&&anchor>46&&anchor<right?{tx:anchor,ty}:null
        }else if(landscapePhone?.matches){
          const fixed=fits&&landscapeLabel(fx,fx+gap,fy-10,side,34,w,h)
          point=fixed||landscapeLabel(x,tx,y-10,side,34,w,h)
        }else if(fits){
          const anchor=fx+gap
          const right=side>0&&fy<160?w-90:w-46
          if(anchor>46&&anchor<right)point={tx:anchor,ty:Math.max(68,fy-10)}
        }
      }
      const visible=point&&x>0&&x<w&&Math.abs(rot[6])>.77&&y>56&&y<h-58
      callout.setAttribute('display',visible?'inline':'none')
      if(!visible)return
      line.setAttribute('d','M'+[x,y]+'L'+[point.tx-side*4,point.ty-4])
      label.setAttribute('x',point.tx)
      label.setAttribute('y',point.ty)
      label.setAttribute('text-anchor',side>0?'start':'end')
    }
  }
}
