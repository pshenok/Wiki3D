import {bird,ink,white,gold,slate} from '../lib/avian.js'
export function create(){
  const {detail,egg,face,bill,fold,tube,finish}=bird(1.209,0.18)
  const beak=detail('bill',0,1.63,1.43,2.342)
  const head=detail('crest',0,1.997,.073,2.69)
  const body=detail('stripes',.455,.734,-.022,3.45)
  egg(body,ink,-.34,-.242,.674,1.551,.822,.344)
  fold(body,-.437,-.654,.532,1.444,1.119,0x263449,ink)
  for(let i=-3;i<=3;i++)egg(body,ink,-1.976,-.801,.126,.127,1.178,1.55,.109*i)
  egg(body,ink,.911,.083,.471,.981,.551,.227)
  face(head,1.641,.274,.549,ink,gold)
  for(const d of [-1,1]){
    tube(body,[[.492*d,.126,.273],[.428*d,.813,.252],[.47*d,1.366,.073],[.417*d,1.489,.566]],.091,white)
    egg(body,white,1.888,.339,.052,.061,.423,.088,d*.464)
    egg(body,0xe62c21,1.552,.498,.047,.05,.211,.152,d*.493)
    for(let j=0;j<6;j++)egg(head,0xe22119,2.135-.031*j,.071+.045*j,.172,.145,.774-.07*j,-.402,d*.051*j)
    tube(body,[[d*.331,-.626,.123],[d*.334,-.878,.568],[d*.311,-.736,.807]],.07,slate)
    for(const u of [-1,1])for(const v of [-1,1])tube(body,[[d*.311,-.736,.807],[d*.311+.077*u,-.736+.181*v,.872],[d*.311+.09*u,-.736+.332*v,.999]],t=>.049*(1-t**3),slate)
  }
  bill(beak,.658,1.265,t=>[1.627+.048*t,.231*(1-t*.924),.271*(1-t*.961),.167*(1-t*.938)],0x8092a2,slate)
  return finish()
}
