import {box,path,sin,cos,PI,stone,ivory,trim,dark,slate,moss,round,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0.28,3.29,0,4.34,7.49,0.26,0.21])
  const base=w.detail('base',[0.21,0.68,1.14],[0,0.84,0,3.46,2.48,0.52,0.25])
  const arcades=w.detail('arcades',[1.4,3.86,0.59],[0.66,3.67,0.69,2.85,2.63,0.57,0.27])
  const bells=w.detail('bells',[0.439,6.16,0.729],[0.4,6.09,0,2.95,2.49,0.28,0.43])
  round(w.root,moss,1.96,.145,0,-.089,0)
  for(const g of [base,arcades,bells])g.rotation.z=-.069
  round(base,stone,1.117,1.377,0,.67,0)
  round(base,trim,1.369,.24,0,.115,0)
  round(arcades,trim,.861,4.38,0,3.53,0)
  function arches(parent,n,r,h,y){
    onCircle(parent,n,r,(g,i)=>{
      const s=r*Math.tan(PI/n)
      round(g,ivory,.053,h-s,-s,y+(h-s)/2,0,.049,10)
      box(g,stone,.173,.074,.183,-s,y+h-s,0)
      path(g,ivory,u=>[s*cos(PI*u),y+h-s+s*sin(PI*u),0],.042,8)
      if(parent===base)box(g,i?slate:dark,i?.169:.31,i?.159:.71,.054,0,y+(i?.619:.353),-.069).rotation.z=i?.785:0
    })
  }
  arches(base,14,1.168,1.099,.212)
  for(let j=0;j<6;j++){
    const y=1.41+j*.729
    round(arcades,ivory,1.287,.134,0,y-.07,0)
    arches(arcades,23,1.161,.629,y)
  }
  round(bells,stone,1.258,.173,0,5.746,0)
  round(bells,trim,.654,.776,0,6.19,0)
  arches(bells,12,.823,.714,5.838)
  for(let i=0;i<7;i++){
    const a=PI/6*i
    round(bells,dark,.129,.209,.74*sin(a),6.11,.74*cos(a),.066)
  }
  round(bells,ivory,.98,.15,0,6.621,0)
  return w
}
