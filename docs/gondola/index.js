import {T,model,group,box,bar,bead,path,ink,metal,tau} from '../lib/forms.js'
import {cyl,plate} from '../gears/parts.js'
const {sin,cos,PI,min,max,abs}=Math

export function create(){
  const {root,part,targets}=model()
  // The cabin hangs vertically below a sloping trolley. The two track ropes
  // remain stationary while the central haul rope moves with the carriage.
  const slope=.214,span=group(root)
  span.rotation.z=slope
  span.position.y=1.823
  const carriage=group(span),swing=group(carriage,null,0,-.252,0)
  const track=part('tracks',[2.741,0,.565],span),haul=part('haul',[1.812,-.041,0],span)
  const trolley=part('carriage',[-.472,.235,.671],carriage),cab=part('cabin',[.127,-2.32,.929],swing)
  const gold=metal(0xffae24),white=metal(0xe8eff9),frame=metal(0x243f5a),silver=metal(0x90b0be)
  const pane=metal(0x22638c),accent=metal(0xeb4d2c)
  const wheels=[],marks=[]
  for(const z of [-.565,.565]){
    bar(track,silver,.041,[-3.729,0,z],[3.729,0,z])
    // The dark stripe crosses each steel rope every half-turn.
    path(track,frame,u=>[7.458*u-3.729,.042*sin(tau*36*u),z+.042*cos(tau*36*u)],.008,217)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.44
      const wheel=group(trolley,null,x,.198,z)
      wheels.push(wheel)
      cyl(wheel,frame,.158,.121,0,0,0,22)
      for(const s of [-1,1]){
        cyl(wheel,silver,.177,.035,0,0,s*.072,22)
        cyl(wheel,frame,.118,.049,0,0,s*.091)
      }
      const sign=Math.sign(z)
      for(let i=0;i<4;i++){
        const a=i*PI/2
        bead(wheel,gold,.022,.086*cos(a),.086*sin(a),.117*sign,7)
      }
      cyl(trolley,silver,.045,1.087,x,.198,0)
    }
    box(trolley,white,1.745,.093,.083,0,.318,z*.707)
    for(const side of [-1,1]){
      bar(trolley,white,.063,[side*.729,.32,z*.707],[side*.158,-.252,z*.707])
      bar(cab,frame,.065,[0,0,z*.707],[side*.721,-.966,z*.86])
      bead(cab,gold,.095,side*.721,-.966,z*.86,10)
    }
  }
  bar(haul,gold,.046,[-3.729,-.041,0],[3.729,-.041,0])
  for(let j=-4;j<=4;j++)marks.push(cyl(haul,accent,.047,.157,j*.674,-.041,0,11,'x'))
  box(trolley,accent,.509,.127,.24,0,-.041,0)
  box(trolley,silver,.305,.328,.219,0,-.064,0)
  cyl(trolley,frame,.125,.952,0,-.252,0)
  cyl(trolley,gold,.093,.966,0,-.252,0)
  function slab(w,d,h,y,m){
    const b=.176
    const shape=new T.Shape([[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b],[w-b,d],[-w+b,d],[-w,d-b],[-w,-d+b]].map(([x,z])=>new T.Vector2(x,z)))
    plate(cab,m,shape,h,0,y+h/2-.026,h/2-.026,.026).rotation.x=PI/2
  }
  slab(1.354,.924,.244,-1.095,frame)
  slab(1.392,.969,.131,-1.229,gold)
  slab(1.346,.928,1.035,-1.795,pane)
  slab(1.36,.939,.475,-2.54,gold)
  slab(1.326,.92,.107,-2.825,accent)
  slab(1.216,.864,.143,-2.937,frame)
  for(const s of [-1,1]){
    for(const x of [-1.145,-.489,0,.489,1.145]){
      const door=abs(x)<.618
      box(cab,frame,.05,door?1.548:1.043,.051,x,door?-2.037:-1.796,.951*s)
    }
    for(const x of [-.074,.074])bar(cab,silver,.019,[x,-2.222,s*.994],[x,-2.416,s*.994])
    bar(cab,frame,.043,[-1.16,-2.295,s*.963],[1.16,-2.295,s*.963])
    for(const z of [-.707,0,.707])bar(cab,frame,.035,[s*1.364,-1.22,z],[s*1.364,-2.369,z])
    box(cab,ink(0xfef4c1),.069,.103,1.026,s*1.357,-2.479,0)
    for(let k=-1;k<=1;k++)box(cab,frame,.037,.037,.666,s*1.369,-2.619+.056*k,0)
  }
  function update(t=0){
    const x=1.244*sin(.673*t)
    carriage.position.x=x
    swing.rotation.z=-slope+.046*sin(.673*t)
    wheels.forEach(w=>w.rotation.z=-x/.158)
    marks.forEach((m,j)=>{m.position.x=(j-4)*.674+x;m.visible=abs(m.position.x)<3.641})
  }
  function view(id,aspect=1){
    const close=id==='carriage'||id==='haul'
    return {center:[0,close?1.827:id==='cabin'?-.445:.307,0],span:(close?5.59:id==='cabin'?6.491:8.872)/min(close?1.11:1.57,max(1,aspect)),pitch:close?.612:id==='tracks'?.755:.217,yaw:id==='haul'?-.392:.405}
  }
  update()
  return {root,targets,update,view}
}
