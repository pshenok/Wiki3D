import {exhibit} from '../lib/exhibit.js'
import {T,metal} from '../lib/forms.js'
import {group,box,bead,plate,cyl,tau,light,dark,charcoal,copper,steel} from '../gears/parts.js'
const {sin,cos}=Math
const glass=metal(0x153854),ochre=metal(0xec9c27),black=metal(0x192332)
function profile(p,m,d,xy,z=0){
  const shape=new T.Shape(xy.map(k=>new T.Vector2(...k)))
  return plate(p,m,shape,d,0,0,z,.012)
}
function cabin(p,x,y,length,beam){
  box(p,light,length,.66,beam,x,y,0)
  box(p,dark,length+.136,.088,beam+.129,x,y+.346,0)
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)box(p,glass,.257*length,.292,.034,x+length*.304*i,y+.088,s*beam*.5)
    for(let j=-2;j<=2;j++)box(p,glass,.045,.292,.152*beam,x+s*length*.5,y+.088,j*beam*.19)
  }
}
function wheel(w,p,x,y,z,r,d,m,rate=0){
  const s=z>0?1:-1,g=group(p,null,x,y,z)
  cyl(g,black,r,d)
  for(let i=0;i<24;i++){
    const k=group(g)
    k.rotation.z=i*tau/24
    box(k,charcoal,r*.157,.105*r,d*1.015,0,r,0)
  }
  cyl(g,m,r*.62,d*1.052)
  cyl(g,dark,r*.254,d*1.09)
  for(let i=0;i<8;i++)bead(g,steel,r*.055,r*.381*cos(i*tau/8),r*.381*sin(i*tau/8),s*d*.529,8)
  w.motion.push(t=>g.rotation.z=-t*rate/r)
}
export function create(){
  const w=exhibit([0,1.707,0,9.55,8.07,0.491,0.32])
  const a=w.detail('body',[-0.95,2.21,1.35],[-0.95,2.21,1.35,6.58,5.4614,0.46,0.32])
  const b=w.detail('cab',[2.136,1.92,0.876],[2.136,1.92,0.876,4.32,3.5856,0.46,0.32])
  const c=w.detail('tires',[-2.111,0,1.241],[-2.111,0,1.241,4.83,4.0089,0.46,0.32])

  const bed=group(a,null,-2.937,1.127,0)
  box(b,ochre,6.341,.677,2,0,.64,0)
  cabin(b,2.44,1.977,1.58,2.393)
  box(b,ochre,1.931,.763,2.511,2.344,1.311,0)
  for(let i=-3;i<=3;i++)box(b,dark,.081,.613,.124,3.31,1.278,i*.264)
  box(b,ochre,2.136,.171,2.819,2.424,2.439,0)
  for(const s of [-1,1]){
    for(const x of [-2.11,2.18])wheel(w,c,x,0,1.197*s,.994,.737,ochre)
    profile(bed,ochre,.138,[[-.6,.269],[0,0],[4.37,0],[4.35,1.49],[-.74,1.25]],s*1.37)
    for(let j=0;j<5;j++)box(bed,copper,.1,1.144,.105,.131+j*.936,.711,s*1.479)
    cyl(bed,steel,.176,.379,0,0,s*1.295)
  }
  box(bed,ochre,4.379,.159,2.716,2.191,0,0)
  box(bed,ochre,.14,1.421,2.771,4.325,.692,0)
  w.motion.push(t=>bed.rotation.z=.398*(1+sin(.856*t)))
  return w
}
