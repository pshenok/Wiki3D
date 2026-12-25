import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,plate,steel,dark,charcoal,copper,tau} from '../gears/parts.js'
import {scene} from '../lib/organics.js'

export function create(){
  const {root,batch}=scene()
  const yellow=paint(0xffb522,.21,.352),glass=paint(0x266183,.45,.147),iron=paint(0x48586f)
  const tracks=group(root,[-2.18,-1.856,.961])
  const boom=group(root,[1.62,.746,.156],-.904,-.421,0),stick=group(boom,[1.493,0,.205],4.019,0,0)
  const bucket=group(stick,[.479,-.362,.56],2.631,0,0)
  for(const s of [-1,1]){
    const g=group(tracks,null,-2.018,-1.855,s*.789),r=.499
    box(g,iron,3.118,.798,.514,0,0,0)
    for(const side of [-1,1]){
      cyl(g,charcoal,.452,.586,1.56*side,0,0)
      box(g,charcoal,3.12,.043,.586,0,.431*side,0)
    }
    for(let i=0;i<7;i++){
      const x=(i-3)*.517,h=Math.abs(i-3)===3
      cyl(g,charcoal,h?.457:.253,.563,x,h?0:-.16,0,24)
      cyl(g,yellow,h?.324:.154,.646,x,h?0:-.16,0,20)
      cyl(g,iron,h?.214:.093,.684,x,h?0:-.16,0,8)
    }
    for(let i=0;i<36;i++){
      const a=i%18,p=i>=18?-1:1
      if(a<12)box(g,dark,.232,.097,.754,(a-6)*.26*p,r*p,0)
      else{
        const theta=(a-12)*tau/12
        box(g,dark,.227,.097,.754,p*(1.56+r*Math.sin(theta)),r*p*Math.cos(theta),0).rotation.z=-theta
      }
    }
  }
  box(tracks,dark,2.733,.431,1.748,-2.018,-1.325,0)
  cyl(tracks,iron,1.057,.234,-2.018,-1.043,0,44,'y')
  // Keep every shoe and roller, but submit the fixed undercarriage by material.
  for(const g of tracks.children)if(g.isGroup)batch(g)
  const body=group(root)
  box(body,yellow,3.875,.447,2.144,-2.254,-.717,0)
  box(body,dark,3.87,.12,2.15,-2.254,-.92,0)
  box(body,yellow,1.863,.781,2.128,-3.274,-.146,0)
  for(let j=0;j<7;j++)box(body,dark,.069,.47,2.144,-3.967+.16*j,-.112,0)
  box(body,dark,1.817,1.988,.896,-1.561,.452,.639)
  box(body,glass,1.695,1.455,.956,-1.561,.536,.649)
  box(body,glass,.051,1.455,.797,-.651,.536,.649)
  box(body,yellow,1.951,.113,1.033,-1.561,1.43,.648)
  box(body,dark,.114,1.599,.054,-1.728,.598,1.133)
  box(body,yellow,1.538,.582,.737,-1.79,-.155,-.624)
  const pin=(g,x,y,w=.598)=>{
    cyl(g,dark,.19,w,x,y,0)
    cyl(g,steel,.124,w+.066,x,y,0,6)
  }
  const beam=(g,x,y,u,v,w,d)=>{
    box(g,yellow,Math.hypot(u-x,v-y)+.122,w,d,(x+u)/2,(y+v)/2,0).rotation.z=Math.atan2(v-y,u-x)
  }
  const frame=group(boom)
  frame.name='boom frame'
  beam(frame,0,0,1.611,.794,.461,.377)
  beam(frame,1.611,.794,4.019,0,.523,.377)
  beam(stick,-.55,0,2.631,0,.353,.464)
  for(const [g,x,y] of [[frame,0,0],[frame,1.611,.794],[stick,0,0],[stick,-.479,0]])pin(g,x,y)
  const foot=group(root),tip=group(frame),wrist=group(stick)
  box(foot,iron,.936,.268,.62,-.67,-.596,0)
  pin(foot,-.429,-.495,.62)
  pin(tip,4.019,0)
  pin(wrist,2.631,0)
  // Leave the mouth open between the two cheek plates. Only the back
  // and floor of the scoop span its full width.
  const cheek=new T.Shape()
  cheek.moveTo(-.271,.113)
  cheek.lineTo(.412,.18)
  cheek.quadraticCurveTo(1.08,-1.163,-.162,-1.096)
  cheek.lineTo(-.95,-1.081)
  cheek.quadraticCurveTo(-.11,-.823,-.271,.113)
  for(const side of [-1,1])plate(bucket,iron,cheek,.084,0,0,side*.568,.01)
  const shell=new T.Shape()
  shell.moveTo(.412,.18)
  shell.quadraticCurveTo(1.08,-1.163,-.162,-1.096)
  shell.lineTo(-.95,-1.081)
  shell.lineTo(-.89,-.983)
  shell.lineTo(-.162,-.997)
  shell.quadraticCurveTo(.916,-1.052,.323,.137)
  shell.closePath()
  plate(bucket,dark,shell,1.082,0,0,0,.008)
  box(bucket,iron,.598,.136,1.09,.084,.093,0)
  pin(bucket,0,0,1.268)
  box(bucket,iron,.222,.108,1.215,-.846,-1.027,0)
  const tooth=new T.Shape()
  tooth.moveTo(-1.14,-1.113)
  tooth.lineTo(-.77,-1.113)
  tooth.lineTo(-.77,-.948)
  tooth.lineTo(-.96,-.948)
  tooth.closePath()
  for(let i=-2;i<=2;i++)plate(bucket,steel,tooth,.159,0,0,i*.252,.008).name='tooth'
  // Telescoping rams meet fixed points on either side of each joint.
  function ram(g,a,b,length,name){
    const sleeve=group(g,null,...a),p=new T.Vector3(...a)
    const shaft=cyl(sleeve,steel,.064,1,0,0,0,14,'x')
    sleeve.name=name
    cyl(sleeve,copper,.098,length,length/2,0,0,16,'x')
    cyl(sleeve,dark,.12,.081,length,0,0,20,'x')
    return visible=>{
      sleeve.visible=visible
      const v=b().sub(p),l=v.length()
      sleeve.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize())
      shaft.scale.y=l;shaft.position.x=l/2
    }
  }
  const end=(g,x,y,z)=>new T.Vector3(x,y,z).applyEuler(g.rotation).add(g.position)
  const lift=ram(root,[-.429,-.495,.216],()=>end(boom,1.611,.794,.216),1.03,'lift cylinder')
  const reach=ram(boom,[1.611,.794,.231],()=>end(stick,-.479,0,.231),1.55,'reach cylinder')
  const center=g=>g.getWorldPosition(new T.Vector3()).toArray()
  const interval=tau/(12*.961)
  function update(t=0,id=''){
    const u=Math.cos(t*.961)
    // Hold upstream pivots still so each close-up shows one joint moving.
    foot.visible=tip.visible=id==='boom'
    wrist.visible=id==='stick'
    frame.visible=id!=='bucket'
    body.visible=!id
    tracks.visible=!id||id==='tracks'
    boom.visible=id!=='tracks'
    stick.visible=id!=='boom'
    bucket.visible=id!=='stick'
    boom.rotation.z=.708+.207*(!id||id==='boom'?u:0)
    stick.rotation.z=-1.897+.328*(!id||id==='stick'?u:0)
    bucket.rotation.z=-boom.rotation.z-stick.rotation.z+.228-.57*Math.sin(t*.961)
    lift(!id||id==='boom')
    reach(!id||id==='stick')
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.047,0,11.875,.571,.248,1.47],
      boom:[.862,1.14,0,5.56,.13,.13,1.17],
      stick:[1.4,1.16,0,6.18,.12,.12,1.29],
      bucket:[...center(bucket).map((v,i)=>i===1?v-.426:v),3.23,-1.02,.19],
      tracks:[-2.018,-1.65,0,5.82,.512,.36,1.45]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{boom,stick,bucket,tracks},update,view,interval}
}
