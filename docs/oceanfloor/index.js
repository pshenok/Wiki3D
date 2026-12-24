import {T,model,mesh,box,bar,bead,surface,ink,paint,tau} from '../lib/forms.js'
const {cos,sin,min,max,abs,exp}=Math
// A composite coast-to-coast profile. Depth is greatly exaggerated.
function ground(x,z){
  const shelf=.823+.92*max(0,-x-4.046)+.29*max(0,-x-4.22)
  const edge=.5+.5*Math.tanh(3.29*(x+2.66))
  const ridge=1.11*exp(-3.15*(x-.89+.071*sin(3*z))**2)-.244*exp(-89*(x-.89+.071*sin(3*z))**2)
  const trench=1.255*exp(-9.93*(x-3.45)**2)
  const mainland=2.71*max(0,x-3.91)
  const roughness=.03*sin(14*x+3*z)+.023*cos(11*z+6*x)+.043*sin(7*x-3*z)
  return shelf+(-.56-shelf)*edge+ridge-trench+mainland+roughness
}
export function create(){
  const {root,targets,part}=model()
  const shelf=part('shelf',[-3.66,.77,1.171]),deep=part('plain',[-1.35,-.53,1.18])
  const ridge=part('ridge',[.83,.22,1.17]),trench=part('trench',[3.45,-1.71,1.16])
  const sonar=part('sonar',[-1.042,1.548,.141])
  const matte=color=>new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide,flatShading:true})
  const fields=[shelf,deep,ridge,deep,trench]
  const boundaries=[-4.8,-2.29,-.26,2.06,2.86,4.8]
  for(const [i,g] of fields.entries()){
    const xAt=u=>boundaries[i]+(boundaries[i+1]-boundaries[i])*u
    surface(g,matte([0xeac172,0x8ba997,0x628080,0x8ba997,0x766461][i]),(u,v)=>{
      const x=xAt(u),z=2.42*(.5-v)
      return [x,ground(x,z),z]
    },46,19)
    for(const z of [-1.21,1.21]){
      const beds=[0x6c4c46,0x9b6650,0xbe8a5b]
      for(let k=0;k<3;k++){
        const offset=(x,j)=>j===0?-2.207:ground(x,z)-[0,.25,.08,0][j]
        surface(g,matte(beds[k]),(u,v)=>{
          const x=xAt(u)
          return [x,(1-v)*offset(x,k)+v*offset(x,k+1),z]
        },46,1)
      }
    }
  }
  for(const x of [-4.8,4.8])surface(shelf,matte(0x936448),(u,v)=>{
    const z=2.42*(.5-u)
    return [x,-2.207+v*(ground(x,z)+2.207),z]
  },19,1)
  box(root,matte(0x694447),9.6,.079,2.42,0,-2.247,0)
  for(const z of [-1.211,1.211]){
    surface(root,ink(0x209bdb,.397),(u,v)=>{
      const x=-4.8+u*9.6,h=min(1.115,ground(x,z))
      return [x,h+(1.115-h)*v,z]
    },188,1)
  }
  box(root,ink(0x4fd5f5,.399),8.49,.023,2.43,.001,1.114,0)
  for(let j=0;j<31;j++){
    const x=4.17*cos(j*4.32),z=1.04*sin(3.31*j)
    const ripple=bead(root,ink(0xb8ebff),.092,x,1.128,z,7)
    ripple.scale.set(1.38,.08,.21)
  }
  const hull=mesh(sonar,matte(0xed5447),new T.CylinderGeometry(.371,.225,.193,15),-1.05,1.181,.04)
  hull.scale.set(1.74,1,.56)
  box(sonar,matte(0xf3f3ed),.71,.251,.333,-1.032,1.364,.041)
  box(sonar,matte(0x24557b),.56,.096,.342,-1.032,1.388,.04)
  box(sonar,matte(0xf9f3da),.4,.146,.27,-.93,1.526,.049)
  bar(sonar,matte(0xf09e35),.024,[-.914,1.562,.038],[-.914,1.994,.038])
  bar(sonar,matte(0xffffff),.027,[-1.068,1.865,.036],[-.73,1.865,.036])
  const echo=bead(sonar,ink(0xffe954),.084,-1.048,0,.053,13)
  const sound=mesh(sonar,ink(0x72eeff),new T.TorusGeometry(.232,.019,5,24),-1.048,0,.053)
  sound.rotation.x=Math.PI/2
  const lineHeight=ground(-1.048,.053)
  function update(t=0){
    const u=(.36+t*.443)%1
    echo.position.y=sound.position.y=lineHeight+.06+(1.02-lineHeight)*abs(2*u-1)
    sound.scale.setScalar(.31+1.32*u)
  }
  function view(id,aspect=1){
    const [x,y,z,d]=({shelf:[-3.57,.488,.37,3.96],plain:[-1.354,-.41,.51,3.11],ridge:[.887,-.12,.34,3.555],trench:[3.394,-.82,.38,3.66],sonar:[-1.05,.79,.081,3.76]})[id]||[0,-.104,0,11.67/min(1.67,max(1,aspect))]
    return {center:[x,y,z],span:d,yaw:id?.155:-.23,pitch:id==='sonar'?.084:id?.326:.324}
  }
  update()
  return {root,targets,update,view}
}
