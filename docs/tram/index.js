import {exhibit} from '../lib/exhibit.js'
import {plate,box,group,bar,paint,cyl,steel,light,dark,charcoal,brass,teal,copper} from '../gears/parts.js'
import {T} from '../lib/forms.js'
const {PI,sin}=Math
function profile(p,m,d,xy,z=0){
  const outline=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
  return plate(p,m,outline,d,0,0,z,.012)
}
export function create(){
  const w=exhibit([0,0.371,0,9.68,5.187,0.452,0.294])
  const red=paint(0xfa483b),glass=paint(0x17395a),rubber=paint(0x38435b)
  const cars=w.detail('joint',[0,.467,.656],[0,.291,0,5.583,3.662,.632,.369])
  const track=w.detail('running',[2.312,-.652,.632],[2.352,-.523,.143,4.137,2.891,.389,-.177])
  const collector=w.detail('pantograph',[-1.366,2.156,0],[-1.691,1.769,0,3.888,2.698,.292,.368])
  for(let i=-4;i<=4;i++)box(cars,i%2===0?rubber:charcoal,.078,1.656-(i+4)%2*.083,1.298-.116*((i+4)%2),.074*i,.361,0)
  for(const s of [-1,1]){
    const car=group(cars)
    if(s<0)car.rotation.y=PI
    profile(car,light,1.541,[[.331,-.459],[4.236,-.459],[4.388,-.093],[4.143,1.029],[3.892,1.187],[.331,1.187]])
    profile(car,glass,1.569,[[.336,.177],[4.384,.177],[4.168,.972],[.336,.972]])
    box(car,red,3.907,.217,1.594,2.303,-.296,0)
    box(car,red,3.72,.131,1.592,2.215,1.122,0)
    box(car,steel,1.122,.237,1.214,3.052,1.254,0)
    for(let i=0;i<4;i++)box(car,dark,.051,.86,1.592,1.692+i*.724,.58,0)
    for(const v of [-1,1]){
      cyl(car,brass,.114,.119,4.35,-.021,v*.488,24,'x')
      for(const x of [.696,1.13]){
        box(car,teal,.421,1.43,.054,x,.315,v*.793)
        box(car,glass,.315,.773,.06,x,.548,v*.811)
      }
    }
    box(track,steel,9.36,.106,.117,0,-.908,s*.554)
    box(track,charcoal,1.674,.179,1.113,2.079*s,-.476,0)
    for(const x of [1.562,2.598]){
      cyl(track,steel,.073,1.172,x*s,-.566,0)
      for(const v of [-1,1]){
        cyl(track,charcoal,.296,.152,x*s,-.566,.559*v)
        cyl(track,dark,.329,.041,x*s,-.566,.464*v)
        cyl(track,steel,.168,.084,x*s,-.566,.635*v)
      }
    }
  }
  box(collector,dark,1.588,.149,1.073,-1.576,1.275,0)
  const arm=group(collector,null,0,1.349,0)
  const contact=group(arm,null,0,-1.349,0)
  for(const s of [-1,1]){
    const z=s*.376
    bar(contact,teal,.053,[-1.193,1.349,z],[-2.244,1.818,z])
    bar(contact,teal,.045,[-2.244,1.818,z],[-1.366,2.308,z])
    cyl(contact,steel,.084,.121,-2.244,1.818,z)
    bar(contact,dark,.036,[-1.366,2.308,z],[-1.366,2.199,z*2.025])
  }
  box(contact,charcoal,.19,.077,1.173,-1.366,2.308,0)
  bar(contact,copper,.023,[-4.34,2.372,0],[4.34,2.372,0])
  w.motion.push(t=>arm.scale.y=.948+.066*sin(t*1.55))
  return w
}
