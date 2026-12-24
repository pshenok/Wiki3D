import * as T from '../lib/three.module.min.js'
import {group,mesh,box,bar,bead,plate,paint,steel} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,7.85,3.56,.42,.41])
  const ends=w.detail('handles',[-2.66,.59,0],[-2.09,0,0,4.14,3.29,.36,.36])
  const jaws=w.detail('jaws',[2.79,.17,0],[2.28,0,0,3.64,3.31,.34,.19])
  const spring=w.detail('spring',[0,.16,.58],[0,0,0,3.72,2.64,.38,.24])
  const maple=paint(0xf4c27d,.063,.51),golden=paint(0xd88545,.088,.43)
  const jaw=new T.Shape()
  jaw.moveTo(.911,.136);jaw.lineTo(1.445,.126)
  jaw.quadraticCurveTo(1.748,.751,2.095,.079)
  jaw.lineTo(2.258,.073)
  jaw.quadraticCurveTo(2.441,.438,2.699,0)
  jaw.lineTo(3.501,0);jaw.lineTo(3.501,.16);jaw.lineTo(2.669,.509)
  jaw.lineTo(.911,.658);jaw.closePath()
  const handle=new T.Shape()
  handle.moveTo(-3.561,.531);handle.lineTo(-.306,.071)
  handle.absarc(0,0,.313,2.91,.434,true)
  handle.lineTo(.911,.136);handle.lineTo(.911,.658)
  handle.lineTo(.769,.658);handle.lineTo(.71,.574)
  handle.lineTo(.61,.574);handle.lineTo(.553,.662)
  handle.lineTo(-3.546,.937);handle.closePath()
  for(let s of [-1,1]){
    const a=group(ends),b=group(jaws),arm=group(spring)
    for(const g of [a,b,arm])if(s<0)g.rotation.x=PI
    plate(a,maple,handle,.926,0,0,0,.014)
    plate(b,golden,jaw,.926,0,0,0,.014)
    for(let i=0;i<7;i++)box(b,maple,.043,.036,.896,2.771+.094*i,.015,0)
    bar(arm,steel,.062,[0,.267,.531],[.673,.637,.531])
    bar(arm,steel,.062,[.673,.637,.531],[.673,.637,-.385])
    bead(arm,steel,.066,.673,.637,.531)
    w.motion.push(t=>{
      const angle=.074*(1-cos(1.37*t))
      for(const g of [a,b,arm])g.rotation.z=angle
      if(s>0){
        ends.userData.anchor=[-2.66,.643-angle*2.66,.39]
        jaws.userData.anchor=[2.79,.21+angle*2.79,.39]
      }
    })
  }
  const curve=Array.from({length:151},(_,i)=>{
    const u=i/150
    return new T.Vector3(.259*sin(15*PI*u),-.259*cos(15*PI*u),1.062*(u-.5))
  })
  mesh(spring,steel,new T.TubeGeometry(new T.CatmullRomCurve3(curve),180,.057,9,false))
  return w
}
