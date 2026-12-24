import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,plate,steel,light,dark,brass,teal,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),fixed=group(root,[2.022,1.238,.314]),slider=group(root,[1.996,-.189,.27]),worm=group(root,[.438,.073,.273])
  const s=new T.Shape()
  s.moveTo(-3.925,-.623).quadraticCurveTo(-4.602,-.119,-3.921,.414)
  s.lineTo(-.529,.42).quadraticCurveTo(-.041,.457,.128,1.164)
  s.quadraticCurveTo(.376,1.71,1.413,1.637).lineTo(2.689,1.282).lineTo(2.676,.939)
  s.lineTo(1.192,.939).lineTo(.984,.673).lineTo(.984,-.963).lineTo(-.41,-.517).closePath()
  const opening=new T.Path()
  opening.moveTo(.114,-.479).lineTo(.823,-.479).lineTo(.823,.557).lineTo(.114,.557).closePath()
  s.holes.push(opening)
  const hole=new T.Path()
  hole.absarc(-3.743,-.111,.232,0,tau,true)
  s.holes.push(hole)
  plate(fixed,steel,s,.577,0,0,0,.064)
  for(const z of [-.309,.309]){
    box(fixed,teal,2.961,.52,.081,-1.847,-.082,z)
    for(let i=0;i<12;i++)box(fixed,dark,.073,.373,.091,-3.139+i*.231,-.081,z).rotation.z=-.247
  }
  box(fixed,dark,1.404,.071,.628,1.974,.892,0)
  const low=new T.Shape()
  low.moveTo(.988,.003).lineTo(2.643,.003).lineTo(2.642,-.323).lineTo(1.389,-.796).lineTo(1.018,-.691).closePath()
  plate(slider,light,low,.491,0,0,0,.042)
  box(slider,dark,1.508,.049,.545,1.897,.031,0)
  box(slider,steel,.198,2.681,.297,.936,.119,0)
  for(let i=0;i<13;i++)box(slider,dark,.169,.079,.282,.773,-1.087+.193*i,0)
  cyl(worm,dark,.084,1.109,.44,.042,0,16,'y')
  const cog=group(worm,null,.44,.042,0)
  cyl(cog,brass,.199,.813,0,0,0,28,'y')
  const thread=[]
  for(let i=0;i<=112;i++){
    const a=tau*i/28
    thread.push(new T.Vector3(.233*Math.cos(a),.193*i/28-.386,.233*Math.sin(a)))
  }
  mesh(cog,brass,new T.TubeGeometry(new T.CatmullRomCurve3(thread),112,.046,7))
  function update(t=0){
    const h=-.512+.507*Math.cos(.972*t)
    slider.position.y=h
    cog.rotation.y=tau*h/.193
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.682,.038,0,8.339,-.374,.323,1.726],
      fixed:[1.299,.831,0,4.041,.286,.392,1.23],
      slider:[1.568,-.279,0,3.984,.574,.189],
      worm:[.613,.042,0,1.931,.18,.239]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{fixed,slider,worm},update,view}
}
