import {bar,bead,box,frosted,metal,grape,sky} from '../lib/forms.js'
import {brass,steel,dark,trim,cyl} from '../gears/parts.js'
import {blue,ivory,red,arrow} from '../lib/kinetics.js'
import {exhibit} from '../lib/exhibit.js'

const interval=1.76
const loop=[[0,-1.74,1.47],[1,-1.74,.149],[2,-1.74,-1.844],[2.61,.584,-1.844],
  [2.81,.584,-1.121],[3,1.482,-1.121],[3.53,2.937,-1.121],[4.472,2.937,2.132],
  [5,1.171,2.132],[5.82,-1.74,2.132],[6,-1.74,1.47]]
const inlet=[[0,-3.316,-.974],[.43,-2.085,-.974],[1,-1.74,.149]]
const vapor=[[3.18,1.482,-1.121],[4,1.482,1.088],[4.4,1.482,1.521]]
const gasPath=[[0,-3.521,-.974],[.86,-2.11,-.974],[2.39,-2.11,1.305],[3,-3.542,1.305]]
function position(track,t){
  for(let i=1;i<track.length;i++){
    const [a,x,y]=track[i-1],[b,h,k]=track[i]
    if(t<=b){
      const f=Math.max(0,(t-a)/(b-a))
      return [x+f*(h-x),y+f*(k-y)]
    }
  }
  return track.at(-1).slice(1)
}
export function state(t){
  const q=(Math.round(t/interval*1e9)/1e9)%6,p=position(loop,q)
  const captured=q>=1&&q<=3
  const water=q<1?position(inlet,q):captured?p:position(vapor,q)
  return {q,p,water,captured,visible:q<4.41}
}
export function create(){
  const w=exhibit([-.112,.026,0,7.61,5.38,.083,.192])
  w.interval=interval
  const contact=w.detail('contact',[-2.457,1.709,.075],[-1.87,.138,0,4.04,4.972,.167,.172])
  const rich=w.detail('rich',[-.921,-1.853,.108],[0,-1.216,0,5.39,2.642,.089,.242])
  const regen=w.detail('return',[2.854,2.134,.03],[.195,.025,0,6.673,5.086,.092,.182])
  const glass=frosted(sky,.168),purple=metal(grape),solution=frosted(grape,.39)
  function drum(p,x,bottom,top,r){
    cyl(p,glass,r,top-bottom,x,(bottom+top)/2,0,38,'y')
    for(const y of [bottom,top])trim(p,steel,r,.058,x,y,0).rotation.x=Math.PI/2
    for(const dx of [-r,r])box(p,steel,.053,top-bottom,.061,x+dx,(bottom+top)/2,0)
  }
  drum(contact,-1.837,-1.292,1.673,.772)
  for(const y of [-.693,.039,.872])cyl(contact,solution,.733,.115,-1.837,y,0,32,'y')
  drum(regen,1.484,-1.643,-.253,.82)
  cyl(regen,solution,.798,.719,1.484,-1.267,0,32,'y')
  box(regen,dark,1.849,.221,1.509,1.484,-1.849,0)
  for(let j=0;j<3;j++){
    const heat=arrow(regen,red,.424,.051)
    heat.position.set(1.046+j*.442,-2.461,0)
  }
  function line(p,mat,x1,y1,x2,y2,r=.122){
    bar(p,mat,r,[x1,y1,0],[x2,y2,0],16)
    bead(p,mat,r,x2,y2,0,12)
  }
  line(contact,glass,-3.493,-.974,-2.511,-.974)
  line(contact,glass,-2.518,1.305,-3.427,1.305)
  line(regen,glass,1.482,-.253,1.482,1.541)
  for(let j=3;j<loop.length;j++){
    const [,a,b]=loop[j-1],[,c,d]=loop[j]
    line(j<=5?rich:regen,solution,a,b,c,d)
  }
  line(rich,solution,-1.74,-1.292,-1.74,-1.844)
  const flow=arrow(regen,ivory,.662,.046)
  flow.position.set(.67,2.123,.177)
  flow.rotation.z=Math.PI/2
  const direction=arrow(rich,ivory,.618,.046)
  direction.position.set(-1.137,-1.844,.178)
  direction.rotation.z=-Math.PI/2
  const ring=trim(w.root,purple,.259,.086,0,0,0,28)
  ring.name='solvent'
  const water=bead(w.root,blue,.165,0,0,0,18)
  water.name='water'
  const dots=Array.from({length:7},()=>bead(contact,brass,.099,0,0,0,14))
  w.motion.push(t=>{
    const {q,p,water:a,visible}=state(t)
    ring.position.set(...p,.819)
    water.position.set(...a,.837)
    water.visible=visible
    dots.forEach((b,i)=>b.position.set(...position(gasPath,(q+i*3/7)%3),-.106))
  })
  w.update()
  return w
}
