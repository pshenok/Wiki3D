import {bendDegrees,poseName,hingeScene,jointTarget,restGuide,heel,landscapePhone} from './hinge.js'

// Approximate centre of the spherical head of femur_l. Isolate sagittal
// motion at the hip by keeping the pelvis fixed and the knee straight.
// https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements
// https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs
export const hip=[.086,.889,-.022]
export {heel}

export function swing(t){
  if(t===0||t===.5||t===1)return 0
  const phase=Math.sin(2*Math.PI*t)
  return phase*(12+30*Math.max(0,phase))*Math.PI/180
}

export function hipScene(parts){
  return hingeScene(parts,'pelvis',hip,swing,[.03,-.03,-.27],[.18,.93,.72])
}

export const hipMotion={
  pose:t=>poseName(swing(t)),
  measure:t=>bendDegrees(swing(t)),
  guide:hipGuide,
  name:'hip',label:'Swing leg',mid:[.08,.48,.205],yaw:-1.31,
  scale:(w,h,mobile)=>Math.min(w/1.22,h*(mobile?.69:.76),Math.max(h*.45,(h-105)*.90)),
  target:jointTarget(hip),
  keywords:'hip joint leg swing flexion extension thigh socket',
  steps:[
    {from:0,at:0,text:'The round top of the thigh bone fits in a hip socket.'},
    {from:.10,at:.25,text:'Hip flexors pull the thigh forward (flexion).'},
    {from:.32,at:.50,text:'The ball turns in the socket. The knee stays straight.'},
    {from:.51,at:.75,text:'Hip extensors pull the thigh back (extension).'},
    {from:.82,at:1,text:'The heel returns. The pelvis stayed still.'}
  ]
}

// Schematic section through the joint. Its centre stays fixed while the
// ball turns with the shaft. The socket belongs to the stationary pelvis.
// https://openstax.org/books/anatomy-and-physiology/pages/9-6-anatomy-of-selected-synovial-joints
export function socketView([x,y],scale,{w,h,mobile,rot,progress,split=landscapePhone?.matches}){
  const sign=Math.sign(rot[6])
  const size=Math.min(w/396,h/330,split?.76:1.55)
  if(size<=.69||Math.abs(rot[6])<=.78||x<0||x>w||y<0||y>h)return null
  // Leave room for Overview above the diagram and the zoom toolbar
  // beside it. Hide the cutaway when it would cover the leg's sweep.
  const gutter=split?(sign>0?54:8):mobile?(sign<0?68:8):(sign>0?w*.0335+68:12)
  function fit(size,top){
    const inset=Math.max(gutter+45*size,w*(mobile?.18:.22))
    const cx=sign>0?inset:w-inset
    const cy=Math.max(h*.26,top+64*size)
    if(sign*(x-cx)<=52*size+Math.max(0,cy-y)+.1*scale)return null
    return {cx,cy,size,angle:sign*swing(progress)*180/Math.PI}
  }
  // If the left toolbar narrows the gap, try a smaller diagram with
  // the same leg clearance and minimum 13 px title before hiding it.
  const view=fit(size,mobile?56:79)
  return !view&&split&&sign>0?fit(Math.min(size,.70),54):view
}

function hipGuide(viewer){
  const guide=restGuide(viewer,hip,heel,swing,hipMotion.pose,.08)
  const detail=document.createElementNS('http://www.w3.org/2000/svg','g')
  detail.innerHTML=`
    <defs>
      <radialGradient id="hipBall" cx=".31" cy=".27" r=".77">
        <stop stop-color="#dcfffb"/><stop offset=".5" stop-color="#70d9d6"/><stop offset="1" stop-color="#267284"/>
      </radialGradient>
      <linearGradient id="hipShaft">
        <stop stop-color="#3b96a0"/><stop offset=".32" stop-color="#aff8e8"/><stop offset="1" stop-color="#297588"/>
      </linearGradient>
    </defs>
    <path stroke="#ffda87" stroke-dasharray="3 5"/>
    <g>
      <circle r="43" fill="#102338" stroke="#ffda87" stroke-opacity=".6"/>
      <path d="M-28 1A28 28 0 0 1 28 1" fill="none" stroke="#eedec6" stroke-width="10" stroke-linecap="round"/>
      <path d="M-22 1A22 22 0 0 1 22 1" fill="none" stroke="#b0c3cc" stroke-width="2"/>
      <g>
        <path d="M-12 12Q-7 22 -8 39H8Q7 22 12 12Z" fill="url(#hipShaft)"/>
        <circle r="18" fill="url(#hipBall)"/>
        <path d="M0 -13V0" stroke="#15435a" stroke-width="3" stroke-linecap="round"/>
        <circle r="3" fill="#ffda87" stroke="#15435a"/>
      </g>
      <g fill="none" stroke-linecap="round">
        <path stroke="#0a2132" stroke-width="5"/>
        <path stroke="#ffda87" stroke-width="2"/>
        <circle r="3.4" fill="#83fff5" stroke="#0a2132" stroke-width="1.6"/>
      </g>
      <text y="-51" text-anchor="middle" fill="#ffda87">Hip socket</text>
    </g>`
  const [,leader,dial]=detail.children
  const shaft=dial.querySelector('g'),title=dial.lastElementChild
  const sweep=shaft.nextElementSibling
  const [outline,arc,tip]=sweep.children
  guide.svg.append(detail)
  return {
    remove:guide.remove,
    draw(project,scale,frame){
      guide.draw(project,scale,frame)
      const [x,y]=project(hip)
      const view=socketView([x,y],scale,frame)
      detail.setAttribute('display',view?'inline':'none')
      if(!view)return
      const {cx,cy,size,angle}=view
      leader.setAttribute('d',`M${x} ${y}L${cx} ${cy}`)
      dial.setAttribute('transform',`translate(${cx} ${cy}) scale(${size})`)
      title.setAttribute('font-size',Math.max(14,13/size))
      shaft.setAttribute('transform',`rotate(${angle})`)
      // Keep the neutral tick above the moving bone. Even a small
      // extension hides a reference drawn behind the shaft.
      const radians=angle*Math.PI/180
      const dx=-36*Math.sin(radians),dy=36*Math.cos(radians)
      sweep.setAttribute('opacity',Math.min(1,Math.abs(angle)/8))
      const path=`M0 25V40M0 36A36 36 0 0 ${angle>0?1:0} ${dx} ${dy}`
      outline.setAttribute('d',path)
      arc.setAttribute('d',path)
      tip.setAttribute('cx',dx)
      tip.setAttribute('cy',dy)
    }
  }
}
