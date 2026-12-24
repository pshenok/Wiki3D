import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([0,0,0,7.05,4.43,0.39,0.19])
  const {oval,rim,sheet,batch}=scene()
  const outer=w.detail('outer',[-2.61,-.22,0],[-2.61,-.22,0,4.48,4.48,-.76,.32])
  const folds=w.detail('folds',[-.53,.7,.05],[-.53,.7,.05,3.49,3.49,0.31,0.22])
  const matrix=w.detail('matrix',[1.64,-.36,.01],[1.64,-.36,.01,4.21,4.21,.38,.02])

  // A longitudinal half-section, with a scalloped inner boundary.
  const shell=(a,v)=>[3.21*cos(a)*cos(v),1.69*sin(a)*cos(v)+.31*cos(2*a)*cos(v),-1.45*sin(v)]
  sheet(outer,104,32,(u,v)=>shell(TAU*u,PI*v/2),0xe15c2e,true)
  rim(outer,a=>shell(a,0),.106,0xff9941,107)
  const fold=(a,v)=>{
    const [x,y,z]=shell(a,v)
    const d=sin(a),r=.89-.74*(.5+.5*cos(18*a))**6*d*d
    return [.92*x,(r*1.69*d+.31*cos(2*a))*cos(v),.89*z]
  }
  sheet(folds,380,21,(u,v)=>fold(u*TAU,v*PI/2),0xed7451,true)
  rim(folds,a=>fold(a,0),.062,0xffce69,340)
  sheet(matrix,389,19,(u,v)=>{
    const [x,y]=fold(u*TAU,0)
    return [x,y*v+.31*cos(2*u*TAU)*(1-v),-.069]
  },0x8f3537,true)
  for(let k=-1;k<=1;k++){
    const x=k*1.66
    rim(matrix,a=>[x+.37*cos(a),-.24+.16*k*k+.108*sin(2*a),.033+.08*sin(a)],.038,0x75dee0,48)
  }
  for(let i=0;i<85;i++){
    const x=i*1.114%5.18-2.59
    const y=.31*(2*(x/2.95)**2-1)+.15*sin(4*i)
    oval(matrix,[x,y,.016],.043,0xe9ae83,8)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
