import {bar,bead,path,metal,ink,gold,aqua} from '../lib/forms.js'
import {cyl} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,abs,acos}=Math
export function create(){
  const w=exhibit([0,0,0,8.91,5.79,0,.03])
  const disk=w.detail('star',[.99,1.3,0],[0,.8,0,4.36,4.28,.35,.19])
  const planet=w.detail('crossing',[-1,.85,1.97],[0,.8,1.15,8.94,4.62,0,.01])
  const plot=w.detail('curve',[.39,-2.35,0],[0,-1.91,0,8.6,2.81,0,0])
  const R=1.65,r=.38
  bead(disk,ink(0xffb84b),R,0,.78,0,56)
  for(let i=1;i<5;i++)bead(disk,ink(0xff8030,.085),R+.042*i,0,.78,0,38)
  const ball=bead(planet,metal(0x132947),r,0,0,0,38)
  const m=ink(0x587899)
  for(let i=0;i<=8;i++)bar(plot,m,.009,[i-4,-1.29,0],[i-4,-2.7,0])
  for(let i=0;i<4;i++)bar(plot,m,.009,[-4,-1.34-i*.432,0],[4,-1.34-i*.432,0])
  // Circle overlap for a central transit in front of a uniform stellar disk.
  function loss(x){
    const d=abs(x)
    if(d>=R+r)return 0
    if(d<=R-r)return 1
    const a=acos((d*d+r*r-R*R)/(2*d*r)),b=acos((d*d+R*R-r*r)/(2*d*R))
    return (r*r*(a-sin(a)*cos(a))+R*R*(b-sin(b)*cos(b)))/(PI*r*r)
  }
  const y=x=>-1.44-1.03*loss(x)
  path(plot,ink(aqua),u=>[8*u-4,y(8*u-4),.055],.033,160)
  const marker=bead(plot,ink(gold),.104,0,0,0,16)
  const ray=cyl(planet,ink(0xffdf8e,.5),.013,1,0,0,0,7,'y')
  w.motion.push(t=>{
    const x=t%8-4
    ball.position.set(x,.78,2.18)
    planet.userData.anchor=ball.position.toArray()
    marker.position.set(x,y(x),.094)
    ray.position.set(x,(y(x)+.38)/2,.121)
    ray.scale.y=.38-y(x)
  })
  return w
}
