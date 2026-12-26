import {bendDegrees,hingeScene,restGuide} from './hinge.js'

// Approximate centre of the spherical head of femur_l. Isolate sagittal
// motion at the hip by keeping the pelvis fixed and the knee straight.
// https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements
// https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs
export const hip=[.086,.889,-.022]
export const heel=[.075,.015,-.066]

export function swing(t){
  if(t===0||t===.5||t===1)return 0
  const phase=Math.sin(2*Math.PI*t)
  return phase*(12+30*Math.max(0,phase))*Math.PI/180
}

export function hipScene(parts){
  return hingeScene(parts,'pelvis',hip,swing,[.03,-.03,-.27],[.18,.93,.72])
}

export const hipMotion={
  measure:t=>bendDegrees(swing(t)),
  guide:viewer=>restGuide(viewer,hip,heel,swing,.14),
  name:'hip',label:'Swing leg',mid:[.08,.48,.205],yaw:-1.31,
  scale:(w,h,mobile)=>Math.min(w/1.22,h*(mobile?.69:.76),Math.max(h*.45,(h-105)*.90)),
  keywords:'hip joint leg swing flexion extension thigh socket',
  steps:[
    {from:0,at:0,text:'Gold marks where the heel starts. Watch the hip.'},
    {from:.10,at:.25,text:'Hip flexors pull the thigh forward (flexion).'},
    {from:.32,at:.50,text:'The leg swings back. The knee stays straight.'},
    {from:.51,at:.75,text:'Hip extensors pull the thigh back (extension).'},
    {from:.82,at:1,text:'The heel returns. The pelvis stayed still.'}
  ]
}
