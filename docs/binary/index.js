import {T,model,mesh,bead,bar,path,ink,tau} from '../lib/forms.js'
import {globe} from '../jupiter/index.js'
const {cos,sin,max,min,PI,acos,sqrt,abs}=Math
const large=.81,small=.53,sep=3.81
// The bright star emits 2.5 times as much light per projected area.
// Clip the two apparent disks along their common chord for an edge-on view.
function lost(q){
  const d=sep*abs(cos(q)),r=small,R=large
  if(d>=R+r)return 0
  let area=PI*r*r
  if(d>R-r){
    const x=(d*d+R*R-r*r)/(2*d)
    area=R*R*acos(min(1,x/R))+r*r*acos(max(-1,min(1,(d-x)/r)))-d*sqrt(max(0,R*R-x*x))
  }
  return area*(sin(q)<0?1:.4)/(PI*r*r)
}
const trace=u=>[5.44*(u-.5),-1.04-.79*lost(tau*u),.15]
export function create(){
  const {root,part,targets}=model()
  const main=part('primary'),smallStar=part('companion'),orbits=part('orbits',[-2.33,.45,0])
  const curve=part('curve',[1.36,-1.35,.15])
  for(const [g,r,color] of [[main,large,0x6ecfff],[smallStar,small,0xff7b25]]){
    const star=globe(g,r,(x,y,z)=>{
      const n=.5+.14*cos(27*x+sin(y*18))+.13*sin(32*y+3*cos(52*z))+.14*sin(73*x+26*z)
      return [new T.Color(color).lerp(new T.Color(0xffffc8),n)]
    },88)
    star.material.emissive.setHex(color)
    star.material.emissiveIntensity=.47
    for(let j=1;j<5;j++)bead(g,ink(color,.2/j),r+.053*j,0,0,0,27)
  }
  for(const d of [1.48,sep-1.48]){
    const orbit=mesh(orbits,ink(0x739dc5),new T.TorusGeometry(d,.013,6,148),0,.47,0)
    orbit.rotation.x=PI/2
  }
  bead(orbits,ink(0xedf9ff),.053,0,.47,0,9)
  const base=ink(0x527797,.93)
  bar(curve,base,.011,[-2.72,-.8,.15],[-2.72,-2.006,.15])
  bar(curve,base,.011,[-2.72,-2.006,.15],[2.72,-2.006,.15])
  path(curve,ink(0x70ede7),trace,.023,224)
  const cursor=bead(curve,ink(0xffe467),.079,0,0,0,14)
  const line=bar(curve,ink(0xffecad,.61),.011,[0,-2.006,.15],[0,-.96,.15])
  function update(t=0,id=''){
    const u=(t*.081+.012)%1,q=u*tau
    for(const [g,d] of [[main,-1.48],[smallStar,sep-1.48]]){
      g.position.set(d*cos(q),.47,-d*sin(q))
      g.rotation.y=q
    }
    main.visible=id!=='companion'
    smallStar.visible=id!=='primary'
    orbits.visible=!id||id==='orbits'
    curve.visible=!id||id==='curve'
    cursor.position.set(...trace(u))
    line.position.x=cursor.position.x
  }
  function view(id,aspect=1){
    if(id==='primary'||id==='companion')return {center:targets[id].position.toArray(),span:id==='primary'?2.39:1.88,yaw:.15,pitch:.25}
    const orbit=id==='orbits'
    return {center:[0,orbit?.47:-.19,0],span:6.68/min(orbit?1.07:1.42,max(1,aspect)),yaw:0,pitch:orbit?1.067:id==='curve'?0:.181}
  }
  update()
  return {root,targets,update,view}
}
