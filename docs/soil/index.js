import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const litter=part('litter',[-.776,1.935,.654]),top=part('topsoil',[.385,.984,1.288])
  const sub=part('subsoil',[-.422,-.18,1.288]),base=part('parent',[.316,-1.478,1.296])
  const y=(j,x)=>[-2.264,-.919,.391,1.418,1.693][j]+(j?.063*sin(x*3+j)+.035*sin(6*x+.5*j):0)
  const strata=[base,sub,top,litter]
  const colors=[0xb7977b,0xbb5532,0x6e3d36,0x442d2a]
  for(let j=0;j<4;j++){
    const g=strata[j],c=colors[j],h=(x,v)=>y(j,x)*(1-v)+v*y(j+1,x)
    for(const s of [-1,1]){
      sheet(g,62,1,(u,v)=>[4*u-2,h(4*u-2,v),s*1.281],c)
      sheet(g,3,1,(u,v)=>[s*2,h(s*2,v),1.281*(2*u-1)],c)
    }
    if(!j||j===3)sheet(g,62,2,(u,v)=>[4*u-2,h(4*u-2,j?1:0),1.281*(2*v-1)],c)
    const rock=paint([0xe4c69f,0xdf8051,0x986345,0x916236][j],{flatShading:true})
    for(let i=0;i<82;i++){
      const x=1.829*sin(i*2.464+j),k=.12+.76*((i*.382)%1)
      const r=(j?.051:.142)*(.38+.876*sin(i*i)**2)
      oval(g,[x,h(x,k),1.273],[r*1.331,r*.898,r*.348],rock,7).rotation.z=.631*cos(3.41*i)
    }
  }
  // Roots from clumps along the cut face continue into the mineral layers.
  for(let i=0;i<6;i++){
    const x=-1.692+.673*i
    const path=curve(points(9,t=>[x+.081*sin(i*5+t*9),y(4,x)-t*(1.836+.641*cos(i*4.154)),1.313]))
    tube(top,path,t=>.034*(1-t)+.004,0xf6d497,27)
    for(let n=2;n<9;n++){
      const p=path.getPoint(n/10),s=n%2?1:-1
      tube(top,[p.toArray(),[p.x+.137*s,p.y-.122,p.z],[p.x+s*.218,p.y-.417,p.z]],t=>.014*(1-t),0xf6d497,7,5)
    }
  }
  for(let i=0;i<75;i++){
    const x=-1.918+3.794*((i*.618)%1),z=1.22-2.302*((i*.45253)%1),h=y(4,x)
    const a=i*1.644
    const leaf=oval(litter,[x,h+.041,z],[.146,.023,.073],[0xf4a12a,0xc56629,0xd5c54f][i%3],8)
    leaf.rotation.y=a
    leaf.rotation.z=.19*sin(i)
    for(let j=0;j<6;j++){
      const c=a+j*2.36,k=.317+.136*cos(i+j),w=.028
      sheet(litter,1,5,(u,t)=>{
        const r=.21*t*t,rim=(u-.5)*w*(1-t*t)*2
        return [x+r*cos(c)+rim*sin(c),h-.034+k*t,z+r*sin(c)-rim*cos(c)]
      },j%2?0x73b949:0x3c9950)
    }
  }
  for(const g of strata)batch(g)
  function update(t=0,id=''){
    root.rotation.y=id?0:.16*sin(.433*t)
  }
  const frames={litter:[0,1.693,.141,4.771,.346,.892],topsoil:[-.343,1.069,.914,3.265,.27,.014],
    subsoil:[0,-.14,.807,4.761,-.326,.107],parent:[0,-1.446,.7,4.024,.473,-.097]}
  const view=id=>camera(frames[id]||[0,.003,0,6.453,.442,.281])
  update()
  return {root,targets,update,view}
}
