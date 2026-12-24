import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,trim,plate,steel,light,dark,charcoal,brass,copper,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),red=paint(0xe43732),jaws=group(root,[-2.891,-.742,0]),beam=group(root,[2.436,.537,.111]),vernier=group(root,[.59,.232,.324])
  const X=-2.736,D=1.757,step=.129
  box(beam,steel,6.946,.883,.208,.128,.538,0)
  box(beam,dark,6.872,.077,.031,.128,.846,.108)
  for(let i=0;i<=48;i++){
    const h=i%5?.177:.339
    box(beam,charcoal,.022,h,.026,X+i*step,.422+h/2,.114)
  }
  const left=group(jaws,null,X,0,0),right=group(jaws)
  for(const [obj,s] of [[left,-1],[right,1]]){
    const path=new T.Shape()
    path.moveTo(0,.228).lineTo(.584*s,.228).lineTo(.584*s,-.644).lineTo(.197*s,-1.613).lineTo(0,-1.772).closePath()
    plate(obj,steel,path,.377,0,0,0,.012)
    box(obj,dark,.072,1.877,.403,.039*s,-.779,0)
    const tooth=new T.Shape()
    tooth.moveTo(0,.949).lineTo(s*.428,.949).lineTo(s*.152,1.629).lineTo(0,1.736).closePath()
    plate(obj,light,tooth,.291)
  }
  cyl(jaws,brass,D/2,.94,X+D/2,-.847,0,48)
  cyl(jaws,copper,.689,.962,X+D/2,-.847,0,48)
  trim(jaws,brass,.551,.032,X+D/2,-.847,.482)
  box(vernier,teal,1.641,.503,.529,.656,.134,0)
  box(vernier,light,1.387,.354,.061,.589,.186,.278)
  for(let i=0;i<=10;i++){
    const h=i%5?.185:.294
    box(vernier,i===0?red:charcoal,.023,h,.027,i*.9*step,.369-h/2,.32)
  }
  box(vernier,teal,1.641,.21,.527,.656,1.025,0)
  box(vernier,teal,1.644,1.25,.179,.656,.505,-.19)
  cyl(vernier,steel,.127,.296,1.138,1.209,0,18,'y')
  cyl(vernier,dark,.184,.158,1.138,1.332,0,20,'y')
  function update(t=0){
    const q=.5+.5*Math.cos(1.396*t)
    right.position.x=vernier.position.x=X+D+2.473*q
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[.149,0,0,8.562,.323,.328,1.539],
      jaws:[-1.632,-.598,0,4.506,.212,.277],
      beam:[.119,.609,0,7.651,.097,.186,2.01],
      vernier:[vernier.position.x+.65,.432,.198,2.418,.017,.014]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{jaws,beam,vernier},update,view}
}
