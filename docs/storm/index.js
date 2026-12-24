import {exhibit,cloud,field,trace,rain,amber,cool} from '../lib/weather.js'
const {sin,PI}=Math
export function create(){
  const w=exhibit([0,2.43,0,7.5,7.25,.32,.14])
  field(w.root,2.93)
  const top=w.detail('anvil',[1.36,5.2,.25],[.17,4.91,0,6.86,3.2,.24,.27])
  const up=w.detail('updraft',[-1.05,2.7,1.18],[-.85,2.38,.6,4.25,5.82,.12,.09])
  const down=w.detail('downdraft',[1.55,1.02,.71],[1.02,1.6,.4,4.13,4.47,.38,.09])
  cloud(top,.45,4.79,0,2.61,.64,1.23,0,45)
  for(let j=0;j<4;j++)cloud(up,-.74,2.34+j*.58,-.14,1.07,.8,.83,3-j,18)
  cloud(down,.62,2.36,-.22,1.42,.73,1,2)
  rain(w,down,.91,2.48,0,2.06,1.16,46)
  trace(w,up,amber,u=>[-2.4+1.51*(1-(1-u)**6)+1.3*u**7,.29+4.76*u,1.32],6)
  trace(w,down,cool,u=>[.6+1.81*u**3,2.79-2.55*sin(u*PI/2),1.21],4)
  return w
}
