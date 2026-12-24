import {scene,TAU,points,V} from './organics.js'
const {cos,sin,PI,max,abs}=Math
export const ink=0x152033,white=0xfff9ed,orange=0xfa7022,gold=0xffbb24,slate=0x354865
export function bird(yaw=1.13,pitch=.18){
  const {root,targets,part,group,oval,tube,sheet,batch}=scene()
  const frames={},moves=[]
  function detail(id,x,y,z,span,a=yaw,b=pitch){
    frames[id]={center:[x,y,z],span,yaw:a,pitch:b}
    return part(id,[x,y,z])
  }
  function egg(g,c,y,z,w,h,l,tilt=0,x=0){
    const p=oval(g,[x,y,z],[w,h,l],c,20)
    p.rotation.x=-tilt
    return p
  }
  function face(g,y,z,r,c,iris=gold){
    egg(g,c,y,z,r,r,1.12*r)
    for(const d of [-1,1]){
      oval(g,[d*.943*r,y+.105*r,z+.331*r],[.071*r,.209*r,.209*r],iris,18)
      oval(g,[d*.989*r,y+.107*r,z+.331*r],[.057*r,.151*r,.151*r],0x040712,16)
      oval(g,[d*1.04*r,y+.171*r,z+.36*r],.043*r,white)
    }
  }
  // Two mandibles follow a common seam. Profiles supply height, width and curvature.
  function bill(g,z,length,profile,color,lower=color){
    for(const d of [1,-1]){
      const at=(u,t)=>{
        const [y,w,h,k=h*.68]=profile(t)
        return [cos(u*PI)*w,y+d*sin(u*PI)*(d>0?h:k),z+t*length]
      }
      sheet(g,14,32,at,d>0?color:lower)
      tube(g,points(26,t=>at(0,t)),.012,ink,26,5)
      tube(g,points(26,t=>at(1,t)),.012,ink,26,5)
    }
  }
  function fold(g,y,z,w,l,tilt,c1,c2){
    for(const d of [-1,1]){
      egg(g,c1,y,z,.24,.512,l*.78,tilt,d*w)
      for(let i=-3;i<=3;i++){
        const b=i*.119
        egg(g,i%2?c1:c2,y+b*cos(tilt)-.36*l*sin(tilt),z-b*sin(tilt)-.36*l*cos(tilt),.125,.125,l*(.767-.025*abs(i)),tilt+.024*i,d*(w+.136-.017*i*i))
      }
      for(let i=-2;i<=2;i++){
        egg(g,c1,y+.133*i,z+.242,.112,.133,l*.421,tilt-.05,d*(w+.205-.021*i*i))
      }
    }
  }
  function legs(g,c,w,y,z,end,offset=0,web=false){
    for(const d of [-1,1]){
      const x=d*w,e=z+offset*d,h=(y+end)*.5
      tube(g,[[x,y,z],[x,h,z-.146],[x,end,e]],.057,c,16)
      oval(g,[x,h,z-.146],.087,c)
      if(web)sheet(g,9,11,(u,v)=>[x+(u-.5)*v*.5,end-.04*v,e+v*(.41+.09*sin(PI*u))],c)
      for(const i of [-1,0,1])tube(g,[[x,end,e],[x+.137*i,end-.023,e+.24],[x+.25*i,end-.04,e+(i?.41:.5)]],t=>.046-.025*t,c,9)
    }
  }
  // Fit the default projection once. The orbit controls take over after opening.
  function finish(){
    for(const g of Object.values(targets))batch(g)
    for(const f of moves)f(0)
    root.updateMatrixWorld(true)
    const v=V([0,0,0])
    let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity
    root.traverse(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.position
      for(let i=0;i<p.count;i++){
        const {x,y,z}=v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
        const u=x*cos(yaw)-z*sin(yaw),h=y*cos(pitch)-(x*sin(yaw)+z*cos(yaw))*sin(pitch)
        a=Math.min(a,u);b=max(b,u);c=Math.min(c,h);d=max(d,h)
      }
    })
    const x=(a+b)/2,y=(c+d)/2
    const center=[x*cos(yaw)-y*sin(pitch)*sin(yaw),y*cos(pitch),-x*sin(yaw)-y*sin(pitch)*cos(yaw)]
    function update(t=0,id=''){
      root.rotation.y=id?0:.084*sin(.66*t)
      for(const f of moves)f(t,id)
    }
    function view(id,aspect=1){
      const span=(moves.length?1.38:1.19)*max((b-a)/aspect,d-c)*Math.min(1,aspect)
      return frames[id]||{center,span,yaw,pitch}
    }
    return {root,targets,view,update}
  }
  return {detail,group,egg,face,bill,fold,legs,oval,tube,sheet,moves,finish}
}
