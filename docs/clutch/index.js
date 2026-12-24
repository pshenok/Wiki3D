import {group,box,cyl,trim,annulus,plate,brass,copper,teal,steel,light,dark,charcoal,tau} from '../gears/parts.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos,PI,max,min}=Math
export function create(){
  const w=exhibit([.4,0,0,8.37,5.78,1.078,.322])
  const wheel=w.detail('flywheel',[0,1.44,-.28],[0,0,-.32,5.2,5.17,-.55,.22])
  const disc=w.detail('friction',[0,-1.48,.164],[0,0,1.04,5.21,5.31,1.116,.35])
  const plate=w.detail('pressure',[0,1.82,.22],[0,0,1.8,5.32,5.04,.45,.31])
  const shaft=w.detail('shaft',[0,0,4],[0,0,3.36,4.81,3.61,1.116,.29])
  const fly=group(wheel),cover=group(plate),lining=group(disc)
  cyl(fly,steel,2.194,.48,0,0,-.24,72)
  cyl(fly,dark,1.84,.212,0,0,-.571,48)
  cyl(fly,steel,.608,1.073,0,0,-1.185,44)
  for(let i=0;i<52;i++){
    const a=i*tau/52
    box(fly,copper,.166,.137,.342,2.23*cos(a),2.23*sin(a),-.25).rotation.z=a
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6
    cyl(fly,i?dark:brass,.137,.1,.857*cos(a),.857*sin(a),.05,6)
  }
  annulus(lining,copper,.35,1.863,.111)
  for(const z of [-.096,.096])annulus(lining,charcoal,1.23,1.997,.098,z)
  for(let i=0;i<18;i++){
    const a=i*tau/18
    cyl(lining,brass,.07,.3,1.663*cos(a),1.663*sin(a),0,12)
    box(lining,steel,.652,.025,.296,1.636*cos(a+.14),1.636*sin(a+.14),0).rotation.z=a+.14
  }
  annulus(lining,steel,.332,.638,.409)
  annulus(cover,teal,1.078,2.031,.336,.17)
  annulus(cover,brass,1.67,1.837,.082,.369)
  for(let i=0;i<16;i++){
    const a=i*tau/16
    box(cover,steel,1.109,.116,.059,1.058*cos(a),1.058*sin(a),.413).rotation.z=a
    cyl(cover,dark,.076,.071,1.929*cos(a),1.929*sin(a),.354,6)
  }
  trim(cover,light,.513,.036,0,0,.417)
  cyl(shaft,steel,.29,4.46,0,0,2.26)
  for(let i=0;i<10;i++){
    const a=i*tau/10
    box(shaft,i?dark:brass,.061,.09,4.21,.293*cos(a),.293*sin(a),2.247).rotation.z=a
  }
  // A repeating exploded view. The shaft speeds and slip are illustrative.
  w.motion.push(t=>{
    const a=t*PI/4
    const gap=1.134*max(0,sin(a))
    disc.position.z=.147+gap
    plate.position.z=.294+gap*2
    cover.rotation.z=fly.rotation.z=1.614*t
    const delay=4*Math.floor(t/8)+min(t%8,4)
    shaft.rotation.z=lining.rotation.z=1.614*t-delay
  })
  return w
}
