import {T,model,group,mesh,box,bar,surface,ink,metal,tau} from '../lib/forms.js'
import {cyl} from '../gears/parts.js'
const {sin,cos,PI,max,pow}=Math

export function create(){
  const {root,part,targets}=model(),craft=group(root)
  const skin=part('envelope',[.943,1.2,1.318],craft)
  const basket=part('basket',[0,-2.523,.425],craft),burner=part('burner',[0,-1.675,.152],craft)
  const count=20,materials=[0xf33f48,0xf88721,0xffc039,0xf6f3cb,0x23adbd,0x2955ae].map(metal)
  for(let i=0;i<count;i++){
    const palette=[i%2?4:5,[0,1,2,3,4,5,4,3,2,1][i%10],i%2?3:2]
    const bands=[.057,.219,.824,1]
    for(let j=0;j<3;j++){
      const m=materials[palette[j]]
      m.side=T.DoubleSide
      surface(skin,m,(u,v)=>{
        const a=(u+i)*tau/count,f=bands[j]+v*(bands[j+1]-bands[j])
        const r=1.74*pow(sin(f*PI),.64)*(.692+.591*f)*(1+.026*sin(PI*u))
        return [r*cos(a),-1.535+4.526*f,r*sin(a)]
      },5,j===1?24:11)
    }
  }
  const wicker=metal(0xbe7536),rim=metal(0x663822),wire=metal(0xb3c9c2)
  box(basket,wicker,1.07,.665,.832,0,-2.561,0)
  for(let i=0;i<9;i++)box(basket,i%3?wicker:rim,1.12,.039,.882,0,-2.846+i*.072,0)
  for(const s of [-1,1]){
    for(let i=-4;i<=4;i++)bar(basket,wicker,.018,[i*.116,-2.89,s*.448],[i*.116,-2.246,s*.448],6)
    for(const z of [-1,1])bar(basket,rim,.043,[s*.539,-2.883,z*.43],[s*.539,-2.202,z*.43])
    bar(basket,rim,.069,[-.54,-2.2,s*.437],[.54,-2.2,s*.437])
    bar(basket,rim,.069,[s*.54,-2.2,-.44],[s*.54,-2.2,.44])
    for(const z of [-1,1])bar(basket,wire,.018,[s*.51,-2.17,z*.413],[s*.276,-1.266,z*.183])
  }
  cyl(burner,wire,.166,.181,0,-1.761,0,19,'y')
  bar(burner,rim,.034,[-.395,-1.75,0],[.395,-1.75,0])
  for(const x of [-.395,.395])bar(burner,rim,.032,[x,-1.75,0],[x,-2.28,0])
  const flame=mesh(burner,ink(0xffba3f),new T.ConeGeometry(.128,.44,14),0,-1.449,0)
  function update(t=0){
    craft.position.y=.098*sin(.785*t)
    craft.rotation.z=.039*cos(.891*t)
    craft.rotation.y=.226*sin(.426*t)
    flame.scale.y=.167+.87*max(0,cos(2.9*t))
    flame.position.y=-1.673+.22*flame.scale.y
  }
  function view(id){
    const low=id==='basket'||id==='burner'
    return {center:[0,low?-2.063:id?1:0,0],span:low?2.678:id?5.11:7.053,pitch:low?.147:.058,yaw:-.313}
  }
  update()
  return {root,targets,update,view}
}
