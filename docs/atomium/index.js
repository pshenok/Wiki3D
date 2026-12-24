import {metal,bar,bead,group,path,sin,cos,PI,slate,round,ring,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.26,0,7.4,7.04,0.3,0.194])
  const spheres=w.detail('spheres',[0,5.96,0],[0,5.96,0,2.97,2.61,0.31,0.31])
  const links=w.detail('links',[1.16,3.82,1.27],[1.16,3.82,1.27,4.59,4.17,0.31,0.31])
  const center=w.detail('center',[0,3.27,0],[0,3.27,0,3.84,3.06,-0.548,0.25])
  const silver=metal(0xbfd4e1),points=[]
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const p=[(x-z)*1.072,3.27+(x+y+z)*.875,(x-2*y+z)*.619]
    points.push(p)
    bead(spheres,silver,.536,...p,28)
    const seam=group(spheres,null,...p)
    ring(seam,slate,.537,0,.013)
    onCircle(seam,8,0,g=>path(g,slate,u=>[0,.537*cos(PI*u),.537*sin(PI*u)],.009,16))
    bar(links,silver,.101,[0,3.27,0],p)
    if(x+y+z===-1)bar(links,slate,.143,[p[0],0,p[2]],p)
  }
  for(let i=0;i<8;i++)for(const mask of [1,2,4])if(!(i&mask))bar(links,silver,.101,points[i],points[i+mask])
  bead(center,metal(0x89afc6),.536,0,3.27,0,32)
  round(w.root,slate,1.018,.253,0,.126,0)
  return w
}
