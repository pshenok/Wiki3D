import {T,model,mesh,box,bead,path,paint,ink,surface,tau,bar} from '../lib/forms.js'
const {sin,cos,min,max,PI,abs}=Math
const course=x=>1.33*sin(1.14*x)
const width=x=>.345+.198*cos(x*1.14)**2
const fill=color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.82})
export function create(){
  const {root,targets,part}=model()
  const river=part('channel',[0,.17,0]),bank=part('bank',[1.37,.245,1.76])
  const point=part('bar',[1.37,.185,.83]),lake=part('lake',[-1.43,.21,1.76])
  box(root,paint(0x784f3e),8.24,.44,5.239,0,-.56,0)
  box(root,paint(0xbc8553),8.24,.33,5.239,0,-.175,0)
  const water=fill(0x0c9fcd),grass=fill(0x6fb256),soil=fill(0xac723b),sand=fill(0xffd989)
  const xAt=u=>8.24*(u-.5)
  const channel=(x,v)=>course(x)+width(x)*(2*v-1)
  surface(river,water,(u,v)=>[xAt(u),.096,channel(xAt(u),v)],145,4)
  for(const side of [-1,1]){
    const edge=x=>course(x)+side*width(x)
    surface(root,grass,(u,v)=>[xAt(u),.25,edge(xAt(u))*(1-v)+side*2.62*v],145,7)
    surface(bank,soil,(u,v)=>[xAt(u),.25*v,edge(xAt(u))],145,2)
    for(let j=0;j<2;j++){
      const x=(j-.5)*8.24
      box(root,soil,.009,.26,2.62-side*edge(x),x,.12,(side*2.62+edge(x))*.5)
    }
    box(root,grass,8.24,.26,.012,0,.12,2.617*side)
    const bend=side*PI/(2*1.14)
    surface(point,sand,(u,v)=>{
      const x=bend+1.58*(u-.5),w=sin(PI*u)
      return [x,.105+.19*v,course(x)-side*(width(x)+w*(.045*v-.258*(1-v)))]
    },56,4)
    path(bank,fill(0xcf8437),u=>{
      const x=bend+1.78*(u-.5)
      return [x,.257,edge(x)]
    },.038,44)
  }
  const ox=q=>[-1.48+.94*cos(q),.255,1.11+.799*sin(q)]
  for(let j=0;j<2;j++){
    const width=j?.178:.219
    surface(lake,j?water:sand,(u,v)=>{
      const q=3.94*u-.43
      const [x,y,z]=ox(q)
      const d=width*(2*v-1)*min(1,11*u,11*(1-u))**.48
      return [x+d*cos(q),y+.009*j,z+d*sin(q)]
    },73,6)
  }
  const leaves=[0x247957,0x417e50,0x227552,0x14634d].map(c=>fill(c))
  const wood=paint(0x6f4329)
  for(let i=0;i<140;i++){
    const x=3.87*sin(2.24*i),z=2.37*cos(i*47.76),r=.13+.083*cos(i)
    if(abs(z-course(x))<width(x)+.43||(z>.18&&x> -2.85&&x< -.21))continue
    bar(root,wood,.026,[x,.245,z],[x,.5,z],6)
    const leaf=mesh(root,leaves[i%4],new T.IcosahedronGeometry(r,0),x,.457+r*.44,z)
    leaf.scale.y=1.42
  }
  const dots=[]
  for(let j=0;j<42;j++){
    const dot=bead(river,ink(0xc1f7ff),.049,0,0,0,8)
    dot.scale.set(1.31,.56,.49)
    dots.push(dot)
  }
  function update(t=0){
    dots.forEach((dot,i)=>{
      const x=xAt((t*.13+i/42)%1)
      dot.position.set(x,.133,channel(x,.5+.104*sin(i*7.1)))
      dot.rotation.y=-Math.atan(1.516*cos(x*1.14))
    })
  }
  function view(id,aspect=1){
    const [x,z,w]=({bank:[1.37,1.27,2.98],bar:[1.37,.76,3.16],lake:[-1.46,1.09,3.42]})[id]||[0,0,10.61/min(1.55,max(1,aspect))]
    return {center:[x,id?.18:.06,z],span:w,yaw:id==='bank'?2.93:id?-.14:.226,pitch:id==='bank'?.485:id?1.28:.91}
  }
  update()
  return {root,targets,update,view}
}
