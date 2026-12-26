import {bendDegrees,hingeScene,restGuide,wrist} from './hinge.js'

// Illustrate flexion and extension only. Treat the hand as one unit,
// without simulating motion between the individual carpal bones.
// https://graphics.cs.cmu.edu/nsp/course/16848-s24/lectures/03.humanHand.pdf#page=6
export function bend(t){
  if(t===0||t===.5||t===1)return 0
  return Math.sin(2*Math.PI*t)*Math.PI/6
}
export function wristScene(parts){
  return hingeScene(parts,'forearm',wrist,bend,[.21,.69,-.1],[.34,.93,.2])
}

export const wristMotion={
  measure:t=>bendDegrees(bend(t)),
  guide:viewer=>restGuide(viewer,wrist,[.278,.733,.093],bend),
  name:'wrist',label:'Bend wrist',mid:[.25,.908,.038],yaw:-1.27,
  scale:(w,h,mobile)=>Math.min(w/.44,h*(mobile?1.4:1.6)),
  keywords:'flexion extension palm fingers',
  steps:[
    {from:0,at:0,plain:'Watch the fingertips while the forearm stays still.',text:'Gold marks where the fingertips start in side view.'},
    {from:.12,at:.25,text:'The palm bends toward the forearm (flexion).'},
    {from:.30,at:.50,text:'The hand returns. The forearm stays still.'},
    {from:.51,at:.75,text:'The hand bends back at the wrist (extension).'},
    {from:.80,at:1,text:'The fingers return to their starting position.'}
  ]
}
