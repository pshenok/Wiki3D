import {bird,ink,white,orange,gold,slate} from '../lib/avian.js'
export function create(){
  const {detail,egg,face,bill,fold,legs,tube,finish}=bird(1.13,0.18)
  const beak=detail('bill',0,.985,1.928,3.071)
  const casque=detail('casque',0,1.913,1.231,2.493,.972)
  const body=detail('tail',0,-1.363,-1.363,3.941)
  egg(body,ink,-.177,-.162,.816,1.094,1.511,.827)
  egg(body,0xffe8a7,.711,.247,.728,.859,.838)
  fold(body,-.422,-.742,.576,1.332,.793,ink,slate)
  for(let i=-3;i<=3;i++){
    egg(body,white,-1.648,-1.882,.143,.113,1.332,.641,.145*i)
    egg(body,ink,-1.951,-2.298,.161,.136,.389,.641,.145*i)
  }
  legs(body,slate,.312,-.726,.058,-1.581)
  face(beak,1.369,.487,.658,ink,0xee5422)
  bill(beak,.813,2.387,t=>[1.187+.152*t-.604*t**3,.467*(1-t**2),.588*(1-t**3),.331*(1-t)],gold,0xff8724)
  bill(casque,.232,1.821,t=>[1.81-.126*t,.505*(1-t**9),(.411+.212*t**4)*(1-t**11),.149],orange,gold)
  egg(casque,ink,1.953,.58,.488,.273,.481)
  for(const d of [-1,1])for(let i=-2;i<=2;i++){
    tube(beak,[[.648*d,1.547,.694+.042*i],[.704*d,1.606,.694+.055*i],[.768*d,1.639,.694+.064*i]],t=>.019*(1-t),ink,8)
  }
  return finish()
}
