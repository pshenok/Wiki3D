import {T,model,group,mesh,box,bar,bead,ink,metal,tau} from '../lib/forms.js'
const {sin,cos,min,max,PI,atan2}=Math
export function create(){
  const {root,part,targets}=model()
  const a=part('first',[1.47,.51,.087]),b=part('second',[-.53,.914,.1])
  const c=part('sum',[1.1,1.66,.15]),copy=part('transfer')
  const stroke=ink(0x345572),axes=ink(0x86adcc)
  for(let j=-2;j<=4;j++)bar(root,j?stroke:axes,j?.009:.021,[j,-1,0],[j,4,0])
  for(let j=-1;j<=4;j++)bar(root,j?stroke:axes,j?.009:.021,[-2,j,0],[4,j,0])
  for(let i=-2;i<=4;i++)for(let j=-1;j<=4;j++)bead(root,axes,.023,i,j,0,7)
  function arrow(g,dx,dy,z,color,r){
    const shape=group(g,null,0,0,z)
    shape.rotation.z=atan2(dy,dx)-PI/2
    const length=Math.hypot(dx,dy),mat=metal(color)
    bar(shape,mat,r,[0,0,0],[0,length-.318,0])
    mesh(shape,mat,new T.ConeGeometry(2.37*r,.423,19),0,length-.211,0)
  }
  arrow(a,3,1,.106,0x299eff,.079)
  arrow(b,-1,2,.108,0xf9794f,.079)
  arrow(c,2,3,.143,0x67ee86,.092)
  arrow(copy,-1,2,.155,0xffc15a,.072)
  const guide=ink(0x7bc3ff,.75),other=ink(0xffc575,.74)
  for(let j=0;j<14;j++){
    const at=t=>[-1+3*t,2+t,.066],bt=t=>[3-t,1+2*t,.068]
    bar(c,guide,.018,at(j/14),at((j+.56)/14),6)
    bar(c,other,.018,bt(j/14),bt((j+.56)/14),6)
  }
  for(const [x,y] of [[0,0],[3,1],[-1,2],[2,3]])bead(root,ink(0xfaeeda),.072,x,y,.131,13)
  function update(t=0,id=''){
    const u=id==='first'||id==='second'?0:min(1,max(0,.5+.851*cos(.939*t)))
    copy.position.set(3*u,u,0)
    copy.userData.anchor=[-.5,1,.155]
    copy.visible=!id||id==='transfer'||id==='sum'
    c.visible=id!=='first'&&id!=='second'
  }
  function view(id,aspect=1){
    const d=id==='second'||id==='first'?5.32:7.55/min(1.12,max(1,aspect))
    return {center:id==='second'?[-.38,1.05,0]:id==='first'?[1.42,.577,0]:[1,1.5,0],span:d,yaw:id?0:-.201,pitch:id?0:.265}
  }
  update()
  return {root,targets,update,view}
}
