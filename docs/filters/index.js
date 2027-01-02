import {group,bar,box,bead,path,sky,frosted} from '../lib/forms.js'
import {steel,dark,brass,cyl,trim} from '../gears/parts.js'
import {ivory,cyan,red} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

function dial(p,x,y,r,divisions){
  const face=group(p,null,x,y,.3)
  face.scale.setScalar(r)
  cyl(face,dark,1,.2)
  trim(face,steel,.97,.07,0,0,.12)
  const angle=f=>Math.PI*(.67-1.34*f)
  for(let j=0;j<=divisions;j++){
    const a=angle(j/divisions)
    bar(face,ivory,.044,[-.64*Math.sin(a),.64*Math.cos(a),.14],[-.82*Math.sin(a),.82*Math.cos(a),.14],8)
  }
  const hand=group(face)
  hand.name='needle'
  bar(hand,red,.064,[0,-.11,.18],[0,.69,.18],8)
  bead(face,brass,.13,0,0,.2)
  return f=>hand.rotation.z=angle(f)
}

const cx=-1.807,twist=4*Math.PI
const mix=(a,b,u)=>a+u*(b-a)
// Representative paths. The two vortices turn the same way while their
// vertical velocities have opposite signs. Coarse particles miss the turn.
const patch=j=>[2.228-.17*Math.floor(j/8),-.738+.22*(j%8),.464]
const pile=j=>[cx+(j%4-1.5)*.232,-2.573+Math.floor(j/8)*.228,(Math.floor(j/4)%2-.5)*.287]
function route(kind,q,arrival=0){
  if(q<.1)return [mix(-4.249,cx,q/.1),1.098,1.074]
  if(q<.47){
    const u=(q-.1)/.37,y=mix(1.098,-1.13,u)
    const radius=1.074-.423*Math.max(0,-y-.163)
    return [cx+radius*Math.sin(twist*u),y,radius*Math.cos(twist*u)]
  }
  const outer=1.074-.423*(1.13-.163)
  if(kind==='grain'){
    if(q>.9)return route(kind,.9).map((v,i)=>mix(v,pile(arrival)[i],(q-.9)*10))
    const u=(q-.47)/.53,r=outer*(1-u)
    return [cx+r*Math.sin(2*Math.PI*u),mix(-1.13,-2.51,u),r*Math.cos(2*Math.PI*u)]
  }
  if(q<.55){
    const u=(q-.47)/.08
    return [cx,-1.13-.198*Math.sin(Math.PI*u),mix(outer,.226,u)]
  }
  if(q<.78){
    const u=(q-.55)/.23,r=Math.min(.226,(1-u)*1.516)
    return [cx+r*Math.sin(u*twist),mix(-1.13,2.162,u),r*Math.cos(u*twist)]
  }
  if(q<.887)return [mix(cx,1.407,(q-.78)/.107),2.162,0]
  if(q<.95)return [1.407,mix(2.162,.048,(q-.887)/.063),0]
  const end=kind==='fine'?patch(arrival):[4.259,.048,0]
  return [1.407,.048,0].map((v,i)=>mix(v,end[i],(q-.95)/.05))
}

export function state(t){
  const age=t%12,fine=Math.floor(age*2),coarse=Math.floor(age*4/3)
  // Pointer position is qualitative at constant throughput.
  return {age,fine,coarse,pointer:.163+.653*fine/24,route}
}

export function create(){
  const w=exhibit([0,0,0,9.238,5.851,.151,.203])
  w.interval=3
  const dust=w.detail('cyclone',[cx,-2.503,.497],[-1.953,-.292,0,5.42,5.754,.218,.223])
  const core=w.detail('core',[cx,2.128,.246],[-.832,.473,0,7.517,4.681,.154,.219])
  const filter=w.detail('filter',[2.467,.821,.623],[2.432,-.508,0,4.642,4.718,-.188,.159])
  const shell=frosted(sky,.167)
  cyl(dust,shell,1.264,1.654,cx,.664,0,56,'y')
  cyl(dust,shell,.313,1.939,cx,-1.1325,0,56,'y',1.264)
  for(const [y,r] of [[1.491,1.264],[-.163,1.264],[-2.102,.313]])
    trim(dust,steel,r,.059,cx,y,0).rotation.x=Math.PI/2
  cyl(dust,shell,.266,2.459,cx-1.223,1.098,1.074,28,'x')
  trim(dust,steel,.261,.058,-4.248,1.098,1.074).rotation.y=Math.PI/2
  cyl(dust,shell,.612,.648,cx,-2.431,0,32,'y')
  cyl(dust,dark,.648,.149,cx,-2.776,0,32,'y')
  const store=Array.from({length:16},(_,j)=>bead(dust,red,.112,...pile(j),12))
  path(core,frosted(0x65e8f1,.56),q=>route('air',q),.017,208)
  path(dust,frosted(0xff7e46,.52),q=>route('grain',.47+q*.43),.018,68)
  cyl(core,shell,.347,1.297,cx,1.516,0,28,'y')
  trim(core,steel,.356,.061,cx,.865,0).rotation.x=Math.PI/2
  cyl(core,shell,.347,3.243,-.201,2.162,0,28,'x')
  cyl(core,shell,.341,1.113,1.407,1.626,0,28,'y')
  for(const x of [cx,1.407])bead(core,shell,.352,x,2.162,0,18)
  box(filter,shell,3.001,2.12,1.469,2.305,.049,0)
  for(const y of [-1.014,1.108])box(filter,steel,3.046,.097,1.612,2.305,y,0)
  for(let j=-4;j<=4;j++)box(filter,j%2?steel:ivory,.143,2.032,.176,2.428+.041*(j%2),.047,j*.166)
  cyl(filter,shell,.304,.685,3.946,.048,0,24,'x')
  trim(filter,steel,.314,.055,4.253,.048,0).rotation.y=Math.PI/2
  for(const d of [-1,1]){
    const x=2.389+d*.944
    bar(filter,steel,.034,[x,-1.035,0],[x,-1.967,0])
    bar(filter,steel,.034,[x,-1.967,0],[2.389,-1.967,0])
  }
  const gauge=dial(filter,2.389,-1.967,.674,7)
  const layer=Array.from({length:24},(_,j)=>
    bead(filter,brass,.082,...patch(j),12))
  const sets=[['grain',red,10,.112,dust],['fine',brass,15,.077,core],['air',cyan,37,.056,core]].map(([kind,m,n,r,p])=>{
    const batch=Array.from({length:n},()=>bead(p,m,r,0,0,0,10))
    return {kind,batch}
  })
  w.motion.push(t=>{
    const s=state(t)
    store.forEach((m,i)=>m.visible=i<s.coarse)
    layer.forEach((m,i)=>m.visible=i<s.fine)
    gauge(s.pointer)
    for(const {kind,batch} of sets){
      const rate=kind==='grain'?4/3:kind==='fine'?2:5
      batch.forEach((m,i)=>{
        const q=((i+s.age*rate)/batch.length)%1
        m.position.set(...route(kind,q,kind==='grain'?s.coarse:s.fine))
      })
    }
  })
  w.update()
  return w
}
