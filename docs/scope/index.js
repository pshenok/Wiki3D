import {exhibit} from '../lib/exhibit.js'
import {box,tau,cyl,casework,graphite,nickel,light,dim} from '../lib/digital.js'
import {red,blue,white,amber,trace} from '../lib/electrical.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,9.67,6.59,.456,.291])
  const screen=w.detail('volts',[-2.62,.73,1.28],[-1.25,.14,1.16,6.63,4.63,.23,.1])
  const speed=w.detail('time',[2.8,.98,1.55],[2.76,.67,1.11,3.19,3.67,.58,.32])
  const trigger=w.detail('trigger',[2.81,-1.05,1.69],[1.63,-.53,1.08,5.21,3.56,-.26,.35])
  box(screen,casework,8.41,4.9,2.44)
  box(screen,nickel,8.44,4.94,.164,0,0,1.18)
  box(screen,graphite,5.77,4.22,.25,-1.021,0,1.31)
  for(let j=-3;j<=3;j++)box(screen,dim,5.23,.021,.03,-1.02,j*.49,1.451)
  for(let j=-5;j<=5;j++)box(screen,dim,.021,3.88,.03,-1.02+j*.52,0,1.451)
  const wave=trace(screen,-3.62,0,5.2,1.47,u=>sin(2*tau*u),light,128,1.51)
  for(const [g,y] of [[speed,1.04],[trigger,-.95]]){
    cyl(g,graphite,.777,.34,2.907,y,1.4)
    cyl(g,g===speed?blue:red,.61,.526,2.907,y,1.622)
    box(g,white,.08,.42,.087,2.907,y+.312,1.895)
    for(let j=-6;j<=6;j++)box(g,casework,.061,.154,.073,2.907+.879*sin(j*.41),y+.879*cos(j*.41),1.305).rotation.z=-.41*j
  }
  for(let j=0;j<16;j++)box(trigger,amber,.181,.041,.039,-3.49+j*.321,0,1.47)
  for(let i=0;i<12;i++)box(speed,graphite,.041,.879,.094,4.207,1.12,.911-i*.154)
  w.motion.push(t=>wave(t*.367%1))
  return w
}
