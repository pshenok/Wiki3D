import {sweepScale,bendDegrees,poseName,hingeScene,jointSurface,jointTarget,muscleLayer,restGuide,tipArc,wrist,landscapePhone,landscapeLabel} from './hinge.js'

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

function wristGuide(viewer){
  const flexedPalm=palmAt(.25)
  const guide=restGuide(viewer,wrist,[.278,.733,.093],bend,wristMotion.pose)
  const callout=document.createElementNS('http://www.w3.org/2000/svg','g')
  callout.innerHTML='<path stroke="#ffeecc" stroke-width="1.5"/>'+
    '<text fill="#ffeecc" font-size="14" font-weight="600">Palm</text>'
  guide.svg.append(callout)
  const [line,label]=callout.children
  return {
    remove:guide.remove,
    draw(project,scale,frame){
      guide.draw(project,scale,frame)
      const {progress,rot,w,h}=frame
      const [x,y]=project(palmAt(progress))
      const side=-Math.sign(rot[6])
      const gap=side*(24+scale*.04)
      const tx=x+gap
      let point=tx>46&&tx<w-46?{tx,ty:y-10}:null
      if(landscapePhone?.matches){
        // Keep the caption still through both bends. If zoom crops
        // the flexed pose, use the current palm position instead.
        const [fx,fy]=project(flexedPalm)
        const fixed=fy>70&&fy<h-58&&landscapeLabel(fx,fx+gap,fy-10,side,34,w,h)
        point=fixed||landscapeLabel(x,tx,y-10,side,34,w,h)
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
