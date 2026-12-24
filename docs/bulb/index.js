import {T,metal,bar,mesh,tau,path,sin,cos,PI,trim,bronze,tile,slate,water,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.11,0,4.83,6.83,0.223,0.251])
  const glass=w.detail('glass',[1.372,4.902,0.043],[1.372,4.902,0.043,4.221,3.493,0.755,0.416])
  const coil=w.detail('coil',[0,4.411,0],[0,4.411,0,3.263,2.8,0.218,0.22])
  const base=w.detail('base',[0.075,0.992,0.697],[0.075,0.992,0.697,2.832,2.636,0.546,-0.433])
  const shell=metal(0x4e91ab),steel=metal(0xa9c3db)
  shell.side=T.DoubleSide
  const profile=[[.904,1.657],[.912,2.252],[1.058,2.769],[1.379,3.249],[1.796,3.916],[1.893,4.429],[1.821,4.923],[1.592,5.423],[1.089,5.858],[.55,6.153],[0,6.235]]
  mesh(glass,shell,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),56,PI*.383,1.234*PI))
  for(const s of [-1,1])for(let i=1;i<profile.length;i++){
    const pt=([r,y])=>[s*r*sin(PI*.383),y,r*cos(PI*.383)]
    bar(glass,water,.032,pt(profile[i-1]),pt(profile[i]))
  }
  round(base,bronze,.339,.184,0,.099,0)
  round(base,slate,.452,.339,0,.278,0,.812)
  round(base,steel,.827,1.251,0,1.047,0)
  path(base,steel,u=>[.862*sin(9*tau*u/2),.482+1.107*u,.862*cos(9*tau*u/2)],.081,149)
  round(base,trim,.944,.149,0,1.717,0)
  round(base,tile,.692,.899,0,2.205,0,.291)
  for(const s of [-1,1]){
    bar(coil,steel,.043,[.177*s,2.576,0],[.247*s,3.559,0])
    bar(coil,steel,.043,[.247*s,3.559,0],[1.027*s,4.428,0])
  }
  const hot=metal(0xff7a19)
  path(coil,hot,t=>[2.054*t-1.027,4.428-.205*sin(PI*t)+.092*sin(21*tau*t),.08*cos(21*tau*t)],.041,361)
  w.motion.push(t=>{
    const heat=(1+sin(t*1.543))/2
    hot.color.setRGB(.421+heat*.579,.055+heat*.694,.001+heat*.14)
    hot.emissive.setRGB(.611*heat,.334*heat,.019*heat)
  })
  return w
}
