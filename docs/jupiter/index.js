import {T,model,mesh,ink,tau} from '../lib/forms.js'
const {sin,cos,abs,sqrt,min,max,exp}=Math
const hue=c=>new T.Color(c)

// Color and relief are procedural illustrations, not maps from a spacecraft.
export function globe(g,r,shade,res=84){
  const shape=new T.SphereGeometry(1,res,Math.floor(res*.61))
  const p=shape.attributes.position, colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const [color,height=0]=shade(x,y,z)
    colors.push(color.r,color.g,color.b)
    const d=r*(height+1)
    p.setXYZ(i,x*d,y*d,z*d)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shape.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95})
  mat.userData.literalRGB=true
  return mesh(g,mat,shape)
}

export function create(){
  const {root,part,targets}=model()
  const planet=part('planet')
  globe(planet,1.83,(x,y,z)=>{
    const swirl=.007*sin(12*x+47*y+9*z)+.004*cos(73*y+25*z+18*x)
    const q=y+swirl
    const bands=cos(28*q)+.33*cos(43*q)+.31*cos(97*q)+.15*sin(154*q)
    const base=hue(0x97422d).lerp(hue(0xffedc2),min(1,max(.03,.63+.33*bands)))
    base.lerp(hue(0x4c4243),max(0,abs(y)-.61)*1.54)
    const d=((x-.25)/.193)**2+((y+.335)/.095)**2
    if(z>0&&d<1.8)base.lerp(hue(d>1.13?0xffebbf:0xc43a18),.83-.15*cos(14*d))
    return [base]
  },178).scale.y=.935
  const moons=[
    ['io',2.45,.224,2.84,.294],['europa',3.08,.20,.67,.147],
    ['ganymede',3.77,.344,4.05,.0735],['callisto',4.52,.317,-.17,.0315]
  ].map(([id,a,r,offset,rate],i)=>{
    const g=part(id)
    const features=Array.from({length:64},(_,j)=>{
      const y=j/32-.98,f=sqrt(1-y*y)
      return [f*cos(j*2.4+3.67*i),y,f*sin(j*2.4+3.67*i),.003+.017*(.5+.5*sin(43*j))]
    })
    globe(g,r,(x,y,z)=>{
      const noise=sin(17*x+sin(18*z)*1.4)+cos(16*y+sin(38*x))
      const c=hue([0xffc441,0xd9edfb,0x948979,0x615858][i])
      let relief=0
      if(i===1){
        const cracks=abs(sin(12*y+1.9*x-2*z)+cos(8*z+3*x))<.18
        c.lerp(hue(0x803f27),cracks?.59:.09*(2+noise))
      }else{
        c.multiplyScalar(.92+noise*.19)
        if(i===2&&sin(7*x+4*y+3*z+noise*.42)>.28)c.lerp(hue(0xe0d4ba),.58)
        for(const [u,v,w,s] of features){
          const d=((x-u)**2+(y-v)**2+(z-w)**2)/s
          if(d<1.56){
            c.lerp(hue(d>1?0xffedd2:i===0?0x571407:0x41383c),i===0?.88:.68)
            relief=d>1?.012:-.014
          }
        }
      }
      return [c,relief]
    })
    const ring=mesh(root,ink(0x8cc9ff,.42),new T.TorusGeometry(a,.008,5,138))
    ring.rotation.x=Math.PI/2
    return {g,id,a,r,offset,rate,ring}
  })
  function update(t=0,focus=''){
    planet.rotation.y=t*.154-.1
    planet.visible=!focus||focus==='planet'
    for(const {g,id,a,offset,rate,ring} of moons){
      const angle=t*rate+offset
      g.position.set(a*cos(angle),0,-a*sin(angle))
      g.rotation.y=angle
      g.visible=!focus||focus===id
      ring.visible=!focus
    }
  }
  function view(id,aspect=1){
    const m=moons.find(v=>v.id===id)
    if(m)return {center:m.g.position.toArray(),span:m.r*2.87,yaw:-.25,pitch:.21}
    return {center:[0,0,0],span:id?4.89:10.78/min(1.48,max(1,aspect)),yaw:.08,pitch:id?.04:.574}
  }
  update()
  return {root,targets,update,view}
}
