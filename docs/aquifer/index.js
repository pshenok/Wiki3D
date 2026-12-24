import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const recharge=part('recharge',[-2.348,1.426,.325]),water=part('aquifer',[.262,-.94,1.165])
  const seal=part('confining',[.334,-.247,1.158]),well=part('well',[1.686,.857,1.164])
  const level=x=>-.649+1.972/(1+Math.exp((x+1.483)*3.616))
  const cover=x=>Math.min(1,Math.max(0,(x+2.256)*.573))
  const surface=x=>level(x)+cover(x)*1.215+.069
  const heights=[x=>-2.02,x=>level(x)-.728,level,x=>level(x)+cover(x)*.583,x=>surface(x)-.069,surface]
  for(let j=0;j<5;j++){
    const g=[seal,water,seal,seal,recharge][j],c=[0x765974,0x228bc1,0xab7052,0xe3ae69,0x7aaa43][j]
    const h=(x,v)=>heights[j](x)*(1-v)+heights[j+1](x)*v
    for(const s of [-1,1]){
      sheet(g,82,1,(u,v)=>[6*u-3,h(6*u-3,v),1.123*s],c)
      sheet(g,2,1,(u,v)=>[3*s,h(3*s,v),2.246*u-1.123],c)
    }
    if(!j||j===4)sheet(g,82,4,(u,v)=>[6*u-3,h(6*u-3,j?1:0),2.246*v-1.123],c)
  }
  // Repeated grains show that water occupies openings in a porous rock.
  for(let i=0;i<42;i++){
    const x=-2.928+i*.142
    for(let j=0;j<3;j++)oval(water,[x,level(x)-.148-.217*j+.036*cos(i*j+2*i),1.125],
      [.057+.025*sin(i*j),.06,.018],(i+j)%2?0x80cbcf:0x469da7,7)
  }
  for(let i=0;i<9;i++){
    const x=-.982+i*.415,z=-.495+.371*sin(2.76*i),y=surface(x),s=.59+.109*sin(4*i)
    tube(recharge,[[x,y,z],[x,y+s*.588,z]],.047,0x6e4531,4)
    for(let k=0;k<3;k++)tube(recharge,[[x,y+s*(.24+.21*k),z],[x,y+s*(.931+.185*k),z]],t=>s*(.324-.05*k)*(1-t),k===2?0x6bbd58:0x35785b,4,9)
  }
  batch(recharge)
  batch(water)
  batch(seal)
  // The front cut follows the borehole. A flowing well has enough
  // pressure for the water to clear the ground here in the lowland.
  for(const s of [-1,1])tube(well,[[1.67+s*.105,-.859,1.134],[1.67+s*.105,.868,1.134]],.032,0xe3ded9,5)
  tube(well,[[1.67,-.958,1.142],[1.67,.869,1.142]],.081,0x23defb,4)
  const jet=curve([[1.67,.857,1.14],[1.751,1.107,1.128],[1.976,1.194,1.048],[2.292,.637,.897]])
  tube(well,jet,t=>.076-.045*t,0x60e4ff,31)
  oval(well,[2.346,.647,.826],[.436,.032,.193],0x2fbbc3)
  const drops=[]
  for(let i=0;i<13;i++)drops.push(oval(recharge,[0,0,0],[.029,.082,.028],0x9fe2ff,8))
  const trace=curve(points(42,t=>[5.758*t-2.875,level(5.758*t-2.875)-.356,1.162]))
  const flow=points(11,()=>oval(water,[0,0,0],.047,0xdaffff,9))
  const rise=points(4,()=>oval(well,[0,0,0],.047,0xd3ffff,9))
  function update(t=0){
    drops.forEach((d,i)=>d.position.set(-2.945+(i*.238)%1.031,2.411-(t*.775+.313*i)%1.146,.955-(i*.414)%1.887))
    flow.forEach((d,i)=>d.position.copy(trace.getPointAt((t*.097+i/12)%1)))
    rise.forEach((d,i)=>d.position.set(1.67,-.879+1.714*((.68*t+.2*i)%1),1.205))
  }
  const frames={recharge:[-1.922,1.091,.046,4.32,-.383,.395],aquifer:[-.082,-.429,.237,6.183,.041,.038],
    confining:[.14,-.318,.65,4.063,.121,.047],well:[1.674,.243,.877,3.684,.178,.089]}
  const view=(id,aspect=1)=>camera(frames[id]||[-.042,.061,.029,7.62/Math.min(1.267,Math.max(1,aspect)),.306,.235])
  update()
  return {root,targets,update,view}
}
