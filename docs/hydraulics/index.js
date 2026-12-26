// Ideal quasi-static hydraulic lift. The right piston has twice the
// diameter and therefore four times the area of the left.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,plate,bar,trim,circle,steel,light,dark,brass} from '../gears/parts.js'
const lemon=paint(0xffbc25,.38,.32),ink=paint(0x132137,.44,.43)
const body=paint(0xf33b34,.39,.28),ruby=paint(0xab1b23,.41,.32)
const glass=paint(0x376686,.64,.19),blue=paint(0x087dc4,.33,.29),oil=paint(0x06b9df,.11,.21)
const rubber=paint(0x12171e,.07,.8)
const y0=.815,left=-2.49,right=1.43
const small=.554,big=small*2,stroke=2.10
function ring(g,m,x,y,r,d){
  trim(g,m,r,d,x,y,0).rotation.x=Math.PI/2
}
function disc(g,m,r,d,x,y,n=40){return cyl(g,m,r,d,x,y,0,n,'y')}

// A small example load. The body and glasshouse have separate profiles.
function car(parent){
  const g=group(parent,null,0,.145,0)
  const shape=new T.Shape()
  shape.moveTo(-1.855,.286)
  shape.lineTo(-1.755,.573)
  shape.lineTo(-1.50,.632)
  shape.lineTo(-.95,.743)
  shape.lineTo(.815,.762)
  shape.lineTo(1.566,.607)
  shape.lineTo(1.824,.451)
  shape.lineTo(1.813,.287)
  shape.closePath()
  plate(g,body,shape,1.328,0,0,0,.072,-.065)
  const windows=new T.Shape()
  windows.moveTo(-1.255,.627)
  windows.lineTo(-.71,1.12)
  windows.lineTo(-.542,1.155)
  windows.lineTo(.28,1.155)
  windows.lineTo(.422,1.108)
  windows.lineTo(1.056,.651)
  windows.closePath()
  plate(g,glass,windows,1.182,0,0,0,.073,-.069)
  box(g,body,1.04,.071,1.107,-.127,1.15,0)
  box(g,ruby,3.34,.172,1.302,-.034,.296,0)
  box(g,ink,3.72,.074,1.275,0,.246,0)
  box(g,dark,1.37,.09,1.39,-.21,.251,0)
  box(g,ink,.044,.133,.68,1.823,.371,0)
  for(const s of [-1,1]){
    const z=s*.576
    bar(g,body,.044,[-1.175,.723,z],[-.692,1.128,z],8)
    bar(g,ink,.041,[-.289,.711,z],[-.309,1.163,z],8)
    bar(g,body,.045,[.39,1.112,z],[.97,.703,z],8)
    box(g,light,.216,.073,.30,1.694,.504,.439*s)
    box(g,brass,.098,.093,.285,-1.796,.479,.444*s)
    box(g,body,.131,.118,.168,.737,.748,s*.669)
    box(g,steel,.195,.033,.021,-.039,.642,.674*s)
    for(const x of [-1.18,1.18]){
      const wheel=group(g,null,x,.337,.662*s)
      cyl(wheel,rubber,.333,.227)
      cyl(wheel,steel,.239,.238)
      cyl(wheel,dark,.185,.247)
      cyl(wheel,light,.083,.258)
      circle(5,.123,(u,v,a)=>box(wheel,steel,.152,.044,.25,u,v,0).rotation.z=a)
    }
  }
}

function chamber(parent,fluid,x,r,h,length){
  const g=group(parent,null,x),housing=group(g)
  // The rear wall remains in section so the piston and liquid are visible.
  const p=new T.Shape()
  p.absarc(0,0,r+.122,0,Math.PI,false)
  p.absarc(0,0,r,Math.PI,0,true)
  p.closePath()
  const wall=plate(housing,steel,p,h-y0,0,0,0,.013)
  wall.position.set(0,(h+y0)*.5,0)
  wall.geometry.translate(0,0,-(h-y0)*.5+.013).rotateX(-Math.PI/2)
  // Build two bright cut edges up to the collar.
  for(const s of [-1,1]){
    box(housing,light,.104,h-y0,.053,s*(r+.058),(h+y0)*.5,0)
  }
  disc(housing,ink,r+.18,.31,0,y0-.126)
  ring(housing,blue,0,y0-.079,r+.18,.044)
  disc(housing,orange,r+.17,.137,0,h-.074)
  disc(housing,ink,r+.14,.103,0,h+.029)
  ring(housing,steel,0,h+.093,.298,.049)
  circle(10,r+.019,(u,v)=>cyl(housing,light,.055,.089,u,h+.082,v,6,'y'))
  const piston=group(g)
  disc(piston,lemon,r,.254,0,.128)
  disc(piston,ink,r+.009,.063,0,.119)
  disc(piston,steel,r*.886,.096,0,.292)
  const rod=group(piston)
  disc(rod,steel,.244,length-.234,0,length*.5+.162)
  disc(rod,dark,.324,.11,0,length-.069)
  const column=disc(fluid,oil,r,1,x,y0)
  disc(fluid,blue,r-.012,.081,x,y0+.024)
  // The same spacing on both scales makes the travel ratio visible.
  const ruler=group(g),side=x===left?1:-1,zero=x===left?1.058:1.555
  const mark=side*(r+.42),count=x===left?4:1
  ruler.name='travel scale'
  box(ruler,light,.034,count*stroke/4,.04,mark,zero+.119+count*stroke/8,0)
  for(let i=0;i<=count;i++)box(ruler,light,.22,.036,.04,mark,zero+.119+i*stroke/4,0)
  const pointer=cyl(ruler,lemon,.111,.20,side*(r+.224),0,.09,16,'x',0)
  pointer.rotation.z=-side*Math.PI/2
  pointer.name='pointer'
  // In the fluid view, color only the swept volume above each minimum.
  // The color compares volumes rather than tracking specific particles.
  const reserve=disc(fluid,blue,r,zero-y0,x,(zero+y0)/2)
  reserve.name='reserve'
  column.name='liquid'
  return (y,id)=>{
    pointer.position.y=y+.119
    housing.visible=id!=='fluid'
    ruler.visible=id==='input'||id==='output'
    rod.visible=id!=='fluid'&&id!=='output'

    reserve.visible=id==='fluid'
    const bottom=reserve.visible?zero:y0
    column.scale.y=Math.max(0,y-bottom)
    column.visible=column.scale.y>1e-6
    column.position.y=(bottom+y)*.5
    piston.position.y=y
  }
}
const orange=paint(0xf58221,.42,.33)

