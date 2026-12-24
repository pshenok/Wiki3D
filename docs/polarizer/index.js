import {T,model,group,mesh,bar,bead,ink,metal,tau} from '../lib/forms.js'
const {cos,sin,PI,min,max}=Math
export function create(){
  const {root,targets,part}=model()
  const wave=part('wave',[-3.12,.64,0]),first=part('polarizer',[-1.86,1.083,0])
  const analyzer=part('analyzer',[1.26,1.28,0]),out=part('intensity',[3.76,.314,0])
  const axis=group(analyzer),along=group(out)
  function filter(g,x,tint){
    mesh(g,metal(0x465371),new T.TorusGeometry(1.17,.096,9,60),x,0,0).rotation.y=PI/2
    mesh(g,ink(tint,.16),new T.CircleGeometry(1.179,50),x,0,0).rotation.y=PI/2
    for(let i=-5;i<=5;i++){
      const z=.192*i,h=Math.sqrt(1.29-z*z)
      bar(g,ink(tint,i?.557:1),i?.015:.036,[x,-h,z],[x,h,z],8)
    }
    for(const sign of [-1,1])bead(g,ink(tint),.093,x,1.17*sign,0,12)
    bar(root,metal(0x8ca5b4),.077,[x,-1.28,0],[x,-1.61,0])
    bar(root,metal(0x465371),.478,[x,-1.64,0],[x,-1.561,0],31)
  }
  filter(first,-1.86,0x58efff)
  filter(axis,1.26,0xffc361)
  bar(root,ink(0x83bfcd,.62),.012,[-4.48,0,0],[4.48,0,0])
  const arrows=[]
  for(const [g,start,finish,tint] of [[wave,-4.39,-1.94,0x5da9ff],[first,-1.79,1.18,0x56ffff],[along,1.33,4.39,0xffdf88]]){
    const wire=ink(tint)
    for(let i=0;i<49;i++){
      const x=start+(finish-start)*i/48
      const line=mesh(g,wire,new T.CylinderGeometry(.017,.017,1,7),x,0,0)
      const tip=bead(g,wire,.031,x,0,0,7)
      arrows.push((t,a)=>{
        const h=.89*sin(4.67*x-3.11*t)*(g===along?cos(a):1)
        line.scale.y=max(.0001,Math.abs(h))
        line.position.y=h/2
        tip.position.y=h
      })
    }
  }
  const intensity=mesh(out,ink(0xffec7a),new T.CylinderGeometry(.041,.041,1,9),3.08,-1.42,0)
  bar(out,ink(0x456685),.018,[1.784,-1.427,0],[4.374,-1.427,0])
  const head=bead(out,ink(0xfff4cb),.079,0,-1.42,0,12)
  intensity.rotation.z=PI/2
  function update(t=0){
    const a=(1-cos(.706*t))*PI/4
    axis.rotation.x=along.rotation.x=a
    const length=2.59*cos(a)**2
    intensity.scale.y=max(.0001,length)
    intensity.position.x=1.784+length/2
    head.position.x=1.784+length
    for(const f of arrows)f(t,a)
  }
  function view(id,aspect=1){
    const [x,y,span,yaw]=({wave:[-3.11,0,3.62,-.196],polarizer:[-1.86,-.174,3.95,-.96],analyzer:[1.261,-.21,4.05,-1.14],intensity:[2.88,-.2,4.81,-.287]})[id]||[0,-.16,10.24/min(1.97,max(1,aspect)),-.477]
    return {center:[x,y,0],span,yaw,pitch:.268}
  }
  update()
  return {root,targets,update,view}
}
