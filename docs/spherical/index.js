import {exhibit} from '../lib/exhibit.js'
import {metal,ink,bead,path,surface,tau,gold,coral} from '../lib/forms.js'
const {sin,cos,sqrt}=Math
export function create(){
  const w=exhibit([0,0,0,5.45,5.45,.78,.5])
  const zone=w.detail('octant',[1.46,1.46,1.46],[.78,.78,.78,4.7,4.7,.78,.62])
  const edges=w.detail('arcs',[1.805,0,1.805],[1.35,0,1.35,4.34,3.32,.78,.34])
  const corners=w.detail('corners',[0,2.55,0],[0,2.27,0,3,2.2,.78,1.17])
  const globe=(u,v,r=2.51)=>[r*cos(u)*cos(v),r*sin(v),r*sin(u)*cos(v)]
  const latitude=ink(0x71aee7)
  bead(w.root,metal(0x174b86),2.5,0,0,0,80)
  for(let i=-5;i<=5;i++)path(w.root,latitude,u=>globe(tau*u,i*tau/24),.011,80,true)
  for(let i=0;i<12;i++)path(w.root,latitude,u=>globe(i*tau/24,tau*u),.011,80,true)
  surface(zone,metal(0x25b9b8),(u,v)=>globe(v*tau/4,u*tau/4,2.533),32,32)
  const rotate=(i,x,y,z)=>[[x,0,0],[0,x,0],[0,0,x]][i].map((a,k)=>a+(k===(i+1)%3?y:k===(i+2)%3?z:0))
  const arc=(i,t)=>rotate(i,2.55*cos(t*tau/4),2.55*sin(t*tau/4),0)
  const line=ink(gold),tick=ink(0xffffff)
  for(let i=0;i<3;i++){
    path(edges,line,t=>arc(i,t),.039,45)
    bead(corners,metal(coral),.125,...arc(i,0),24)
    for(let j=0;j<2;j++)path(corners,tick,u=>{
      let a=.411,b=.411*u
      return rotate(i,sqrt(2.564**2-a*a-b*b),j?a:b,j?b:a)
    },.023,12)
  }
  const traveler=bead(edges,tick,.095,0,0,0,18)
  w.motion.push(t=>traveler.position.set(...arc(Math.floor(t*.4)%3,t*.4%1)))
  return w
}
