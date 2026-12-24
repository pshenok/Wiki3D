import {bird,ink,white,orange,gold} from '../lib/avian.js'
const {sqrt}=Math
export function create(){
  const {detail,egg,face,bill,fold,legs,tube,finish}=bird(1.13,0.18)
  const head=detail('head',0,.997,.861,2.32)
  const beak=detail('bill',0,1.093,1.894,1.893,.961,.47)
  const wings=detail('wings',.687,.021,-.619,3.55)
  egg(wings,0xacaeac,.03,-.172,.872,.808,1.74,.041)
  egg(head,0x793627,.205,.874,.716,.746,.758)
  egg(head,white,.811,.843,.536,.188,.531,.15)
  egg(head,0x0a715c,1.078,.872,.522,.559,.575)
  face(head,1.344,1.061,.566,0x04795f,0x88381a)
  bill(beak,1.404,1.051,t=>[1.238-.27*t,(.222+.118*t)*sqrt(1-t**8),.199-.15*t,.079*(1-t**6)],gold)
  egg(beak,ink,.999,2.408,.111,.037,.084)
  fold(wings,.195,-.504,.595,1.331,-.134,0x76675e,0x928570)
  for(const d of [-1,1]){
    egg(wings,white,.038,-.889,.099,.195,.547,-.13,d*.719)
    egg(wings,0x3958cd,.039,-.881,.084,.165,.432,-.13,d*.756)
    tube(wings,[[.159*d,.218,-1.76],[.143*d,.326,-2.29],[.128*d,.59,-2.233],[.101*d,.56,-2.042]],t=>.073*(1-t**3),ink)
  }
  egg(wings,ink,.211,-1.688,.44,.255,.529,-.126)
  legs(wings,orange,.367,-.492,-.386,-.986,.143,true)
  return finish()
}
