import {scene,points,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,5.72,6.56,0.57,0.17])
  const {oval,tube,sheet,batch}=scene()
  const shell=w.detail('shell',[1.55,-.29,0],[1.55,-.29,0,4.29,4.29,.82,.19])
  const cup=w.detail('cup',[0,1.57,.66],[0,1.57,.66,4.87,4.87,.36,.41])
  const embryo=w.detail('embryo',[0,-1.38,.11],[0,-1.38,.11,3.89,3.89,0.31,0.22])

  const radius=v=>1.966*sin(v*PI)**.629*(.719+.296*v)
  const wall=(u,v)=>[radius(v)*cos(PI*u),4.68*v-2.622,-radius(v)*sin(PI*u)]
  sheet(shell,46,42,wall,0x874b28)
  for(const u of [0,1])tube(shell,points(28,v=>wall(u,v)),.097,0xad652c,34)
  sheet(embryo,26,36,(u,v)=>[radius(v)*(2*u-1)*.951,4.61*v-2.552,.029],0xffdb89)
  tube(embryo,[[0,-2.44,.08],[.052,-1.91,.072],[-.096,-1.51,.119],[.038,-1.09,.083]],u=>.073+.12*sin(PI*u),0xef9732)
  for(const k of [-1,1])oval(embryo,[.73*k,-.061,.021],[.742,1.61,.191],0xffedb0,27).rotation.z=-.11*k
  oval(cup,[0,1.364,0],[1.88,.972,1.88],0x774725,38)
  for(let j=0;j<6;j++)for(let i=0;i<26;i++){
    const a=(i+j*.5)*TAU/26,d=1.89*cos(j*.257)
    oval(cup,[d*cos(a),1.25+1.03*sin(j*.257),d*sin(a)],[.242,.257,.231],(i+j)%3?0xad7838:0xc69354,10)
  }
  tube(cup,[[0,2.2,0],[.12,2.49,0],[.46,2.81,0]],.123,0x64452c)
  for(const g of Object.values(w.targets))batch(g)
  return w
}
