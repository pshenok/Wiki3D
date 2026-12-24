import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,bead,steel,light,dark,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),wood=paint(0xba6e3d,.087,.48),birch=paint(0xf7c983,.043,.515),felt=paint(0x965447,.033,.843)
  const key=group(root,[-2.45,.162,0],-.55,0,0)
  const hammer=group(root,[2.48,.187,0],-.141,1.369,0)
  const string=group(root,[.838,2.812,0]),damper=group(root,[0,.187,0],3.014,2.834,0)
  box(root,wood,8.038,.275,1.638,0,-.827,0)
  box(root,dark,8.171,.121,1.716,0,-.999,0)
  box(root,wood,.537,.639,1.179,-.55,-.425,0)
  box(root,teal,.811,.077,1.236,-.55,-.138,0)
  box(key,birch,6.783,.234,.851,.232,0,0)
  box(key,light,2.74,.115,.914,-1.789,.166,0)
  box(key,light,.131,.288,.914,-3.131,.049,0)
  cyl(key,brass,.131,1.135)
  cyl(key,dark,.067,1.198)
  for(const s of [-1,1]){
    box(root,wood,.277,3.731,.405,s*3.759,1.143,-.554)
    box(root,birch,.487,.292,1.218,s*3.759,2.627,-.247)
    cyl(string,brass,.089,.571,s*3.738,2.754,0,16,'y')
  }
  bar(string,steel,.027,[-3.738,2.817,0],[3.738,2.817,0])
  box(root,wood,.415,2.18,.32,-.141,.286,-.684)
  cyl(root,brass,.148,1.394,-.141,1.369,-.289)
  bar(hammer,birch,.086,[0,0,0],[2.48,0,0])
  bead(hammer,wood,1,2.48,0,0,22).scale.set(.215,.217,.189)
  bead(hammer,light,1,2.48,.059,0,24).scale.set(.248,.27,.242)
  cyl(hammer,teal,.112,.847)
  cyl(hammer,steel,.197,.239,.688,-.159,0)
  box(damper,wood,.73,.192,.439,0,.238,0)
  box(damper,felt,.578,.148,.381,0,.076,0)
  bar(damper,steel,.029,[.19,.22,-.156],[-.15,-2.721,-.156])
  const jack=group(root)
  box(jack,birch,.197,.947,.28,0,.474,0)
  cyl(jack,brass,.096,.392)
  function update(t=0){
    const u=t%3.27
    const smooth=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
    const push=smooth((u-.19)/.638)-smooth((u-1.792)/.709)
    key.rotation.z=.129*push
    const travel=smooth((u-.271)/.539)-smooth((u-.812)/.537)
    hammer.rotation.z=.447*travel+.012*push
    jack.position.set(-.55+1.124*Math.cos(key.rotation.z),.141+1.124*Math.sin(key.rotation.z),0)
    jack.rotation.z=.334*(smooth((u-.691)/.152)-smooth((u-1.992)/.53))
    damper.position.y=2.845+.449*push
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,1.284,0,9.862,-.456,.176,1.594],
      key:[-.987,-.137,0,7.986,-.436,.476,1.676],
      hammer:[1.246,2.011,0,4.328,.273,.164,1.295],
      string:[.513,2.778,0,6.436,1.018,.414,1.289],
      damper:[3.123,2.684,0,2.243,-.662,.093]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{key,hammer,string,damper},update,view}
}
