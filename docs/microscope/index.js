import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,plate,circle,steel,light,dark,charcoal,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),ivory=paint(0xe9dec1,.24),glass=paint(0x2face8,.23,.147)
  const eyepiece=group(root,[-.748,2.981,.222]),objectives=group(root,[-.181,.628,.583]),stage=group(root,[-.883,.028,.741])
  const x=-.748
  const arm=new T.Shape()
  arm.moveTo(.499,-2.338).quadraticCurveTo(2.356,.781,.683,1.299).lineTo(-.647,1.299)
  arm.lineTo(-.647,1.93).lineTo(.623,1.93).bezierCurveTo(2.234,1.93,2.734,.54,1.55,-2.419).closePath()
  plate(root,ivory,arm,.912,0,0,0,.069)
  for(const [y,w,d,h,m] of [[-2.728,4.324,2.657,.171,dark],[-2.515,4.409,2.718,.311,ivory],[-2.322,4.156,2.571,.104,teal]])
    box(root,m,w,h,d,0,y,0)
  cyl(root,dark,.584,.258,x,-2.14,0,42,'y')
  cyl(root,brass,.443,.141,x,-1.987,0,42,'y')
  cyl(root,new T.MeshBasicMaterial({color:0xffedaf}),.391,.071,x,-1.908,0,38,'y')
  for(const [y,r,h,m] of [[1.632,.408,1.358,ivory],[1.116,.457,.154,teal],[2.28,.431,.139,brass],[2.533,.305,.391,steel],[2.813,.337,.287,dark],[2.973,.379,.078,charcoal],[3.024,.248,.048,glass]])
    cyl(eyepiece,m,r,h,x,y,0,36,'y')
  const turret=group(objectives,null,x+.447,.838,0)
  cyl(turret,dark,.78,.334,0,0,0,46,'y')
  cyl(turret,brass,.802,.074,0,-.131,0,46,'y')
  circle(3,.447,(u,v,a,i)=>{
    const z=.622+i*.094
    cyl(turret,steel,.202,z,u,-.159-z/2,v,24,'y',.252)
    cyl(turret,[paint(0xe6323c),brass,teal][i],.229,.117,u,-z+.009,v,24,'y')
    cyl(turret,dark,.157,.213,u,-z-.224,v,24,'y')
    cyl(turret,glass,.113,.027,u,-z-.336,v,24,'y')
  },Math.PI)
  for(const s of [-1,1]){
    cyl(root,dark,.41,.374,1.604,-.67,.524*s)
    cyl(root,steel,.262,.295,1.604,-.67,.743*s)
  }
  const knob=group(root,null,1.604,-.67,.932)
  cyl(knob,teal,.197,.124)
  box(knob,light,.056,.17,.031,0,.064,.068)
  box(stage,dark,3.453,.194,1.884,-.261,0,0)
  box(stage,glass,1.842,.057,.669,x,.126,0)
  cyl(stage,brass,.128,.023,x,.169,0,22,'y')
  for(const s of [-1,1])box(stage,steel,.117,.071,1.043,x+s*.771,.166,-.228)
  cyl(stage,dark,.362,.278,x,-.209,0,28,'y')
  function update(t=0){
    const p=t*.47,u=p%1,q=Math.max(0,(u-.641)/.359)
    turret.rotation.y=(Math.floor(p)+q*q*(3-2*q))*tau/3
    const a=Math.sin(Math.min(u/.641,1)*Math.PI)
    stage.position.y=-1.169+.221*a
    knob.rotation.z=2.316*a
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.094,0,7.467,-.636,.258],
      eyepiece:[-.748,2.083,0,2.966,-.36,.498],
      objectives:[-.351,.291,0,2.911,-.717,-.279],
      stage:[-.448,-1.063,0,4.421,-.654,.362,1.215]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{eyepiece,objectives,stage},update,view}
}
