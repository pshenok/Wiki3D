import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,steel,dark,charcoal,brass,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),walnut=paint(0x733621,.102),oak=paint(0xb76831,.128),sheet=paint(0xffe8b4,.078,.683)
  const screw=group(root,[.247,.938,0]),platen=group(root,[.333,0,1.077]),type=group(root,[.136,-.907,.278])
  for(const s of [-1,1]){
    const x=2.109*s
    box(root,walnut,.487,5.229,.662,x,-.079,0)
    box(root,oak,.571,.392,3.621,x,-2.546,0)
    for(const q of [-1,1])bar(root,oak,.132,[x,-2.454,q*1.391],[x,-1.522,q*.196])
    for(const y of [1.546,2.293,-1.261]){
      box(root,dark,.513,.194,.718,x,y,0)
      cyl(root,brass,.081,.062,x,y,.387,8)
    }
    box(root,oak,.271,.273,3.992,s*1.34,-1.423,.703)
    box(root,dark,.193,.074,3.954,s*1.34,-1.256,.719)
  }
  box(root,oak,3.742,.808,.648,0,1.908,0)
  box(root,walnut,3.84,.389,.591,0,-1.462,0)
  box(root,walnut,3.624,.218,2.442,0,-1.108,0)
  box(type,dark,3.228,.051,2.153,0,-.975,0)
  for(let j=0;j<6;j++)for(let i=0;i<14;i++){
    const x=(i-6.5)*.211,z=(j-2.5)*.32
    box(type,steel,.202,.072,.301,x,-.914,z)
    if((j*21+i*47)%13<11){
      box(type,charcoal,.051,.038,.196,x-.044,-.859,z)
      box(type,charcoal,.135,.038,.054,x,-.859,z+(i%2?.071:-.071))
      if((j+i)%3)box(type,charcoal,.121,.038,.047,x,-.859,z)
    }
  }
  const paper=box(type,sheet,3.119,.027,2.104,0,-.825,0)
  for(const y of [1.467,2.338])cyl(root,brass,.419,.157,0,y,0,28,'y')
  cyl(screw,walnut,.223,2.214,0,1.896,0,28,'y')
  const lift=.411,travel=2.456
  for(let i=0;i<4;i++){
    const line=[]
    for(let j=0;j<=88;j++){
      const y=1.993*j/88,a=i*tau/4-y*travel/lift
      line.push(new T.Vector3(.256*Math.cos(a),.975+y,.256*Math.sin(a)))
    }
    mesh(screw,oak,new T.TubeGeometry(new T.CatmullRomCurve3(line),96,.049,8))
  }
  cyl(screw,brass,.261,.134,0,3.026,0,28,'y')
  cyl(screw,walnut,.371,.644,0,.643,0,12,'y')
  for(const y of [.389,.908])cyl(screw,brass,.385,.061,0,y,0,24,'y')
  cyl(screw,dark,.084,2.094,0,.618,.594,20)
  cyl(screw,oak,.141,.612,0,.618,1.338,16)
  bead(screw,brass,.172,0,.618,1.662)
  cyl(platen,steel,.163,.869,0,.241,0,28,'y')
  cyl(platen,brass,.386,.174,0,-.108,0,28,'y')
  box(platen,oak,3.368,.249,2.169,0,-.278,0)
  box(platen,dark,3.387,.092,2.176,0,-.356,0)
  for(const s of [-1,1])bar(platen,walnut,.093,[0,.103,0],[s*1.127,-.164,0])
  function update(t=0,focus=''){
    const turn=(1-Math.cos(t*1.66))/2
    screw.rotation.y=travel*(.5-turn)
    screw.position.y=platen.position.y=-turn*lift
    paper.visible=platen.visible=screw.visible=focus!=='type'
    type.userData.anchor=[.136,focus==='type'?-.857:-.811,.278]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,.113,.212,8.162,.496,.267,1.02],
      screw:[0,1.122,0,4.732,.682,.246],
      platen:[0,-.493,.166,5.283,.313,.116,1.275],
      type:[0,-.873,0,4.764,.262,1.098,1.114]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{screw,platen,type},update,view}
}
