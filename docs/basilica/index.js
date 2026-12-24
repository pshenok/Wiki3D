import {bar,box,sin,cos,PI,stone,ivory,trim,warm,dark,round,column,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1,-0.39,9.36,7.69,0.65,0.67])
  const nave=w.detail('nave',[0,0.195,1.82],[0,1.071,1.91,4.27,3.14,0.271,0.49])
  const aisles=w.detail('aisles',[2.311,0.794,0.56],[1.85,0.87,0,4.15,3.93,0.32,0.43])
  const apse=w.detail('apse',[0,0.79,-3.96],[0,0.82,-3.01,4.5,3.3,0.43,0.81])
  box(nave,stone,5.878,.241,5.866,0,0,.64)
  box(nave,warm,1.97,.062,5.826,0,.135,.64)
  box(nave,ivory,1.43,.05,5.832,0,.19,.64)
  round(apse,trim,1.217,.39,0,-.021,-3.779)
  box(apse,stone,6.714,.282,1.637,0,.01,-3.008)
  for(let j=0;j<24;j++){
    const a=PI*(j+.5)/24
    box(apse,ivory,.177,1.531,.176,1.141*cos(a),.944,-3.823-1.141*sin(a)).rotation.y=a-PI/2
  }
  for(const s of [-1,1]){
    box(aisles,trim,.15,1.16,5.86,s*2.847,.703,.64)
    for(let j=0;j<9;j++){
      const z=-2.154+j*.698
      column(aisles,s*1.906,.12,z,1.19,.065,stone)
      column(nave,s*1.021,.12,z,1.966,.092,j%2?ivory:trim)
      box(nave,stone,.155,.76,.198,s*1.021,2.507,z)
      if(j%2===0)bar(nave,dark,.044,[s*1.031,2.91,z],[0,3.514,z])
    }
    for(const h of [2.144,2.892])box(nave,warm,.249,.16,5.913,s*1.021,h,.642)
    box(aisles,stone,.198,.137,5.835,s*1.906,1.382,.64)
  }
  return w
}
