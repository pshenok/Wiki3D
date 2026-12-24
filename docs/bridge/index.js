// A suspension bridge in miniature. One scene unit is shared by every component.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,light,dark,charcoal,brass,teal} from '../gears/parts.js'

const red=paint(0xfa4426,.23),rust=paint(0xa52219,.32),sun=paint(0xff7c49,.24)
const cable=paint(0xff6336,.32),gold=paint(0xffba67,.3)
const stone=paint(0x94a6b4,.08,.74),top=paint(0xd0d2c8,.06,.77)
const asphalt=paint(0x344457,.08,.87),water=paint(0x0786a1,.15,.38)
const deep=paint(0x0a5b82,.14,.42),foam=paint(0x80e4df,.12,.52)
const grass=paint(0x639962,.05,.86),pine=paint(0x0c6650,.05,.86),fir=paint(0x1f8b60,.05,.86)
const X=3.67,W=.73,H=4.62,D=1.68,shore=6.55,limit=7.41
const signs=[-1,1]
const height=x=>Math.abs(x)<=X?2.21+(H-2.21)*(x/X)**2:
  2.0+(H-2.0)*((shore-Math.abs(x))/(shore-X))**1.22

// Batch static pieces by material within each selectable part.
function batch(node){
  const sets=new Map()
  for(const o of node.children){
    if(!o.isMesh)continue
    if(!sets.has(o.material))sets.set(o.material,{p:[],n:[],i:[]})
    const {p,n,i}=sets.get(o.material),offset=p.length/3
    o.updateMatrix()
    const g=o.geometry.applyMatrix4(o.matrix)
    for(const c of g.attributes.position.array)p.push(c)
    for(const c of g.attributes.normal.array)n.push(c)
    if(g.index)for(const k of g.index.array)i.push(k+offset)
    else for(let j=0;j<g.attributes.position.count;j++)i.push(j+offset)
  }
  for(const o of [...node.children])if(o.isMesh)node.remove(o)
  for(const [mat,{p,n,i}] of sets){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    g.setIndex(i)
    mesh(node,mat,g)
  }
}

function terrain(root){
  const land=group(root)
  let seed=581
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const slab=(mat,y,h,x,z,b)=>{
    const s=new T.Shape()
    s.moveTo(-x+b,-z)
    for(const [u,v] of [[x-b,-z],[x,-z+b],[x,z-b],[x-b,z],[-x+b,z],[-x,z-b],[-x,-z+b]])s.lineTo(u,v)
    s.closePath()
    const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false})
    mesh(land,mat,g,0,y,0).rotation.x=-Math.PI/2
  }
  slab(deep,-.50,.31,7.48,2.27,.29)
  slab(water,-.19,.19,7.46,2.25,.28)
  const glints=[foam,paint(0x37b8c8,.19),paint(0x28a8bb,.21),paint(0x127590,.26)]
  for(let i=0;i<190;i++){
    const x=(random()-.5)*11.35,z=(random()-.5)*4.36
    if(Math.abs(Math.abs(x)-X)<.59&&Math.abs(z)<1.3)continue
    box(land,glints[Math.floor(random()*4)],.07+random()*.37,.009,.016+random()*.026,x,.002,z)
  }
  // Low granite shores, with two rows of evergreen trees flanking the road.
  for(const s of signs){
    box(land,stone,1.35,1.35,3.85,s*6.78,.675,0)
    box(land,grass,1.37,.14,3.85,s*6.78,1.38,0)
    for(let i=0;i<21;i++){
      const x=s*(5.85+random()*.48),z=(random()-.5)*3.60
      const b=mesh(land,i%4===0?top:stone,new T.DodecahedronGeometry(.29+random()*.25),x,random()*.58,z)
      b.rotation.y=i;b.scale.y=1.24
    }
    for(const side of signs)for(let i=0;i<6;i++){
      const x=s*(6.24+i*.208),z=side*(1.25+random()*.45),h=.31+random()*.58
      cyl(land,rust,.037,.23,x,1.54,z,6,'y')
      cyl(land,pine,h*.26,h*.72,x,1.57+h*.34,z,7,'y',0)
      cyl(land,fir,h*.2,h*.63,x,1.57+h*.65,z,7,'y',0)
    }
  }
  batch(land)
}

function vehicle(parent,color,long){
  const car=group(parent)
  const length=long?.58:.355
  box(car,dark,length,.04,.158,0,.044,0)
  box(car,color,length,.066,.177,0,.085,0)
  box(car,charcoal,.195,.075,.143,-.015,.144,0)
  box(car,color,.18,.021,.158,-.015,.185,0)
  if(long)box(car,light,.395,.194,.176,-.09,.194,0)
  if(long)box(car,charcoal,.126,.084,.165,.193,.16,0)
  for(const s of signs){
    box(car,light,.012,.033,.05,length/2,.089,s*.054)
    box(car,rust,.013,.042,.047,-length/2,.091,s*.054)
    cyl(car,charcoal,.048,.183,length*.32*s,.048,0,10)
    cyl(car,stone,.023,.188,length*.32*s,.048,0,10)
  }
  batch(car)
  return car
}

