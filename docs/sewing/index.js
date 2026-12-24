import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,annulus,plate,circle,steel,dark,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),enamel=paint(0x134449,.51,.254),wood=paint(0x9b5232,.128),red=paint(0xf43f53,.1)
  const wheel=group(root,[2.992,1.154,.41]),needle=group(root,[-1.821,-.223,.02]),bobbin=group(root,[-1.821,-1.717,.183])
  const bed=group(root),base=group(root),cloth=group(root)
  box(base,wood,6.672,.604,2.598,0,-1.739,0)
  box(base,brass,6.684,.057,2.602,0,-1.534,0)
  box(base,enamel,6.218,.226,2.273,0,-1.329,0)
  const arm=new T.Shape()
  arm.moveTo(-2.364,.201).lineTo(-2.364,1.185).quadraticCurveTo(-2.372,1.666,-1.926,1.666)
  arm.lineTo(1.718,1.666).quadraticCurveTo(2.198,1.666,2.198,1.229)
  arm.lineTo(2.198,-.438).quadraticCurveTo(2.192,-.959,2.665,-1.18)
  arm.lineTo(.694,-1.18).quadraticCurveTo(1.258,-.857,1.258,-.45)
  arm.lineTo(1.258,.238).quadraticCurveTo(1.258,.861,.644,.861)
  arm.lineTo(-.958,.861).quadraticCurveTo(-1.334,.834,-1.334,.201)
  arm.closePath()
  plate(bed,enamel,arm,1.158,0,0,0,.086)
  box(bed,brass,4.017,.042,.047,-.05,1.527,.585)
  box(bed,brass,3.246,.034,.047,.213,1.047,.585)
  trim(bed,brass,.279,.043,1.784,-.291,.611)
  circle(8,.172,(x,y)=>bead(bed,brass,.056,1.784+x,-.291+y,.624,10))
  cyl(bed,brass,.146,.094,-1.842,.85,.61)
  cyl(bed,steel,.082,.202,-1.842,.85,.698)
  cyl(bed,steel,.125,1.291,2.496,1.269,0,24,'x')
  const spinning=group(wheel,null,2.794,1.269,0)
  spinning.rotation.y=Math.PI/2
  const rim=group(spinning)
  annulus(rim,enamel,.833,1.009,.276)
  for(const s of [-1,1])trim(rim,brass,.966,.036,0,0,s*.14)
  circle(8,1,(x,y)=>bar(rim,steel,.059,[0,0,0],[.864*x,.864*y,0]))
  cyl(rim,brass,.254,.463)
  bead(rim,steel,.137,0,0,.199)
  cyl(bed,steel,.054,.984,.598,2.113,0,18,'y')
  for(const y of [1.819,2.432])cyl(bed,brass,.339,.064,.598,y,0,28,'y')
  for(let i=0;i<12;i++)cyl(bed,red,.267,.046,.598,1.871+i*.046,0,24,'y')
  bar(bed,red,.023,[.598,2.14,.248],[-1.846,1.793,.66])
  bar(bed,red,.023,[-1.846,1.793,.66],[-1.92,.823,.69])
  box(cloth,paint(0x2276cd,.046,.77),2.731,.073,3.266,-1.863,-1.173,0)
  const seams=[]
  for(let i=0;i<10;i++)seams.push(box(cloth,red,.058,.029,.124,-1.821,-1.127,0))
  cyl(bed,steel,.074,1.311,-1.565,-.411,-.146,16,'y')
  box(bed,steel,.203,.075,.562,-1.565,-1.081,-.081)
  const driver=group(needle,null,-1.821,0,0)
  cyl(driver,steel,.089,1.52,0,.267,0,20,'y')
  cyl(driver,brass,.132,.231,0,-.495,0,16,'y')
  cyl(driver,steel,.036,.686,0,-.925,0,14,'y')
  cyl(driver,steel,.007,.12,0,-1.32,0,12,'y',.038)
  const thread=group(needle,null,-1.924,.82,.69)
  bar(thread,red,.016,[0,0,0],[.092,-.95,-.648])
  cyl(bobbin,teal,.237,.264,-1.821,-1.743,0)
  for(const s of [-1,1]){
    cyl(bobbin,steel,.271,.043,-1.821,-1.743,.152*s)
    cyl(bobbin,dark,.101,.062,-1.821,-1.743,.176*s)
  }
  const hook=group(bobbin,null,-1.821,-1.743,0)
  mesh(hook,brass,new T.TorusGeometry(.404,.066,9,35,4.872))
  cyl(hook,brass,.066,.203,.404,-.101,0,10,'y',.002).rotation.z=Math.PI
  function update(t=0,focus=''){
    base.visible=focus!=='bobbin'
    cloth.visible=base.visible
    const a=2.763*t,q=Math.cos(a)
    rim.rotation.z=a
    hook.rotation.z=-2*a+.375
    driver.position.y=.213+.351*q
    thread.scale.y=(2.054-driver.position.y)/.95
    const u=(a/tau)%1,s=Math.min(1,Math.max(0,(u-.72)/.28))
    seams.forEach((o,i)=>{o.position.z=-.189*(i+s);o.visible=o.position.z> -1.61})
    needle.userData.anchor=[-1.821,driver.position.y-.536,0]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.143,0,8.437,.641,.257,1.236],
      wheel:[2.69,1.189,0,3.499,1.133,.258],
      needle:[-1.814,-.491,0,2.594,.221,.122],
      bobbin:[-1.831,-1.468,0,1.934,.562,.113]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{wheel,needle,bobbin},update,view}
}