export function create(){
  const root=new T.Group()
  const input=group(root),output=group(root),fluid=group(root,[-.9,.463,.171])
  const load=group(root,[.60,.816,.648],right)
  const pipe=group(fluid),inlet=group(fluid),outlet=group(fluid)
  const base=group(root)
  box(base,ink,7.86,.206,2.98,-.006,.018,0)
  box(base,dark,7.71,.078,2.88,-.006,.15,0)
  for(const s of [-1,1])for(const z of [-1.23,1.23])cyl(base,steel,.081,.092,s*3.607,.196,z,6,'y')
  for(const x of [left,right]){
    const r=x===left?small:big
    for(const z of [-1,1])for(const s of [-1,1]){
      box(base,steel,.201,.48,.206,x+s*r*.706,.38,z*r*.706)
    }
    cyl(pipe,blue,.171,.459,x,.615,0,20,'y')
    mesh(pipe,blue,new T.SphereGeometry(.18,18,10),x,.461,0)
  }
  cyl(pipe,blue,.174,right-left,(right+left)*.5,.461,0,32,'x')
  for(const point of [left+.19,right-.19])cyl(pipe,lemon,.22,.188,point,.461,0,8,'x')
  const flow=[]
  const white=new T.MeshBasicMaterial({color:0xffffff})
  for(let i=0;i<4;i++){
    const arrow=group(pipe,null,0,.461,.195)
    arrow.name='flow'
    for(const sign of [-1,1])bar(arrow,white,.029,[-.094,sign*.094,0],[.055,0,0],8)
    flow.push(arrow)
  }
  const smallRod=2.907,bigRod=1.364
  const slideIn=chamber(input,inlet,left,small,3.684,smallRod)
  const slideOut=chamber(output,outlet,right,big,2.578,bigRod)
  const pad=group(input,null,left)
  disc(pad,ruby,.728,.167,0,0)
  disc(pad,body,.693,.108,0,.118)
  ring(pad,lemon,0,.16,.43,.022)
  disc(pad,ruby,.283,.034,0,.164)
  box(load,ink,4.24,.221,1.887,0,0,0)
  box(load,steel,4.27,.077,1.904,0,.099,0)
  for(const s of [-1,1])for(let i=-6;i<=6;i++){
    box(load,lemon,.16,.175,.029,i*.313,-.019,s*.947).rotation.z=-.44
  }
  car(load)
  const interval=.75
  function update(t=0,id=''){
    base.visible=!id
    input.visible=inlet.visible=id!=='load'
    output.visible=outlet.visible=id!=='input'
    pipe.visible=!id||id==='fluid'||id==='output'
    load.visible=!id||id==='load'
    pad.visible=!id||id==='input'
    // Four equal steps per stroke, easing into and out of each reversal.
    const phase=(t/interval)%8,press=phase<4
    const step=press?phase:8-phase
    const ease=u=>u*u*(2-u)
    const progress=(step<1?ease(step):step>3?4-ease(4-step):step)/4
    const a=1.058+stroke*(1-progress),b=1.555+stroke*progress*small**2/big**2
    slideIn(a,id)
    slideOut(b,id)
    pad.position.y=a+smallRod
    load.position.y=b+bigRod
    input.userData.anchor=[left,pad.position.y+.1,.422]
    output.userData.anchor=[right,b+.136,big]
    flow.forEach((m,i)=>{
      m.position.x=id?left+.56+i*.75+progress*.54:left+.95+i*.46+progress*.32
      m.rotation.z=press?0:Math.PI
    })
  }
  function view(id,aspect=1){
    const width=Math.max(1,aspect)
    if(id==='input')return {center:[left+.13,3.38,0],span:6.92,yaw:-.13,pitch:.09}
    if(id==='output')return {center:[-.33,2.04,0],span:Math.max(4.54,7.25/width),yaw:0,pitch:0}
    if(id==='load')return {center:[right,2.78,0],span:Math.max(5.48,5.76/width),yaw:.48,pitch:.21}
    if(id==='fluid')return {center:[-.27,1.92,0],span:Math.max(4.15,6.73/width),yaw:-.09,pitch:.12}
    return {center:[0,2.91,0],span:Math.max(7.98,9.675/Math.max(1,aspect)),yaw:.343,pitch:.237}
  }
  update()
  return {root,targets:{input,output,load,fluid},update,view,interval}
}
