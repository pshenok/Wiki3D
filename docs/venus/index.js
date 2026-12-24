import {T,model,mesh,surface,ink,bead,path,tau} from '../lib/forms.js'
import {globe} from '../jupiter/index.js'
const {sin,cos,max,min,PI}=Math
export function create(){
  const {root,targets,part}=model()
  const world=part('ground',[.57,.373,1.39]),clouds=part('clouds',[-1.44,.68,1.57]),air=part('air',[1.64,-.43,1.148])
  const energy=part('heat',[.78,-.32,1.716])
  globe(world,1.569,(x,y,z)=>{
    const n=cos(13*x+sin(16*y))+sin(17*z+2*sin(9*x))+.51*cos(44*x+38*y)+.36*sin(51*z+7*x)
    const c=new T.Color(0x642a18).lerp(new T.Color(0xe59b3c),.52+.168*n)
    const volcano=max(0,1-4*Math.sqrt((x-.42)**2+(y-.29)**2+(z-.86)**2))
    return [c,.015*n+.114*volcano**1.38-.041*max(0,volcano-.84)*5.5]
  },153)
  const start=1.86,end=6.108
  const point=(angle,r,t)=>[r*cos(t)*sin(angle),r*sin(t),r*cos(t)*cos(angle)]
  for(const [g,r,w,c] of [[air,1.557,.451,0xde6525],[clouds,2.008,.122,0xffebaa]]){
    for(const a of [start,end]){
      surface(g,ink(c),(u,v)=>point(a,r+w*u,(v-.5)*PI),7,103)
      for(let j=1;j<6;j++){
        path(g,ink(0xffbc65),v=>point(a,r+w*j/6,(v-.5)*PI),.007,86)
      }
    }
  }
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
  skin.userData.literalRGB=true
  const shell=surface(clouds,skin,(u,v)=>point(start+u*(end-start),2.13,(v-.5)*PI),133,97)
  const coords=shell.geometry.attributes.position,colors=[]
  for(let j=0;j<coords.count;j++){
    const x=coords.getX(j),y=coords.getY(j),z=coords.getZ(j)
    const phase=9*y+2*sin(2*x+z)+.48*sin(13*x+2*z)
    const n=.56+.17*cos(phase)+.13*sin(3*phase+sin(19*z))+.074*cos(77*y+x)
    const c=new T.Color(0xea8f31).lerp(new T.Color(0xffface),n)
    colors.push(c.r,c.g,c.b)
  }
  shell.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const marker=[]
  for(let j=0;j<9;j++){
    const a=.173+.48*(j%3),b=-.762+.575*(j%3)+.159*Math.floor(j/3)
    const at=u=>point(a+.084*u,1.631+.383*sin(PI*u),b+.086*u)
    const dot=bead(energy,ink(j%2?0xffff73:0xff9145),.051,0,0,0,10)
    path(energy,ink(0xffbf22,.88),at,.011,21)
    marker.push({dot,at,j})
  }
  mesh(air,ink(0xff9423,.11),new T.SphereGeometry(2.004,83,52))
  function update(t=0,id=''){
    world.rotation.y=-.057*t
    clouds.visible=air.visible=id!=='ground'
    energy.visible=!id||id==='heat'
    for(const {dot,at,j} of marker)dot.position.set(...at((t*.44+.447*j)%1))
  }
  function view(id){
    const [yaw,pitch,span]=({ground:[.65,.294,4.1],clouds:[-1.67,.26,5.34],air:[.24,-.12,5.17],heat:[1.09,-.05,4.92]})[id]||[.32,.237,5.23]
    return {center:[0,0,0],yaw,pitch,span}
  }
  update()
  return {root,targets,update,view}
}