export function create(){
  const root=new T.Group()
  const towers=group(root,[-X,4.35,W]),cables=group(root,[2.95,height(2.95),W])
  const hangers=group(root,[-2.22,2.42,W]),deck=group(root,[1.11,D-.125,W])
  const anchorages=group(root,[shore,1.94,W])
  terrain(root)
  for(const s of signs){
    const x=s*X
    box(towers,stone,.91,.52,2.23,x,.26,0)
    box(towers,top,.95,.098,2.29,x,.54,0)
    box(towers,rust,.39,.21,1.6,x,1.27,0)
    for(const z of [-W,W]){
      box(towers,rust,.37,4.13,.287,x,2.65,z)
      for(const a of signs){
        box(towers,red,.079,4.17,.319,x+.141*a,2.67,z)
        box(towers,red,.289,4.11,.041,x,2.65,z+.144*a)
      }
      box(towers,sun,.034,4.1,.329,x-.121,2.65,z)
      box(towers,rust,.403,.22,.338,x,.68,z)
      box(towers,red,.39,.115,.342,x,4.54,z)
      box(towers,red,.27,.138,.226,x,4.79,z)
      box(towers,gold,.092,.047,.078,x,4.878,z)
      const a=shore*s
      box(anchorages,stone,.69,.85,.48,a,1.685,z)
      box(anchorages,top,.747,.15,.51,a,2.10,z)
      bar(anchorages,rust,.100,[a,1.98,z],[a-s*.443,height(shore-.443),z],12)
    }
    for(const y of [2.77,3.54,4.16,4.51]){
      box(towers,rust,.27,.141,1.45,x,y,0)
      for(const j of signs)box(towers,red,.282,.046,1.39,x,y+j*.054,0)
      for(let j=-2;j<=2;j++)box(towers,red,.281,.14,.04,x,y,j*.193)
    }
  }
  // The central span is parabolic for an ideal load uniform along the deck.
  for(const z of [-W,W]){
    for(const [a,b,n] of [[-shore,-X,12],[-X,X,40],[X,shore,12]]){
      const dx=(b-a)/n
      for(let i=0;i<n;i++){
        const x=a+i*dx,y=height(x)
        bar(cables,cable,.049,[x,y,z],[x+dx,height(x+dx),z],10)
        if(i&&i%2===0){
          bar(hangers,red,.016,[x,D-.11,z],[x,y,z],6)
          cyl(hangers,gold,.059,.054,x,y,z,8,'x')
          box(hangers,rust,.066,.186,.085,x,D-.06,z)
          box(hangers,red,.077,.086,.25,x,D-.114,z*.91)
        }
      }
    }
  }
  box(deck,asphalt,2*limit,.124,1.26,0,D-.062,0)
  for(let i=-24;i<=24;i++)box(deck,brass,.153,.009,.026,i*.298,D+.003,0)
  for(const s of signs){
    const z=s*.645
    box(deck,light,2*limit,.008,.021,0,D+.002,.495*s)
    box(deck,stone,2*limit,.068,.117,0,D-.002,.56*s)
    for(const y of [D-.282,D-.065,D+.115])box(deck,red,2*limit,y>D?.030:.045,.06,0,y,z)
    const step=2*limit/80
    for(let i=0;i<80;i++){
      const x=-limit+step*i
      if(i%2===0)box(deck,red,.027,.194,.028,x,D+.025,z)
      const a=D-.282,b=D-.065
      bar(deck,rust,.023,[x,i%2?a:b,z],[x+step,i%2?b:a,z],6)
      if(s===1&&i%2===0)box(deck,rust,.043,.081,1.445,x,D-.162,0)
    }
  }
  const targets={towers,cables,hangers,deck,anchorages}
  for(const part of Object.values(targets))batch(part)
  const cars=[brass,light,teal,red,teal,brass,light,dark].map((m,i)=>vehicle(deck,m,i===2||i===5))
  function update(t=0){
    cars.forEach((car,i)=>{
      const dir=i<4?1:-1
      const distance=(i%4*3.83+(dir===1?.72:2.35)+t*(dir===1?1.29:1.53))%15.32
      const scale=Math.min(1,distance/.74,(15.32-distance)/.74)
      car.scale.setScalar(Math.max(.001,scale))
      car.position.set(dir*(distance-7.66),D+.009,.264*dir)
      car.rotation.y=dir===1?0:Math.PI
    })
  }
  function view(id,aspect=1){
    switch(id){
      case 'towers':return {center:[-X,2.47,0],span:5.9,yaw:-.87,pitch:.18}
      case 'hangers':return {center:[-2.19,2.35,W],span:3.58,yaw:.23,pitch:.16}
      case 'cables':return {center:[0,3.15,0],span:8.85/Math.min(1.6,Math.max(1,aspect)),yaw:-.17,pitch:.17}
      case 'deck':return {center:[.48,1.65,0],span:3.3,yaw:-.77,pitch:.48}
      case 'anchorages':return {center:[6.23,1.64,0],span:3.53,yaw:-.62,pitch:.49}
      default:{
        const yaw=aspect<.88?-1.00:-.76
        return {center:[0,1.8,0],span:Math.max(10.05,(aspect<.88?12.98:15.4)/Math.max(1,aspect)),yaw,pitch:.39}
      }
    }
  }
  update()
  return {root,targets,update,view}
}
