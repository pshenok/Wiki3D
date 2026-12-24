import {T,model,group,mesh,box,bar,bead,path,metal,tau} from '../lib/forms.js'
import {cyl} from '../gears/parts.js'
const {sin,cos,min,max}=Math

export function create(){
  const {root,part,targets}=model()
  const big=part('front',[0,1.622,0]),small=part('rear',[.373,.158,.041])
  const drive=part('cranks',[0,.268,.316]),frame=part('frame',[-.137,2.082,0])
  const rubber=metal(0x273643),steel=metal(0xaed3de),brass=metal(0xe39845)
  const leather=metal(0x8e452f),lacquer=metal(0x147e90)
  const large=1.793,little=.581,lead=-.991,tail=2.137,low=little-large
  big.position.x=lead
  drive.position.x=lead
  small.position.set(tail,low,0)
  function spoked(g,r,n,w){
    mesh(g,rubber,new T.TorusGeometry(r-w,w,8,n*2))
    mesh(g,brass,new T.TorusGeometry(r-2*w,.024,8,n*2))
    cyl(g,steel,.082,.379,0,0,0,18)
    for(let j=0;j<n;j++){
      const a=j*tau/n,s=j%2?1:-1
      bar(g,steel,.009,[.08*cos(a+.597*s),.08*sin(a+.597*s),s*.143],
        [(r-2*w)*cos(a),(r-2*w)*sin(a),0],6)
    }
    for(const s of [-1,1])cyl(g,brass,.112,.046,0,0,.148*s,18)
  }
  spoked(big,large,54,.067)
  spoked(small,little,24,.053)
  // A single curved backbone follows the outside of the large wheel.
  path(frame,lacquer,u=>{
    const a=1.437-1.83*u
    return [lead+(1.913+.639*u**3)*cos(a),(1.913+.639*u**3)*sin(a),0]
  },.091,64)
  const stemX=lead+2.552*cos(-.393),stemY=2.552*sin(-.393)
  const pedals=[]
  for(const s of [-1,1]){
    bar(frame,lacquer,.047,[stemX,stemY,0],[tail,low,s*.2])
    bar(frame,lacquer,.066,[lead,0,s*.202],[lead+.221,1.893,s*.105])
    bar(frame,steel,.045,[lead+.221,1.891,s*.105],[lead+.245,2.25,0])
    cyl(frame,brass,.102,.144,lead,0,s*.246,20)
    bar(drive,brass,.053,[0,0,s*.297],[0,.397*s,s*.298])
    bar(drive,steel,.036,[0,.397*s,s*.298],[0,.397*s,s*.665])
    const pedal=group(drive,null,0,.397*s,s*.507)
    pedals.push(pedal)
    box(pedal,steel,.207,.047,.293,0,0,0)
    for(const sign of [-1,1])box(pedal,rubber,.048,.075,.283,sign*.079,0,0)
    bar(frame,brass,.043,[lead+.244,2.249,0],[lead+.165,2.248,.692*s])
    bar(frame,leather,.073,[lead+.154,2.248,.673*s],[lead+.166,2.248,.95*s])
    cyl(frame,brass,.076,.037,lead+.166,2.248,.958*s)
    bar(frame,brass,.035,[-.336,1.806,0],[.023,2.039,s*.183])
    bar(frame,brass,.035,[-.471,2.032,0],[.023,2.039,s*.183])
  }
  bead(frame,leather,1,-.146,2.069,0,18).scale.set(.455,.112,.266)
  bead(frame,brass,.112,lead+.229,1.945,0,16)
  bar(frame,brass,.034,[1.358,-.709,0],[1.358,-.709,.399])
  function update(t=0){
    const q=1.427*t+.739
    big.rotation.z=drive.rotation.z=q
    small.rotation.z=q*large/little
    pedals.forEach(p=>p.rotation.z=-q)
  }
  function view(id,aspect=1){
    if(id==='cranks')return {center:[lead,0,0],span:2.611,yaw:-.617,pitch:.289}
    if(id==='rear')return {center:[tail-.108,low,0],span:2.088,yaw:.305,pitch:.171}
    return {center:[id==='front'?lead:0,.252,0],span:(id==='front'?5.137:6.693)/min(1.201,max(1,aspect)),yaw:id==='frame'?-.573:-.288,pitch:.14}
  }
  update()
  return {root,targets,update,view}
}
