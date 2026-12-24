import {bird,ink,white,slate} from '../lib/avian.js'
const {sin,cos}=Math
export function create(){
  const {detail,egg,face,bill,legs,oval,tube,finish}=bird(0.264,0.114)
  const crest=detail('crest',0,1.298,1.024,1.88,.749)
  const body=detail('neck',0,.231,.904,2.778,.68)
  const train=detail('train',1.689,1.896,-.632,4.32,.23)
  const blue=0x0453b5,teal=0x039c95
  egg(body,0x018376,-.509,.262,.696,.717,.917)
  for(const d of [-1,1])egg(body,0xa66c33,-.542,.278,.221,.572,.793,.133,.53*d)
  tube(body,[[0,-.566,.825],[0,.161,1.039],[0,.983,1.027]],t=>.243+.346*(1-t)**2,blue)
  legs(body,slate,.252,-.883,.36,-1.877)
  face(crest,1.041,1.091,.343,blue,white)
  bill(crest,1.323,.451,t=>[1.04-.109*t,.121*(1-t),.152*(1-t**2)],0xb7ada4)
  for(let j=-4;j<=4;j++){
    const p=[.074*j,1.916-.012*j*j,.823]
    tube(crest,[[.026*j,1.279,1.013],p],.014,ink,5)
    oval(crest,p,[.051,.093,.047],blue)
  }
  // Three staggered arcs of elongated upper tail coverts.
  for(let row=0;row<3;row++){
    const count=28-6*row
    for(let j=0;j<=count;j++){
      const angle=2.98*(j/count-.5)
      const x=sin(angle),y=cos(angle),z=-.829+.131*row,L=4.67-.946*row
      const dot=(f,w,h,offset,c)=>{
        const p=oval(train,[x*f,-.429+y*f,z+offset],[w,h,.032],c,11)
        p.rotation.z=-angle
      }
      dot(L*.529,.273,L*.512,0,j%2?0x18743e:0x288445)
      dot(L*.524,.016,L*.501,.025,0xa3aa49)
      dot(L*.924,.207,.29,.046,0xf2a83c)
      dot(L*.921,.17,.234,.067,teal)
      dot(L*.912,.117,.172,.09,blue)
      dot(L*.899,.079,.104,.109,ink)
    }
  }
  return finish()
}
