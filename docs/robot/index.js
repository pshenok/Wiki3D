import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,trim,circle,steel,light,dark,charcoal,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),orange=paint(0xff8326,.34,.26),grey=paint(0x425368)
  const shoulder=group(root,[.89,0,.346],-1.538,-1.047,0)
  const elbow=group(shoulder,[.006,0,.558],2.795,0,0)
  const gripper=group(elbow,[0,-.873,.11],2.499,0,0)
  const jaws=[]
  for(const [y,r,h,m] of [[-2.496,1.236,.196,dark],[-2.261,1.046,.314,grey],[-1.971,.94,.281,orange],[-1.775,.809,.145,steel]])
    cyl(root,m,r,h,-1.538,y,0,40,'y')
  circle(10,1.119,(x,z)=>cyl(root,steel,.08,.079,x-1.538,-2.36,z,6,'y'))
  box(root,dark,1.208,.715,1.361,-1.538,-1.444,0)
  for(const [g,len,r] of [[shoulder,2.795,.628],[elbow,2.499,.488],[gripper,0,.372]]){
    cyl(g,orange,r,1.92*r)
    for(const s of [-1,1]){
      cyl(g,grey,.82*r,.25*r,0,0,s*r)
      cyl(g,steel,.63*r,.139*r,0,0,s*1.17*r)
      cyl(g,dark,.491*r,.094*r,0,0,s*1.27*r)
      trim(g,teal,.39*r,.04*r,0,0,s*1.33*r)
      cyl(g,brass,.193*r,.095*r,0,0,s*1.33*r,6)
      circle(7,.731*r,(x,y)=>cyl(g,steel,.05*r,.048*r,x,y,s*1.123*r,6))
    }
    if(!len)continue
    box(g,orange,len,r*1.24,r*1.17,len/2,0,0)
    box(g,grey,len*.56,.417*r,1.185*r,len*.526,0,0)
    box(g,dark,len*.52,.763*r,r*.863,len*.53,r*.438,0)
    for(let j=0;j<6;j++)box(g,steel,.096,.161*r,1.245*r,len*.401+.142*j,0,0)
    for(const s of [-1,1])bar(g,grey,.042,[.313,-.41*r,s*.638*r],[len-.269,-.41*r,s*.638*r])
  }
  cyl(gripper,steel,.169,.475,0,-.395,0,32,'y')
  box(gripper,dark,1.23,.249,.373,0,-.698,0)
  box(gripper,steel,1.12,.083,.425,0,-.714,0)
  for(const s of [-1,1]){
    const jaw=group(gripper,null,s*.342,-.838,0)
    box(jaw,teal,.192,.593,.33,0,-.193,0)
    box(jaw,charcoal,.064,.294,.281,-s*.114,-.332,0)
    cyl(jaw,light,.062,.056,0,0,.171,8)
    jaws.push(jaw)
  }
  const center=g=>g.getWorldPosition(new T.Vector3()).toArray()
  function update(t=0){
    const u=.5-.5*Math.cos(t*1.28)
    shoulder.rotation.z=1.96-.735*u
    elbow.rotation.z=-2.11+.352*u
    gripper.rotation.z=-shoulder.rotation.z-elbow.rotation.z
    jaws.forEach((jaw,i)=>jaw.position.x=(2*i-1)*(.155+.317*Math.pow(Math.cos(.64*t),4)))
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,-.068,0,7.135,.538,.248,1.06],
      shoulder:[-1.538,-1.153,0,3.396,-.42,.29],
      elbow:[...center(elbow),2.785,.49,.336],
      gripper:[...center(gripper).map((v,i)=>i===1?v-.529:v),2.613,.501,.054]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{shoulder,elbow,gripper},update,view}
}
