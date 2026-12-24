import {T,model,group,box,bar,path,metal,tau} from '../lib/forms.js'
import {cyl,annulus,plate} from '../gears/parts.js'
const {sin,cos,min,max}=Math

export function create(){
  const {root,part,targets}=model(),sprung=group(root)
  const body=part('body',[.106,.137,1.009],sprung),wheels=part('wheels',[1.757,-1.011,1.297])
  const ride=part('suspension',[.031,-.646,.826]),mail=part('cargo',[-1.997,.425,.745],sprung)
  const red=metal(0xc63a33),honey=metal(0xf2a23b),oak=metal(0x944735)
  const gold=metal(0xffce65),iron=metal(0x263346),leather=metal(0x683625),glass=metal(0x193949)
  const circles=[],straps=metal(0x834839)
  function wheel(x,r,z){
    const g=group(wheels,null,x,-2.017+r,z)
    circles.push({g,r})
    annulus(g,iron,r-.055,r,.139,0,.009)
    annulus(g,honey,r-.128,r-.048,.143,0,.009)
    const count=r>1?14:12
    cyl(g,oak,.177,.317,0,0,0,20)
    cyl(g,gold,.117,.351,0,0,0,14)
    cyl(g,iron,.069,.384,0,0,0,8)
    for(let j=0;j<count;j++){
      const q=j*tau/count
      bar(g,honey,.036,[.131*cos(q),.131*sin(q),0],[(r-.094)*cos(q),(r-.094)*sin(q),0],7)
    }
  }
  for(const [x,r] of [[-1.889,.809],[1.757,1.069]]){
    bar(ride,iron,.127,[x,r-2.017,-1.309],[x,r-2.017,1.309])
    for(const s of [-1,1]){
      wheel(x,r,s*1.171)
      bar(ride,honey,.119,[x,r-2.017,s*.817],[x,-.058,s*.817])
      cyl(ride,iron,.119,.181,x,-.058,s*.817,16)
    }
  }
  for(const s of [-1,1]){
    bar(ride,honey,.107,[-1.889,-1.19,s*.583],[1.757,-.941,s*.583])
    bar(ride,iron,.067,[-1.889,-1.209,s*.436],[-3.345,-1.164,0])
    for(const y of [0,-.079])path(ride,straps,u=>{
      const x=u*3.646-1.889
      const h=1-(2*u-1)**4
      return [x,-.048+y-.613*h,s*.813]
    },.069,37)
  }
  // A softly curved carriage body rests in the two long leather slings.
  const shell=new T.Shape()
  shell.moveTo(-1.436,1.417)
  shell.lineTo(1.436,1.417)
  shell.bezierCurveTo(1.941,-.199,1.261,-.624,.682,-.624)
  shell.lineTo(-.682,-.624)
  shell.bezierCurveTo(-1.261,-.624,-1.941,-.199,-1.436,1.417)
  plate(body,red,shell,1.879,0,0,0,.068)
  box(body,iron,3.331,.149,2.019,0,1.498,0)
  box(body,honey,3.143,.098,1.989,0,1.381,0)
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++){
      const x=j*.923
      box(body,oak,.877,.839,.039,x,.804,s*.906)
      box(body,gold,.842,.806,.043,x,.804,s*.943)
      box(body,glass,.767,.741,.035,x,.804,s*.969)
      cyl(body,leather,.067,.855,x,1.158,s*1.015,11,'x')
      for(const k of [-1,1])cyl(body,gold,.079,.029,x+k*.25,1.158,s*1.015,12,'x')
    }
    for(const x of [-.476,.476])bar(body,honey,.035,[x,-.529,s*.959],[x,1.314,s*.959])
    for(const y of [.349,.269,-.461]){
      const w=y<0?.912:1.493
      bar(body,gold,.021,[-w,y,s*.94],[w,y,s*.94])
    }
    box(body,oak,.827,.477,.044,0,-.095,s*.947)
    box(body,red,.742,.384,.061,0,-.095,s*.956)
    bar(body,gold,.035,[.221,.189,s*1.012],[.367,.189,s*1.012])
    box(body,iron,.939,.086,.378,0,-.756,s*1.013)
    for(const x of [-.387,.387])bar(body,iron,.036,[x,-.756,s*1.013],[x,-.421,s*.912])
    bar(mail,iron,.032,[-1.468,1.856,s*.876],[1.468,1.856,s*.876])
    for(const x of [-1.442,-.506,.506,1.442])bar(mail,iron,.034,[x,1.522,s*.876],[x,1.856,s*.876])
    bar(mail,honey,.067,[-1.876,.449,s*.644],[-2.429,-.096,s*.642])
    bar(mail,honey,.067,[-1.517,-.078,s*.644],[-2.429,-.096,s*.642])
  }
  box(mail,leather,.879,.593,1.501,-1.986,.322,0)
  box(mail,iron,.955,.167,1.79,-2.069,.659,0)
  box(mail,oak,.136,.679,1.767,-1.641,1.005,0).rotation.z=-.136
  for(const s of [-1,1]){
    box(mail,s===1?oak:leather,1.09,.513,1.305,s*.653,1.839,0)
    for(const d of [-1,1])box(mail,honey,.077,.536,1.328,s*.653+d*.327,1.839,0)
    box(mail,gold,.128,.132,.027,-1.997,.34,s*.76)
  }
  function update(t=0,id=''){
    sprung.visible=id!=='suspension'
    straps.color.setHex(id==='suspension'?0xf46f39:0x834839)
    for(const {g} of circles)g.visible=id!=='suspension'||g.position.z<0
    circles.forEach(({g,r})=>g.rotation.z=t*1.811/r)
    sprung.position.y=.048*sin(t*3.377)
    sprung.rotation.z=.018*cos(t*2.673)
  }
  function view(id,aspect=1){
    if(id==='suspension')return {center:[-.033,-.851,.045],span:6.879,yaw:-.386,pitch:.418}
    if(id==='cargo')return {center:[-.76,.974,0],span:5.731,yaw:-.597,pitch:.441}
    return {center:[-.191,.058,0],span:7.826/min(1.337,max(1,aspect)),yaw:id==='wheels'?.128:-.496,pitch:id==='wheels'?.014:.213}
  }
  update()
  return {root,targets,update,view}
}
