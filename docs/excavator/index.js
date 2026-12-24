import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,plate,steel,dark,charcoal,copper,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),yellow=paint(0xffb522,.21,.352),glass=paint(0x266183,.45,.147),iron=paint(0x48586f)
  const tracks=group(root,[-2.18,-1.856,.961])
  const boom=group(root,[1.62,.746,.156],-.904,-.421,0),stick=group(boom,[1.493,0,.205],4.019,0,0)
  const bucket=group(stick,[.479,-.362,.56],2.631,0,0)
  for(const s of [-1,1]){
    const g=group(tracks,null,-2.018,-1.855,s*.789),r=.499
    box(g,iron,3.118,.798,.514,0,0,0)
    for(const x of [-1.56,1.56])cyl(g,dark,r,.531,x,0,0)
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
  cyl(root,iron,1.057,.234,-2.018,-1.043,0,44,'y')
  box(root,yellow,3.875,.447,2.144,-2.254,-.717,0)
  box(root,dark,3.87,.12,2.15,-2.254,-.92,0)
  box(root,yellow,1.863,.781,2.128,-3.274,-.146,0)
  for(let j=0;j<7;j++)box(root,dark,.069,.47,2.144,-3.967+.16*j,-.112,0)
  box(root,dark,1.817,1.988,.896,-1.561,.452,.639)
  box(root,glass,1.695,1.455,.956,-1.561,.536,.649)
  box(root,glass,.051,1.455,.797,-.651,.536,.649)
  box(root,yellow,1.951,.113,1.033,-1.561,1.43,.648)
  box(root,dark,.114,1.599,.054,-1.728,.598,1.133)
  box(root,yellow,1.538,.582,.737,-1.79,-.155,-.624)
  const pin=(g,x,y,w=.598)=>{
    cyl(g,dark,.19,w,x,y,0)
    cyl(g,steel,.124,w+.066,x,y,0,6)
  }
  const beam=(g,x,y,u,v,w,d)=>{
    box(g,yellow,Math.hypot(u-x,v-y)+.122,w,d,(x+u)/2,(y+v)/2,0).rotation.z=Math.atan2(v-y,u-x)
  }
  beam(boom,0,0,1.611,.794,.461,.377)
  beam(boom,1.611,.794,4.019,0,.523,.377)
  beam(stick,-.55,0,2.631,0,.353,.464)
  for(const [g,x,y] of [[boom,0,0],[boom,1.611,.794],[stick,0,0],[stick,-.479,0]])pin(g,x,y)
  const shape=new T.Shape()
  shape.moveTo(-.271,.113);shape.lineTo(.412,.18);shape.quadraticCurveTo(1.08,-1.163,-.162,-1.096)
  shape.lineTo(-.95,-1.081);shape.quadraticCurveTo(-.11,-.823,-.271,.113)
  plate(bucket,iron,shape,1.21)
  pin(bucket,0,0,1.268)
  for(let i=-2;i<=2;i++)box(bucket,steel,.414,.109,.171,-.865,-1.057,i*.258)
  // Telescoping rams meet fixed points on either side of each joint.
  function ram(g,a,b){
    const sleeve=group(g,null,...a),p=new T.Vector3(...a)
    const shaft=cyl(sleeve,steel,.064,1,0,0,0,14,'x')
    const tube=cyl(sleeve,copper,.098,1,0,0,0,16,'x')
    return ()=>{
      const v=b().sub(p),l=v.length()
      sleeve.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize())
      shaft.scale.y=l;shaft.position.x=l/2
      tube.scale.y=1.009;tube.position.x=.505
    }
  }
  const end=(g,x,y,z)=>new T.Vector3(x,y,z).applyEuler(g.rotation).add(g.position)
  const lift=ram(root,[-.429,-.495,.216],()=>end(boom,1.698,.647,.216))
  const reach=ram(boom,[1.655,.917,.231],()=>end(stick,-.481,0,.231))
  const center=g=>g.getWorldPosition(new T.Vector3()).toArray()
  function update(t=0){
    const u=Math.cos(t*.961)
    boom.rotation.z=.708+.207*u
    stick.rotation.z=-1.897+.328*u
    bucket.rotation.z=-boom.rotation.z-stick.rotation.z+.228-.57*Math.sin(t*.961)
    lift();reach()
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.047,0,11.875,.571,.248,1.47],
      boom:[.759,1.23,0,5.407,.391,.319,1.145],
      stick:[...center(stick).map((v,i)=>i===1?v-.947:v),4.948,.537,.174],
      bucket:[...center(bucket).map((v,i)=>i===1?v-.426:v),3.247,-.838,.273],
      tracks:[-2.018,-1.691,0,5.865,.512,.189,1.363]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{boom,stick,bucket,tracks},update,view}
}
