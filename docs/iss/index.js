import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,paint,cyl,steel,light,dark,brass} from '../gears/parts.js'
const {sin}=Math
function panel(g,x,y,z,w,h,n=6,k=3){
  const tile=paint(0x204798,.25,.24)
  box(g,steel,w,h,.052,x,y,z)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++)
    box(g,tile,w/n-.022,h/k-.02,.023,x+w*((i+.5)/n-.5),y+h*((j+.5)/k-.5),z+.032)
}
export function create(){
  const w=exhibit([0,0,0.522,13.664,10.36,0.408,0.617])
  const frame=w.detail('truss',[-1.598,.279,-.49],[0,0,-.49,7.622,4.07,.137,.531])
  const cells=w.detail('solar',[4.427,1.673,-.47],[4.385,.532,-.45,5.374,6.792,.159,.222])
  const modules=w.detail('modules',[0,0,2.371],[0,0,.991,6.539,5.14,.757,.76])
  const arm=w.detail('arm',[-1.566,1.649,1.469],[-1.274,.965,1.562,3.453,3.214,-.612,.189])
  for(const y of [-.247,.247])for(const z of [-.786,-.238])
    bar(frame,steel,.054,[-5.89,y,z],[5.89,y,z])
  for(let j=0;j<24;j++)for(const z of [-.786,-.238]){
    const x=-5.88+j*.49
    bar(frame,light,.041,[x,-.247,z],[x+.49,.247,z])
    bar(frame,light,.038,[x,-.247,z],[x,.247,z])
  }
  for(let s of [-1,1]){
    for(let i=0;i<2;i++){
      const g=group(cells,null,(3.451+1.715*i)*s,0,-.516)
      for(const k of [-1,1]){
        const frame=box(g,brass,1.393,3.131,.121,0,k*1.93,0)
        for(const v of [-1,1])panel(g,v*.347,k*1.93,.085,.588,3.066,2,10)
      }
      w.motion.push(t=>g.rotation.x=.157*sin(t*.554)-.083)
    }
    box(frame,light,.799,.164,2.142,2.2*s,-.21,-1.47)
    cyl(modules,steel,.492,3.796,0,0,1.27,24,'x')
    cyl(modules,light,.395,1.817,1.448*s,0,1.274,24,'x')
  }
  cyl(modules,steel,.421,6.844,0,0,.581,24)
  for(let i=0;i<7;i++){
    cyl(modules,i%2?light:steel,.463,.856,0,0,-2.29+i*.964,24)
    cyl(modules,i%2?dark:brass,.476,.107,0,0,-2.75+i*.964,24)
  }
  cyl(modules,dark,.463,.336,0,0,3.997,24,'z',.237)
  const joints=[[-.725,.17,1.384],[-1.926,1.621,.821],[-1.125,1.334,2.314]]
  joints.forEach((v,i)=>{
    bead(arm,dark,.186,...v)
    if(i)bar(arm,light,.114,v,joints[i-1])
  })
  return w
}
