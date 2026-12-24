import {exhibit,stone,ivory,trim,warm,bronze,dark,tile,slate,metal,box,round,ring,bar,path,mesh,surface,group,onCircle,sin,cos,PI,tau,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.64,0,7.82,5.83,-.51,.46])
  const wall=w.detail('lattice',[2.51,.95,1.22],[2,.97,1.39,3.6,2.62,.89,.22])
  const roof=w.detail('roof',[.71,3.22,.16],[0,2.62,0,5.89,4.26,-.23,.66])
  const felt=w.detail('felt',[-2.51,2.06,-1.28],[-1.46,1.78,-1.42,5.3,3.9,-2.28,.46])
  const door=w.detail('door',[0,1,2.94],[0,.97,2.65,3.35,2.75,-.37,.21])
  round(w.root,slate,3.42,.23,0,-.125,0)
  round(w.root,trim,3.17,.09,0,-.015,0)
  round(w.root,warm,1.68,.054,0,.04,0)
  for(let i=0;i<4;i++)ring(w.root,i%2?tile:bronze,1.65-.14*i,.074,.054)
  for(let j=0;j<36;j++)for(const d of [-1,1]){
    const a=.57+j*(tau-1.14)/35
    path(wall,j%2?trim:dark,u=>[2.86*sin(a+d*(u-.5)*.66),.04+1.86*u,2.86*cos(a+d*(u-.5)*.66)],.035,12)
  }
  for(const y of [.05,1.91])ring(wall,warm,2.86,y,.064,.22,tau-.22)
  for(const x of [-.59,.59]){
    box(door,warm,.14,1.95,.19,x,1,2.84)
    round(roof,warm,.057,3.26,x,1.68,0)
  }
  box(door,warm,1.4,.19,.23,0,1.91,2.84)
  for(const s of [-1,1]){
    box(door,tile,.53,1.78,.13,s*.265,.92,2.83)
    for(let j=0;j<3;j++)box(door,bronze,.35,.062,.04,s*.265,.36+.51*j,2.91)
  }
  for(let i=0;i<46;i++){
    const a=tau*i/46
    bar(roof,i%2?warm:bronze,.041,[2.89*sin(a),1.97,2.89*cos(a)],[.63*sin(a),3.32,.63*cos(a)])
  }
  ring(roof,warm,.66,3.31,.103)
  for(const y of [3.25,3.38])ring(roof,bronze,.68,y,.035)
  const start=1.51,len=3.73
  const cloth=metal(0xffecd3);cloth.side=T.DoubleSide
  mesh(felt,cloth,new T.CylinderGeometry(2.96,2.96,1.93,64,1,true,start,len),0,1,0)
  mesh(felt,cloth,new T.CylinderGeometry(.74,3.05,1.38,64,1,true,start,len),0,2.68,0)
  for(const y of [.23,1.06,1.81])ring(felt,tile,2.99,y,.036,start,start+len)
  ring(felt,warm,3.03,1.99,.084,start,start+len)
  return w
}
