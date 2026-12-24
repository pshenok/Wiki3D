import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos,PI,min,max}=Math
const cart=0x6cdbcd,ivory=0xffffdf,blue=0x3e96e4,red=0xe74e43,gold=0xffb62c,pink=0xf28f84,wine=0x942f47
export function create(){
  const {root,targets,part,oval,tube,sheet,batch}=scene()
  const lining=part('lining',[-1.199,0.34,0.641])
  const network=part('network',[0.722,0.36,0.514])
  const lacteal=part('lacteal',[0,-0.431,0.354])
  oval(lining,[0,-2.832,-.38],[2.317,.622,1.411],wine,24)
  const p=(u,v)=>{
    const a=1.004+(TAU-2.008)*u,b=PI*.499*max(0,(v-.75)*4),r=(1.491-.289*v)*cos(b)
    return [r*sin(a),-2.622+min(v,.75)*6.241+1.317*sin(b),r*cos(a)]
  }
  sheet(lining,30,30,p,pink)
  for(let j=0;j<19;j++){
    const n=j<15?17:1+(19-j)*3
    for(let i=0;i<=n;i++){
      const v=j/19
      const P=p(i/n,v)
      oval(lining,P,[.24,.281,.233],(i+j)%5?0xfab089:gold,10)
      if(i===0||i===n)oval(lining,[P[0],P[1],P[2]+.194],.102,wine,8)
    }
  }
  for(const s of [-1,1]){
    const x=u=>s*(.724+.077*sin(u*12))
    const q=u=>[x(u),-3.44+5.57*u,.39+.096*cos(u*13)]
    tube(network,points(28,q),u=>.17-.084*u,s<0?red:blue,33,12)
    for(let i=0;i<7;i++){
      const u=.171+i*.113
      tube(network,[q(u),[1.03*s,q(u)[1]+.174,.11],[.867*s,q(u)[1]+.426,-.154],[0,q(u)[1]+.387,-.682]],.05,s<0?red:blue,15)
    }
    tube(network,[q(1),[.662*s,2.524,.421],[0,2.8,.47]],.079,s<0?red:blue,19)
  }
  tube(lacteal,[[0,-3.56,.312],[0,.6,.251],[0,2.05,.31]],u=>.226+.13*sin(PI*u),cart,29,16)
  oval(lacteal,[0,2.05,.31],.229,cart)
  for(let i=0;i<11;i++)oval(lacteal,[.104*sin(i*4),i*.48-3.12,.58],.083,ivory,9)
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    lining:[0,1.46,0,4.86,5.44,-0.39,0.34],
    network:[0,0.15,0,4.13,6.08,0.09,0.11],
    lacteal:[0,-0.07,0,3.15,5.6,0.03,0.07]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0,0,5.74,8.31,0.03,0.1]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
