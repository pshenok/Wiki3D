import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,cyl,bead,trim,circle,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),oak=paint(0x87442e,.118,.47),wood=paint(0x5e3024,.117,.417)
  const bulbs=group(root,[1.366,1.761,0]),neck=group(root,[.12,0,.087]),sand=group(root,[.372,-1.878,.964])
  const amber=paint(0xffac31,.056,.71),pale=paint(0xffd975,.044,.723)
  const glass=new T.MeshStandardMaterial({color:0x77dfef,metalness:.137,roughness:.129,transparent:true,opacity:.154,depthWrite:false,side:T.DoubleSide})
  const profile=[[.104,0],[.114,.129],[.207,.323],[1.276,1.375],[1.354,1.495],[1.365,2.104],[1.321,2.243],[1.239,2.349],[1.109,2.417],[.043,2.421]]
  for(const s of [-1,1]){
    const points=profile.map(([r,y])=>new T.Vector2(r,s*y))
    mesh(bulbs,glass,new T.LatheGeometry(points,52))
    for(const [r,y] of [[1.325,2.221],[.138,.206],[1.342,1.466]])
      trim(bulbs,new T.MeshBasicMaterial({color:0x92d9e8}),r,.013,0,y*s,0,64).rotation.x=Math.PI/2
    for(const [r,y,h,m] of [[1.382,2.428,.128,brass],[2.127,2.591,.249,oak],[2.137,2.715,.049,brass],[1.986,2.811,.164,wood]])
      cyl(root,m,r,h,0,s*y,0,64,'y')
  }
  circle(3,1.762,(x,z)=>{
    cyl(root,oak,.094,5.133,x,0,z,20,'y')
    for(const s of [-1,1]){
      for(const [r,y,h,m] of [[.143,2.194,.36,brass],[.239,2.423,.129,wood],[.153,2.928,.102,brass],[.129,1.118,1.244,wood]])
        cyl(root,m,r,h,x,y*s,z,22,'y')
      bead(root,brass,.163,x,s*1.946,z,18)
    }
  },1.792)
  trim(neck,brass,.151,.034,0,0,0).rotation.x=Math.PI/2
  const conical=mesh(sand,amber,new T.ConeGeometry(1,1,52).rotateZ(Math.PI))
  const bed=cyl(sand,amber,1.279,1,0,-2.13,0,52,'y')
  const pile=mesh(sand,pale,new T.ConeGeometry(1,.411,52))
  const grains=Array.from({length:47},(_,i)=>bead(sand,i%3?pale:amber,.032,0,0,0,7))
  function update(t=0){
    const u=t%10/10
    const h=1.348*Math.cbrt(1-u),r=1.178*h/1.348
    conical.scale.set(r,h,r)
    conical.position.y=h/2+.172
    const ph=.411*Math.cbrt(u),height=.2976*u
    bed.position.y=-2.218+height/2
    bed.scale.y=Math.max(height,.001)
    pile.scale.setScalar(Math.max(.001,Math.cbrt(u)))
    pile.position.y=-2.218+height+ph/2
    grains.forEach((g,i)=>{
      const p=(t*1.396+i*.057)%1
      g.position.set(.041*Math.sin(i*12.271),.198-(2.416-height-ph)*p*p,.044*Math.cos(i*17.376))
    })
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0,0,7.751,.278,.181],
      bulbs:[0,.178,0,6.377,.28,.167],
      neck:[0,0,0,1.772,-.576,.014],
      sand:[0,-1.046,0,3.992,.647,.223]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{bulbs,neck,sand},update,view}
}
