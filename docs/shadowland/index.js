import {T,metal,mesh,paint,cyl,exhibit,cloud,trace,rain,amber,cool,grass} from '../lib/weather.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,1.74,0,8.87,6.14,.36,.29])
  const wet=w.detail('windward',[-2.1,1.62,.72],[-1.8,1.45,0,4.98,4.57,.24,.14])
  const ridge=w.detail('crest',[0,2.92,0],[0,2.53,0,4.79,3.87,.21,.17])
  const dry=w.detail('leeward',[2.47,.88,.71],[2.02,1.13,0,4.89,4.36,.36,.22])
  for(const side of [-1,1]){
    const s=new T.Shape()
    s.moveTo(0,-.51);s.lineTo(3.8*side,-.51);s.lineTo(3.8*side,.12)
    s.lineTo(2.51*side,.37);s.lineTo(1.37*side,1.38);s.lineTo(0,3.14)
    s.closePath()
    mesh(side<0?wet:dry,paint(side<0?grass:0xd2994a,.05,.89),new T.ExtrudeGeometry(s,{depth:3.23,bevelEnabled:false}),0,0,-1.61)
  }
  const cap=new T.Shape()
  cap.moveTo(-.49,2.56);cap.lineTo(0,3.21);cap.lineTo(.49,2.56);cap.lineTo(.09,2.68);cap.lineTo(-.06,2.48);cap.lineTo(-.2,2.66);cap.closePath()
  mesh(ridge,metal(0xd3ecff),new T.ExtrudeGeometry(cap,{depth:3.31,bevelEnabled:false}),0,0,-1.64)
  cloud(wet,-2.2,2.41,0,1.13,.83,1.23,1)
  rain(w,wet,-2.67,2.48,0,1.21,1.42,21)
  for(let j=0;j<9;j++){
    const x=-3.63+.25*(j%4)
    cyl(wet,metal(0x19664a),.154,.67,x,.52+.06*(j%4),.48+Math.floor(j/4)*.44,7,'y',0)
  }
  trace(w,wet,cool,u=>[-3.91+3.91*u,.51+3.31*sin(u*PI/2)**1.4,1.74],4)
  trace(w,dry,amber,u=>[3.91*u,.51+3.31*cos(u*PI/2)**1.4,1.74],4)
  return w
}
