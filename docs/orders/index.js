import {exhibit,stone,ivory,bronze,trim,slate,steps,box,round,onCircle,group,bar,path,tau,cos,sin} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.6,0,8.6,6.5,.28,.18])
  steps(w.root,8.3,2.8)
  for(const [i,id] of ['doric','ionic','corinthian'].entries()){
    const x=(i-1)*2.58
    const g=w.detail(id,[x,4.76,.51],[x,4.22,0,2.25,2.95,.23,.19])
    const r=[.66,.54,.47][i],base=i?.4:0
    if(i){
      box(g,trim,1.54,.16,1.54,x,.08,0)
      for(let j=0;j<3;j++)round(g,j===1?stone:ivory,r*(1.27+j%2*.09),.08,x,.2+.08*j,0)
    }
    const cap=[4.49,4.37,4.06][i]
    round(g,stone,r,cap-base,x,(cap+base)/2,0,.83*r)
    // The light catches the rounded ridges between adjacent flutes.
    onCircle(group(g,null,x,0,0),i?24:20,0,(_,j,a)=>{
      bar(g,ivory,r*.071,[x+r*sin(a),base,r*cos(a)],[x+r*.83*sin(a),cap,.83*r*cos(a)],8)
    })
    round(g,trim,.96*r,.12,x,cap,0)
    round(g,ivory,.88*r,5-cap,x,(cap+5)/2,0,i===2?.73:.82)
    if(i===1){
      for(const sign of [-1,1]){
        for(const z of [-.58,.58]){
          path(g,bronze,u=>{
            const a=tau*1.64*u,v=.365*(1-.89*u)
            return [x+sign*(.6+v*sin(a)),4.67+v*cos(a),z]
          },.057,51)
        }
        bar(g,stone,.34,[x+.6*sign,4.67,-.55],[x+.6*sign,4.67,.55],24)
      }
    }
    if(i===2)for(let row=0;row<2;row++)onCircle(group(g,null,x,0,0),10,0,(b)=>{
      b.rotation.y+=row*.31
      for(let k=-1;k<2;k++)path(b,k===0?bronze:stone,u=>[k*.119*sin(u*3.14),4.07+row*.3+.61*u-.13*u**6,.42+.037*row+.43*u*u],.059,12)
    })
    box(g,i?stone:ivory,1.82,.2,1.82,x,5.1,0)
    box(g,slate,1.88,.061,1.88,x,5.23,0)
    box(g,trim,1.9,.092,1.9,x,5.3,0)
  }
  return w
}
