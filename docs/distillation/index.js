import {group,bar,bead,frosted,aqua,sky} from '../lib/forms.js'
import {brass,steel,dark,cyl,trim} from '../gears/parts.js'
import {red,blue} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const step=4
// Relative volatility is constant. A tiny cut does not deplete the charge.
export function state(t){
  const pass=Math.floor(t/step)%2,x=pass?.75:.5
  const y=3*x/(3*x+1-x)
  return {x,y,count:pass?10:8}
}

const route=[[-2.42,-.31,0],[-2.42,1.59,0],[2.42,.47,0],[2.42,-.58,0]]
function onTube(u){
  const j=u<.24?0:u<.87?1:2
  const v=(u-[0,.24,.87][j])/[.24,.63,.13][j]
  return route[j].map((x,i)=>x+v*(route[j+1][i]-x))
}
function mix(p,x,n,f,y){
  const g=group(p,null,x,y,0),cols=n/2
  for(let i=0;i<n;i++){
    const gold=i*f%1+f>.99999
    const m=bead(g,gold?brass:blue,.133,(i%cols-(cols-1)/2)*.32,
      Math.floor(i/cols)*.35,0,14)
    m.name=gold?'gold':'blue'
  }
  return g
}
export function create(){
  const w=exhibit([0,0,0,7.37,4.15,.06,.13])
  w.interval=step
  const flask=w.detail('flask',[-2.42,-1.57,.51],[-1.75,.03,0,4.04,4.04,.13,.14])
  const cooler=w.detail('cooler',[.15,1.25,0],[0,.05,0,7.25,4.02,.025,.17])
  const cup=w.detail('receiver',[2.42,-1.48,.46],[.07,-.19,0,7.37,3.67,-.05,.13])
  const glass=frosted(0xbce9ff,.18),liquid=frosted(sky,.21)
  cyl(flask,dark,1.09,.23,-2.42,-1.69,0,40,'y')
  trim(flask,red,.88,.075,-2.42,-1.51,0).rotation.x=Math.PI/2
  cyl(flask,glass,.97,1.19,-2.42,-.835,0,48,'y')
  cyl(flask,glass,.97,.71,-2.42,.115,0,48,'y',.19)
  cyl(flask,liquid,.951,.99,-2.42,-.93,0,40,'y')
  cyl(cup,glass,.93,1.52,2.42,-.88,0,44,'y')
  cyl(cup,liquid,.9,.926,2.42,-1.16,0,44,'y')
  for(const [p,y,r] of [[cup,-1.65,.93],[cup,-.12,.93],[flask,-1.43,.966]]){
    trim(p,steel,r,.045,p===cup?2.42:-2.42,y,0).rotation.x=Math.PI/2
  }
  bar(flask,glass,.185,[-2.42,.47,0],route[1])
  bar(cooler,glass,.164,route[1],route[2])
  bar(cup,glass,.164,route[2],[2.42,.05,0])
  for(const q of [.24,.87])bead(cooler,steel,.19,...onTube(q))
  bar(cooler,frosted(aqua,.33),.41,onTube(.335),onTube(.78))
  for(const q of [.335,.78]){
    bar(cooler,steel,.433,onTube(q-.008),onTube(q+.008))
    const [x,y]=onTube(q<.5?q+.046:q-.046)
    const d=q<.5?1:-1
    bar(cooler,steel,.099,[x,y+.32*d,0],[x,y+.67*d,0])
  }
  const stages=[0,1].map(k=>{
    const {x,y,count}=state(k*step)
    const feed=mix(flask,-2.42,8,x,-1.12),out=mix(cup,2.42,count,y,-1.33)
    feed.name='feed'+k
    out.name='sample'+k
    const stream=group(cooler)
    for(let i=0;i<count;i++)bead(stream,i*y%1+y>.99999?brass:blue,.09,0,0,0,12)
    return {feed,out,stream}
  })
  w.motion.push(t=>stages.forEach(({feed,out,stream},j)=>{
    feed.visible=out.visible=stream.visible=j===Math.floor(t/step)%2
    stream.children.forEach((m,i)=>m.position.set(...onTube((t*.214+i/stream.children.length)%1)))
  }))
  w.update()
  return w
}
