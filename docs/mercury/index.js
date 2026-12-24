import {globe} from '../jupiter/index.js'
import * as T from '../lib/three.module.min.js'
import {exhibit} from '../lib/exhibit.js'
import {paint,mesh,cyl,bead,trim,steel,light,dark} from '../gears/parts.js'
export function create(){
  const w=exhibit([0,0,0,4.83,4.83,.28,.437])
  const basin=w.detail('caloris',[-.63,.91,1.914],[-.63,.91,1.914,2.72,2.49,-.23,.6])
  const fault=w.detail('scarp',[1.29,-.36,1.713],[1.29,-.36,1.713,2.44,2.44,1.19,-.11])
  const cold=w.detail('shadow',[0,2.17,0],[0,2.17,0,1.74,1.61,.47,1.35])
  const {cos,sin,exp,sqrt}=Math
  const pits=Array.from({length:109},(_,i)=>{
    const y=(i-54)/56,a=i*2.4,r=sqrt(1-y*y)
    return [r*cos(a),y,r*sin(a),.083+.057*sin(37*i)]
  })
  globe(basin,2.16,(x,y,z)=>{
    const n=sin(x*52+y*43)+sin(y*41+24*z)+sin(z*11+13*x)
    const base=new T.Color(0x796d6d).lerp(new T.Color(0xdec6ac),.4+.109*n)
    let h=n*.004
    for(const [a,b,c,r] of pits){
      const d=((x-a)**2+(y-b)**2+(z-c)**2)/(r*r)
      if(d<1.5){
        h+=r*(d<1?-.24*(1-d):.139*(1.5-d))
        base.multiplyScalar(d<1?.63:1.31)
      }
    }
    const q=Math.hypot(x+.29,y-.42,z-.86)
    if(q<.38){
      h=.031*exp(-((q-.331)**2)*1840)-.008
      base.lerp(new T.Color(0xe7b277),.63)
    }
    return [base,h]
  },152)
  const ridge=new T.CatmullRomCurve3(Array.from({length:29},(_,i)=>{
    const a=.622+.067*sin(i*.43),b=i*.032-.59
    return new T.Vector3(2.18*sin(a)*cos(b),2.18*sin(b),2.18*cos(a)*cos(b))
  }))
  mesh(fault,paint(0xe7c29c),new T.TubeGeometry(ridge,63,.049,8))
  cyl(cold,dark,.369,.064,0,2.172,0,36,'y')
  trim(cold,steel,.385,.066,0,2.185,0).rotation.x=Math.PI/2
  for(let i=0;i<15;i++)bead(cold,light,.041+.018*sin(i*3),.22*cos(i*2.4),2.204,.17*sin(i*2.4))
  w.motion.push((t,id)=>w.root.rotation.y=id?0:.26*sin(t*.446))
  return w
}
