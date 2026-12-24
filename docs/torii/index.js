import {metal,box,tau,path,sin,cos,ivory,bronze,dark,slate,water,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2,0,7.5,6.3,0.41,0.37])
  const pillars=w.detail('pillars',[-1.71,2.37,0],[-1.71,2.18,0,3.4,4.9,0.67,0.29])
  const braces=w.detail('braces',[1.72,1,1.16],[1.72,1,0,3.9,3,0.84,0.49])
  const lintel=w.detail('lintel',[0,4.06,0],[0,3.84,0,6.46,2.8,0.4,0.27])
  const red=metal(0xee491d)
  round(w.root,water,3.51,.13,0,-.1,0)
  for(const s of [-1,1]){
    const x=s*1.73
    round(pillars,red,.272,3.91,x,1.91,0,.225)
    round(pillars,dark,.283,.5,x,.23,0)
    box(braces,red,.24,.25,3.16,x,1.62,0)
    for(const z of [-1.12,1.12]){
      round(braces,red,.159,1.95,x,.95,z,.147)
      round(braces,dark,.164,.35,x,.15,z)
      box(braces,slate,.51,.1,.46,x,1.97,z)
    }
  }
  box(lintel,red,5.4,.31,.26,0,3.13,0)
  for(const [y,r,m] of [[3.93,.31,red],[4.15,.23,slate],[4.28,.059,bronze]]){
    for(let i=0;i<32;i++){
      const x=(i-15.5)/5
      box(lintel,m,.209,r,m===slate?.82:.56,x,y+.003*x**4,0).rotation.z=.012*x**3
    }
  }
  box(lintel,bronze,.56,.84,.27,0,3.5,.04)
  box(lintel,dark,.44,.76,.035,0,3.5,.19)
  for(let i=0;i<3;i++)box(lintel,bronze,.122,.115,.045,0,3.3+.2*i,.221).rotation.z=.785
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const r=.31+.143*i
    path(w.root,ivory,u=>[1.73*s+r*cos(tau*u),-.024,.61*r*sin(tau*u)],.014,42,true)
  }
  return w
}
