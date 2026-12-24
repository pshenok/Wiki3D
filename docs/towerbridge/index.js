import {metal,bar,box,group,path,cos,stone,ivory,tile,slate,water,round,poly,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.53,0,10.78,5.72,0.485,0.28])
  const towers=w.detail('towers',[1.54,1.83,0.514],[1.54,1.83,0.514,3.37,4.28,0.31,0.31])
  const bascules=w.detail('bascules',[0,0.998,0],[0,0.998,0,4.641,3.191,0.31,0.31])
  const chains=w.detail('chains',[3.16,1.376,0.435],[3.16,1.376,0.435,3.42,2.81,0.31,0.31])
  const blue=metal(0x2980ba)
  box(w.root,water,10.324,.131,2.43,0,-.206,0)
  for(const s of [-1,1]){
    const x=1.57*s
    box(towers,slate,1.166,.62,1.561,x,.143,0)
    box(chains,slate,3.454,.137,.931,3.311*s,.652,0)
    const wing=group(bascules,null,x,.652,0)
    box(wing,slate,1.561,.138,.902,-s*.781,0,0)
    w.motion.push(t=>wing.rotation.z=-s*1.237*(.5-.5*cos(t*.919)))
    box(towers,stone,.861,1.46,1.2,x,2.121,0)
    poly(towers,slate,[[-.517,0],[0,.801],[.517,0]],1.241,x,2.79,0)
    for(const d of [-1,1]){
      box(wing,blue,1.561,.084,.056,-s*.781,.061,.478*d)
      box(towers,ivory,.891,2.31,.197,x,1.562,.553*d)
      for(const a of [-1,1]){
        const u=x+a*.346,z=.542*d
        round(towers,stone,.138,2.713,u,1.796,z,.138,8)
        round(towers,slate,.165,.489,u,3.375,z,.014,8)
        for(let i=0;i<3;i++)box(towers,tile,.111,.235,.033,x+(i-1)*.185,1.715+a*.387,.668*d)
      }
      const z=.445*d
      const p=t=>[s*(1.64+3.361*t),.791+1.793*(1-t)**2,z]
      path(chains,blue,p,.052,24)
      for(let j=2;j<12;j++){
        const v=p(j/12)
        bar(chains,blue,.018,[v[0],.68,z],v)
      }
    }
  }
  for(const d of [-1,1]){
    box(towers,blue,3.18,.188,.236,0,2.431,d*.414)
    for(let i=-5;i<=5;i++)box(towers,ivory,.026,.126,.25,i*.201,2.434,d*.414).rotation.z=.628
  }
  return w
}
