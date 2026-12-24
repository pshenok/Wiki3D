import {bird,ink,white,orange} from '../lib/avian.js'
const {sqrt}=Math
export function create(){
  const {detail,egg,face,bill,tube,finish}=bird(1.13,0.18)
  const neck=detail('neck',0,1.94,.947,3.367)
  const beak=detail('bill',0,2.594,2.051,1.93)
  const wings=detail('wings',.586,.541,-.813,3.99,.931,.389)
  egg(wings,white,0,-.25,.966,.861,1.938)
  for(const d of [-1,1]){
    egg(wings,0xe4e8ef,.408,-.659,.328,.639,1.512,-.321,d*.678)
    for(let i=0;i<10;i++)egg(wings,i%2?white:0xe5ebf4,.03+.104*i,-1.283+.049*i,.153,.198,1.144,-.206-.048*i,d*(.849-.039*i))
  }
  tube(neck,[[0,.128,1.064],[0,.86,1.49],[0,2.272,.769],[0,2.86,1.02],[0,2.858,1.554]],t=>.232+.245*(1-t)**4,white,53,18)
  face(neck,2.816,1.597,.399,white,ink)
  bill(beak,1.808,.913,t=>[2.758-.364*t,.214*sqrt(1-t**6),.21-.134*t,.087*(1-t**8)],orange,0xd74716)
  egg(beak,ink,2.806,1.983,.217,.251,.197)
  egg(beak,ink,2.398,2.671,.116,.062,.086)
  for(const d of [-1,1])egg(beak,ink,2.821,1.86,.13,.099,.204,-.074,d*.268)
  return finish()
}
