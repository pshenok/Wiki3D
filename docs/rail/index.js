// A rigid wheelset rolling back and forth along a straight length of track.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,trim,annulus,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'

const G=1.938,R=1.245,railLength=8.87
const iron=paint(0x536a82,.62,.338),blue=paint(0x286188,.42,.32),ink=paint(0x162234,.46,.39)
const polished=paint(0xd7e3ed,.74,.196),gold=paint(0xffa82c,.47,.32),rim=paint(0xe47f2d,.58,.27)
const brown=paint(0x96583d,.12,.692),wood=paint(0x764231,.11,.712)
const signs=[-1,1]
function lathe(g,m,profile){
  const points=profile.concat([profile[0]]).map(([r,z])=>new T.Vector2(r,z))
  mesh(g,m,new T.LatheGeometry(points,64).rotateX(Math.PI/2))
}

function wheelset(wheels,axle,flanges){
  cyl(axle,steel,.209,5.63,0,0,0,56)
  for(const s of signs){
    const wheel=group(wheels,null,0,0,s*G)
    const flange=group(flanges,null,0,0,s*G)
    const shaft=group(axle,null,0,0,s*G)
    if(s<0)for(const g of [wheel,flange,shaft])g.rotation.y=Math.PI
    // Tread radius grows toward the inside of the track. It is R at z=0.
    lathe(wheel,polished,[[1.068,-.187],[1.248,-.197],[R+.008,-.157],
      [R-.011,.221],[1.174,.282],[1.079,.281]])
    lathe(wheel,iron,[[.287,-.24],[.541,-.17],[.957,-.191],
      [1.114,-.169],[1.114,.237],[1.047,.273],[.917,.223],[.856,.125],[.571,.101],[.425,.219],[.29,.226]])
    annulus(wheel,blue,.437,.933,.112,.131)
    trim(wheel,dark,.834,.036,0,0,.183,64)
    trim(wheel,light,.516,.019,0,0,.196,64)
    cyl(wheel,dark,.406,.588,0,0,.035)
    cyl(wheel,blue,.352,.658,0,0,.051)
    trim(wheel,gold,.378,.039,0,0,.326)
    circle(8,.687,(x,y,a,i)=>{
      cyl(wheel,i===0?gold:ink,.094,.038,x,y,.202,16)
      cyl(wheel,i===0?light:dark,.059,.039,x,y,.217,14)
    })
    // The colored lip is a visual identification aid. It is part of the wheel.
    lathe(flange,rim,[[1.026,-.282],[1.359,-.282],[1.407,-.238],[1.407,-.197],[1.361,-.161],[1.302,-.154],[R+.008,-.129],[1.079,-.145]])
    trim(flange,gold,1.37,.022,0,0,-.176,72)
    cyl(shaft,dark,.276,.472,0,0,-.581)
    cyl(shaft,iron,.233,.365,0,0,-.954)
    trim(shaft,teal,.271,.027,0,0,-.744)
    cyl(shaft,iron,.267,.371,0,0,.543)
    cyl(shaft,steel,.315,.091,0,0,.691)
    cyl(shaft,gold,.271,.097,0,0,.776)
    cyl(shaft,iron,.187,.109,0,0,.831,6)
    cyl(shaft,dark,.104,.071,0,0,.904,6)
  }
}

// Combine the individual ballast stones into one low-poly mesh.
function bed(g){
  const shale=paint(0x485664,.01,.89)
  box(g,shale,8.786,.324,5.785,0,-.864,0)
  const stone=new T.IcosahedronGeometry(1),p=stone.attributes.position
  const pos=[]
  let seed=13294
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const shape=new T.Matrix4(),v=new T.Vector3()
  for(let i=0;i<530;i++){
    const x=(rnd()-.5)*8.58,z=(rnd()-.5)*5.53,r=.064+.074*rnd()
    shape.makeRotationFromEuler(new T.Euler(rnd()*3,rnd()*3,rnd()*3))
    for(let k=0;k<p.count;k++){
      v.fromBufferAttribute(p,k).applyMatrix4(shape).multiplyScalar(r)
      pos.push(v.x+x,v.y*.62-.663,v.z+z)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.computeVertexNormals()
  mesh(g,paint(0x65707c,.04,.84),geometry)
}

function track(g){
  bed(g)
  for(const s of signs){
    const rail=group(g,null,0,0,s*G)
    box(rail,iron,railLength,.079,.452,0,-.345,0)
    box(rail,iron,railLength,.272,.094,0,-.197,0)
    box(rail,steel,railLength,.108,.233,0,-.081,0)
    box(rail,polished,railLength,.035,.192,0,-.0175,0)
    for(const a of signs)box(rail,iron,railLength,.049,.124,0,-.292,.086*a).rotation.x=a*.38
  }
  for(let i=-4;i<=4;i++){
    const sleeper=group(g,null,.939*i,0,0)
    box(sleeper,i%2?wood:brown,.465,.259,5.27,0,-.572,0)
    for(const s of signs){
      box(sleeper,ink,.418,.059,.794,0,-.413,s*G)
      for(const a of signs){
        const z=s*G+.302*a
        box(sleeper,gold,.163,.108,.213,0,-.336,z)
        cyl(sleeper,iron,.066,.124,0,-.264,z,6,'y')
      }
    }
  }
}

export function create(){
  const root=new T.Group()
  const wheels=group(root,[0,.61,G+.215]),axle=group(root,[0,.192,-.237])
  const flanges=group(root,[0,.728,-G+.207]),rails=group(root,[2.814,0,G])
  track(rails)
  const rotors=[wheels,axle,flanges].map(parent=>group(parent))
  wheelset(...rotors)
  function update(t=0,id=''){
    const x=1.945*Math.sin(.869*t-.24)
    for(const rotor of rotors){
      rotor.parent.position.set(x,R,0)
      rotor.rotation.z=-x/R
    }
    wheels.userData.anchor=[.687*Math.cos(-x/R),.687*Math.sin(-x/R),G+.23]
    flanges.userData.anchor=id==='flanges'?[0,-1.358,-G+.223]:[-.07,1.347,-G+.223]
    rails.userData.anchor=[x>1.311?-2.877:2.877,0,G]
  }
  function view(id,aspect=1){
    const x=axle.position.x
    switch(id){
      case 'wheels':return {center:[x,R,G],span:3.674,yaw:.71,pitch:.202}
      case 'axle':return {center:[x,R,0],span:5.97/Math.max(1,Math.min(1.346,aspect)),yaw:1.306,pitch:.434}
      case 'flanges':return {center:[x,.679,-G+.081],span:2.95,yaw:-.598,pitch:.163}
      case 'rails':return {center:[.456,-.284,.601],span:6.878,yaw:-1.143,pitch:.437}
      default:return {center:[0,.503,0],span:Math.max(7.987,11.868/Math.max(1,aspect)),yaw:-.846,pitch:.394}
    }
  }
  update()
  return {root,targets:{wheels,axle,flanges,rails},update,view}
}
