import {T,model,mesh,bead,bar,path,surface,ink,metal,frosted,tau} from '../lib/forms.js'
const {sin,cos,cosh,PI}=Math
const a=1.29,half=1.353
const point=(v,q)=>{
  const y=(v*2-1)*half,r=a*cosh(y/a)
  return [r*cos(q),y,r*sin(q)]
}
export function create(){
  const {root,targets,part}=model()
  const frame=part('rings',[.973,half,1.833]),film=part('film',[-1.29,0,0]),curve=part('catenary')
  const edge=a*cosh(half/a)
  for(const s of [-1,1]){
    mesh(frame,metal(0xf5ae59),new T.TorusGeometry(edge,.081,9,94),0,s*half,0).rotation.x=PI/2
    const x=s*(edge+.35)
    bar(frame,metal(0x95513c),.083,[x,s*half,0],[s*edge,s*half,0])
    bead(frame,metal(0xfac564),.123,x,s*half,0)
  }
  surface(film,frosted(0x5accfa,.24),(u,v)=>point(v,tau*u),86,32)
  for(let i=1;i<15;i++){
    const v=i/15
    const tint=new T.Color(0x5567ff).lerp(new T.Color(0x1eefd4),v)
    path(film,ink(tint,.72),u=>point(v,tau*u),.012,82,true)
  }
  for(let i=0;i<30;i++)path(film,ink(0x6de1ee,.49),v=>point(v,i*tau/30),.01,27)
  path(curve,ink(0xffea89),v=>point(v,0),.041,55)
  const trace=bead(curve,ink(0xfffbe5),.094,0,0,0,15)
  curve.userData.anchor=[a,0,0]
  function update(t=0,id=''){
    curve.rotation.y=id==='catenary'?0:-.64-.59*t
    trace.position.set(...point(.5+.49*sin(1.53*t),0))
    film.visible=id!=='catenary'
    curve.visible=id!=='rings'
  }
  function view(id,aspect=1){
    if(id==='catenary')return {center:[1.426,0,0],span:3.89,yaw:-.06,pitch:.031}
    return {center:[0,0,0],span:5.96/Math.min(1.21,Math.max(1,aspect)),yaw:-.325,pitch:id==='rings'?.841:.45}
  }
  update()
  return {root,targets,update,view}
}
