import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,annulus,plate,circle,steel,dark,charcoal,brass,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),X=-1.924,R=1.234,y=-1.07
  const blade=group(root,[.643,y,0]),hook=group(root,[.022,-.219,.046]),reel=group(root,[X,.461,.419])
  const yellow=paint(0xffca18,.212),red=paint(0xfe5421,.223),blue=paint(0x1d7dac,.414)
  const profile=new T.Shape()
  profile.moveTo(-1.637,-1.538).lineTo(-1.637,.292).quadraticCurveTo(-1.568,1.771,-.125,1.771)
  profile.quadraticCurveTo(1.629,1.771,1.628,.16).lineTo(1.836,-1.523).closePath()
  plate(root,red,profile,.201,X,.12,-.692,.065)
  box(root,dark,3.627,.284,1.604,X+.114,-1.274,0)
  const shell=group(root,null,X,y+R,0)
  annulus(shell,red,1.37,1.638,.348,.537)
  annulus(shell,charcoal,1.386,1.551,.072,.722)
  circle(6,1.475,(x,y)=>cyl(shell,steel,.072,.079,x,y,.778,8))
  const rotor=group(reel,null,X,y+R,0)
  cyl(rotor,yellow,R,.921,0,0,0,64)
  cyl(rotor,charcoal,1.073,.992)
  circle(5,.548,(x,y,a)=>{
    box(rotor,blue,.981,.159,.147,x,y,.498).rotation.z=a
  })
  cyl(rotor,brass,.207,1.396)
  cyl(rotor,steel,.137,1.473,0,0,0,8)
  const line=[]
  for(let i=0;i<185;i++){
    const a=i*tau/44,r=.169+.00462*i
    line.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),.622))
  }
  mesh(reel,steel,new T.TubeGeometry(new T.CatmullRomCurve3(line),185,.027,7),X,y+R,0)
  const strip=box(blade,yellow,1,.064,.921,0,y,0)
  const marks=[]
  for(let i=1;i<=52;i++){
    for(const s of [-1,1]){
      const mark=box(blade,i%10===0?red:charcoal,.027,.016,i%5===0?.317:.171,0,y+.034,.313*s)
      marks.push({mark,i})
    }
  }
  box(hook,steel,.094,.548,1.027,0,-.197,0)
  box(hook,steel,.525,.073,.709,-.226,.061,0)
  for(const z of [-.193,.193])cyl(hook,dark,.066,.077,-.246,.088,z,16,'y')
  function update(t=0){
    const L=4.377+1.534*Math.cos(1.181*t)
    strip.position.x=X+L/2
    strip.scale.x=L
    rotor.rotation.z=L/R
    hook.position.set(X+L,y,0)
    for(const {mark,i} of marks){
      mark.position.x=X+L-.111*i
      mark.visible=mark.position.x>X
    }
    blade.userData.anchor=[X+L*.805,y,.339]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[.102,.127,0,9.171,.411,.468,1.624],
      blade:[hook.position.x-1.143,-1.07,0,4.047,.368,.716,1.53],
      hook:[hook.position.x-.137,-1.156,0,2.271,.717,.612],
      reel:[X,.164,0,4.161,-.373,.248]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{blade,hook,reel},update,view}
}
