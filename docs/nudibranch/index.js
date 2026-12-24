import {scene,TAU} from '../lib/organics.js'
const {sin,cos,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const rhinophores=part('rhinophores',[-1.543,1.116,0.33])
  const gills=part('gills',[1.52,1.153,0])
  const mantle=part('mantle',[0,0.782,0.62])
  oval(root,[0,.033,0],[2.43,.202,.696],0xfdb447,36)
  oval(mantle,[0,.41,0],[2.373,.541,1.079],0xfbd647,44)
  for(let i=0;i<153;i++){
    const a=i*2.4,r=sqrt(i/153)
    oval(mantle,[2.326*r*sin(a),.41+.538*sqrt(1-r*r),1.048*r*cos(a)],i%4?.106:.079,i%7?0xffe563:0xca7c22,10)
  }
  for(const s of [-1,1]){
    const p=group(rhinophores,[-1.529,.727,s*.412])
    p.rotation.x=s*.248
    tube(p,[[0,0,0],[0,.637,0]],.052,0xed8626)
    for(let i=0;i<10;i++)oval(p,[0,.242+.042*i,0],[.121-.005*i,.038,.121-.005*i],0xd3602b).rotation.z=.283
  }
  const crown=group(gills,[1.361,.754,0])
  for(let i=0;i<9;i++){
    const g=group(crown)
    g.rotation.y=i*TAU/9
    tube(g,[[0,0,0],[0,.341,.199],[0,.608,.421]],u=>.053-.04*u,0xd87827)
    for(let j=0;j<8;j++)for(let s of [-1,1])oval(g,[.06*s,.179+.051*j,.119+.037*j],[.105-.005*j,.023,.054],0xf58935,9).rotation.z=.445*s
  }
  batch(crown)
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"rhinophores":[-1.46,1.08,0,1.729,-0.56,0.38],"gills":[1.36,1.103,0,1.81,0.326,0.656],"mantle":[0,0.331,0,3.81,0.482,0.46]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    crown.rotation.z=.103*sin(2.13*t)
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.527,0,5.676,3.874,-0.44,0.495]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
