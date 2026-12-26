import {bendDegrees,hingeScene,restGuide} from './hinge.js'

// Approximate the ankle as a hinge through the talus. This isolates
// up/down motion and holds the foot bones together for comparison.
// https://openstax.org/books/anatomy-and-physiology/pages/9-5-types-of-body-movements
export const ankle=[.075,.062,-.026]
export function tilt(t){
  if(t===0||t===.5||t===1)return 0
  const wave=Math.sin(2*Math.PI*t)
  return wave*(20-5*wave)*Math.PI/180
}
export function ankleScene(parts){
  return hingeScene(parts,'shin',ankle,tilt,[.04,-.07,-.11],[.18,.12,.16])
}

export const ankleMotion={
  measure:t=>bendDegrees(tilt(t)),
  guide:viewer=>restGuide(viewer,ankle,[.117,.013,.135],tilt),name:'ankle',label:'Tilt foot',mid:[.09,.183,.03],yaw:-1.33,
  scale:(w,h,mobile)=>Math.min(w/.42,h*(mobile?1.26:1.43)),
  keywords:'dorsiflexion plantar flexion toes',
  steps:[
    {from:0,at:0,plain:'Watch the toes while the shin stays still.',text:'In side view, gold marks where the toes start.'},
    {from:.12,at:.25,text:'The foot lifts toward the shin (dorsiflexion).'},
    {from:.30,at:.50,text:'The foot returns. The lower leg stays still.'},
    {from:.51,at:.75,text:'The foot points down (plantar flexion).'},
    {from:.80,at:1,text:'The toes rise back to the starting position.'}
  ]
}
