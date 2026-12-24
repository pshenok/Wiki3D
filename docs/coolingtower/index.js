import {exhibit} from '../lib/exhibit.js'
import {paint,group,cyl,bar,bead,circle,tau,steel,dark,teal,brass,copper} from '../gears/parts.js'
import {T,path,surface} from '../lib/forms.js'
const {sin,cos,sqrt}=Math

export function create(){
  const w=exhibit([0,2.783,0,6.154,7.04,.283,.194])
  const tower=w.detail('draft',[-1.166,4.595,-.594],[0,4.412,0,5.35,4.289,.415,.348])
  const fill=w.detail('fill',[.482,1.556,1.243],[0,1.36,0,5.431,3.246,.297,.159])
  const basin=w.detail('basin',[.346,.218,2.114],[0,.57,0,6.046,3.331,.164,.464])
  const concrete=paint(0xadc3d4,.096,.678)
  concrete.side=T.DoubleSide
  const radius=y=>1.276*sqrt(1+((y-4.756)/2.439)**2)
  const wall=(u,v)=>{
    const y=.907+4.775*v,r=radius(y),a=2.204+(tau-1.264)*u
    return [r*cos(a),y,r*sin(a)]
  }
  surface(tower,concrete,wall,60,26)
  for(const v of [0,1])path(tower,dark,u=>wall(u,v),.068,82)
  for(const u of [0,1])path(tower,steel,v=>wall(u,v),.04,20)
  circle(22,2.42,(x,z,a)=>{
    for(const s of [-1,1])bar(tower,steel,.044,[x,.13,z],[radius(.91)*cos(a+s*.132),.91,radius(.91)*sin(a+s*.132)])
  })
  cyl(basin,steel,2.684,.19,0,0,0,64,'y')
  cyl(basin,paint(0x168bd4),2.495,.101,0,.12,0,64,'y')
  for(let i=0;i<5;i++)cyl(fill,i%2?copper:brass,1.94,.068,0,1.05+.108*i,0,54,'y')
  for(let j=-3;j<=3;j++){
    const z=j*.436
    cyl(fill,teal,.063,2*sqrt(3.345-z*z),0,1.882,z,16,'x')
  }
  const water=paint(0x48d8f5)
  for(let i=0;i<41;i++){
    const a=i*2.404,r=1.801*sqrt((i+1)/41)
    const drop=bead(basin,water,.056,r*cos(a),0,r*sin(a),10)
    drop.scale.y=1.71
    w.motion.push(t=>{drop.position.y=1.834-1.63*((i*.312+t*.823)%1)})
  }
  for(let i=0;i<12;i++){
    const arrow=group(tower,null,.853*cos(i*2.41),0,.853*sin(i*2.41))
    cyl(arrow,teal,.026,.384,0,0,0,12,'y')
    cyl(arrow,teal,.092,.212,0,.226,0,14,'y',.002)
    w.motion.push(t=>{arrow.position.y=2.279+3.341*((i/12+t*.236)%1)})
  }
  return w
}
