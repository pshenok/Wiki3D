import {hingeScene} from './hinge.js'

// Approximate the ankle as a hinge through the talus. This isolates
// up/down motion and holds the foot bones together for comparison.
// https://openstax.org/books/anatomy-and-physiology/pages/9-5-types-of-body-movements
export const ankle=[.075,.062,-.026]
function tilt(t){
  if(t===0||t===.5||t===1)return 0
  const wave=Math.sin(2*Math.PI*t)
  return wave*(20-5*wave)*Math.PI/180
}
export function ankleScene(parts){
  return hingeScene(parts,'shin',ankle,tilt,[.04,-.07,-.11],[.18,.12,.16])
}

export const ankleMotion={
  guide:ankleGuide,name:'ankle',label:'Tilt foot',mid:[.09,.195,.03],yaw:-1.33,
  scale:(w,h,mobile)=>Math.min(w/.42,h*(mobile?1.32:1.43)),
  steps:[
    {from:0,at:0,text:'In side view, gold marks where the toes start.'},
    {from:.12,at:.25,text:'The foot lifts toward the shin (dorsiflexion).'},
    {from:.30,at:.50,text:'The foot returns. The lower leg stays still.'},
    {from:.51,at:.75,text:'The foot points down (plantar flexion).'},
    {from:.80,at:1,text:'The toes rise back to the starting position.'}
  ]
}

// Mark the resting toe tip from the source mesh. The guide sits behind
// the bones so it disappears under the foot as it returns to neutral.
function ankleGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML='<path stroke="#ffda87" stroke-dasharray="3 5" stroke-width="1.5"/>'+
    '<circle stroke="#ffda87" stroke-width="2" fill="none" r="7"/>'
  const [line,ring]=svg.children
  viewer.prepend(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{rot}){
      svg.setAttribute('opacity',Math.min(1,Math.max(0,3*(Math.abs(rot[6])-.5))))
      const [x,y]=project([.117,.013,.135])
      line.setAttribute('d','M'+project(ankle)+'L'+x+','+y)
      ring.setAttribute('cx',x)
      ring.setAttribute('cy',y)
    }
  }
}
