import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bead,trim,plate,steel,dark,charcoal,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),grips=group(root,[-2.792,-1.11,0]),joint=group(root,[0,0,.312]),jaws=group(root,[1.677,.384,0])
  const orange=paint(0xff6423,.11,.441),blue=paint(0x165da6,.145),arms=[]
  for(const s of [-1,1]){
    const grip=group(grips),jaw=group(jaws)
    arms.push({grip,jaw,s})
    const path=new T.Shape()
    path.moveTo(0,-s*.376).quadraticCurveTo(-.805,-s*.682,-1.283,-s*.721)
    path.lineTo(-3.457,-s*.38).lineTo(-3.476,-s*.126).lineTo(-1.319,-s*.257)
    path.lineTo(-.138,s*.173).closePath()
    plate(grip,steel,path,.349,0,0,0,.054)
    const bow=new T.CatmullRomCurve3([[-1.384,.499],[-2.202,.403],[-3.389,.361],[-3.928,.521]].map(([x,y])=>new T.Vector3(x,-y*s,0)))
    mesh(grip,blue,new T.TubeGeometry(bow,29,.303,16))
    mesh(grip,orange,new T.TubeGeometry(bow,29,.265,16),0,-s*.133,0)
    for(const [x,r] of [[-1.387,.348],[-3.941,.297]])bead(grip,orange,r,x,-.512*s,0)
    for(let j=0;j<6;j++)cyl(grip,dark,.069,.566,-1.922-.187*j,-.408*s,0,12)
    const sh=new T.Shape()
    sh.moveTo(.014,.083*s).lineTo(.462,.04*s).lineTo(.767,.04*s)
    sh.quadraticCurveTo(1.145,.641*s,1.485,.04*s).lineTo(2.322,.04*s).lineTo(2.322,.373*s)
    sh.lineTo(1.286,.632*s).lineTo(.429,.59*s).lineTo(.051,.439*s).closePath()
    plate(jaw,steel,sh,.579,0,0,0,.023)
    for(let i=0;i<9;i++)box(jaw,dark,.034,.056,.568,1.546+.091*i,.024*s,0)
  }
  cyl(joint,dark,.612,.62)
  cyl(joint,steel,.571,.676)
  cyl(joint,charcoal,.331,.72)
  cyl(joint,brass,.249,.749)
  trim(joint,steel,.174,.026,0,0,.38)
  function update(t=0){
    const a=.189+.183*Math.sin(1.339*t)
    for(const {s,grip,jaw} of arms)grip.rotation.z=jaw.rotation.z=a*s
    grips.userData.anchor=[-2.793,-.438-2.793*Math.sin(a),.27]
    jaws.userData.anchor=[1.772,.234+1.772*Math.sin(a),.243]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.836,0,0,8.048,-.312,.343,1.535],
      grips:[-2.343,0,0,5.572,-.391,.341],
      joint:[0,0,0,2.666,-.411,.426],
      jaws:[1.342,0,0,3.516,.311,.233]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{grips,joint,jaws},update,view}
}
