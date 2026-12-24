import {T,model,mesh,ink,tau} from '../lib/forms.js'
import {globe} from '../jupiter/index.js'
const {cos,sin,min,max,sqrt}=Math
export function create(){
  const {root,part,targets}=model()
  const surface=part('surface'),cap=part('cap',[0,1.745,0])
  function texture(x,y,z,rock=false){
    const n=sin(11*x+4*z+sin(20*y))+cos(9*y+6*x+cos(10*z))+.47*sin(42*x+37*y+22*z)
    let c=rock?new T.Color(0x827470):new T.Color(0xd35932).lerp(new T.Color(0xffb66c),.38+.19*n)
    let h=(rock?.041:.004)*n
    const pits=rock?25:85
    for(let i=0;i<pits;i++){
      const q=i*2.4,u=(2*i+1)/pits-1,f=sqrt(1-u*u)
      const r=(rock?.129:.061)*(1+.62*sin(i*17))
      const d=((f*cos(q)-x)**2+(u-y)**2+(f*sin(q)-z)**2)/(r*r)
      if(d<1.36){
        h+=(d>1?.19:-.33*(1-d))*r
        c.multiplyScalar(d>1?1.28:.62+.11*d)
      }
    }
    return [c.multiplyScalar(.89+.11*n),h]
  }
  globe(surface,1.73,texture,162)
  for(const s of [-1,1]){
    const dome=mesh(cap,new T.MeshStandardMaterial({color:0xd6e8ed,roughness:.84}),new T.SphereGeometry(1.784,70,12,0,tau,0,s>0?.327:.247))
    if(s<0)dome.rotation.x=Math.PI
  }
  const moons=['phobos','deimos'].map((id,i)=>{
    const g=part(id),r=i?.178:.245,a=i?4.04:2.79
    globe(g,r,(x,y,z)=>{
      const [color,h]=i?texture(z,x,y,true):texture(x,y,z,true)
      if(i)return [color.lerp(new T.Color(0xa18e7a),.21),.71*h]
      const crater=((x+.22)**2+(y-.24)**2+(z-.95)**2)/.129
      return [color.multiplyScalar(crater<1?.64:crater<1.19?1.31:1),h*.86-.22*max(0,1-crater)]
    },76).scale.set(i?1.16:1.22,i?.88:.85,1)
    const line=mesh(root,ink(0xfac399,.47),new T.TorusGeometry(a,.009,6,124))
    line.rotation.x=Math.PI/2
    return {g,r,a,line,id,rate:i?.124:.486}
  })
  function update(t=0,focus=''){
    surface.rotation.y=t*.151
    surface.visible=cap.visible=!focus||focus==='surface'||focus==='cap'
    for(const {g,id,a,line,rate} of moons){
      const q=t*rate+(id==='phobos'?2.86:-.34)
      g.position.set(a*cos(q),0,-a*sin(q))
      g.rotation.y=q
      g.visible=!focus||focus===id
      line.visible=!focus
    }
  }
  function view(id,aspect=1){
    const m=moons.find(v=>v.id===id)
    if(m)return {center:m.g.position.toArray(),span:m.r*3.4,yaw:.26,pitch:.23}
    if(id==='cap')return {center:[0,1.34,0],span:2.1,yaw:.1,pitch:1.14}
    return {center:[0,0,0],span:id?4.32:9.65/min(1.56,max(1,aspect)),yaw:.12,pitch:id?.22:.42}
  }
  update()
  return {root,targets,update,view}
}
