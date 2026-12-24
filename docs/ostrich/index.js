import {bird,ink,white} from '../lib/avian.js'
const {sqrt}=Math
export function create(){
  const {detail,egg,face,bill,fold,oval,tube,finish}=bird(1.13,0.18)
  const feet=detail('feet',0,-2.17,-.16,4.51,.851)
  const neck=detail('neck',0,2.64,1.314,3.86)
  const body=detail('wings',.78,.3,-.38,4.14)
  const tan=0xc39682,pale=0xefd3bd
  egg(body,ink,.149,-.294,1.082,1.149,1.764,.12)
  fold(body,.313,-.535,.948,1.512,.17,0x313341,ink)
  for(const d of [-1,1]){
    for(let i=0;i<8;i++){
      egg(body,white,-.43+.093*i,-.83-.12*i,.164,.161,.671,.33,d*(1.003-.057*i))
      egg(body,white,.419+.096*i,-1.747,.165,.139,.56,-.313,d*(.404-.05*i))
    }
    const x=.52*d
    egg(feet,tan,-.817,-.162,.337,.707,.358,.19,x)
    tube(feet,[[x,-.774,-.2],[x,-1.873,-.536],[x,-3.244,.241*d]],t=>.188-.101*t,tan)
    oval(feet,[x,-1.893,-.54],[.173,.223,.185],tan)
    for(const i of [0,1]){
      const e=.241*d
      tube(feet,[[x,-3.212,e],[x+d*i*.162,-3.293,e+.231],[x+d*i*.349,-3.34,e+.724-i*.296]],t=>(i?.082:.138)*(1-t**3),tan,13)
    }
  }
  tube(neck,[[0,.401,.803],[0,1.4,1.25],[0,3.001,1.151],[0,3.573,1.416]],t=>.212+.196*(1-t)**4,tan,40,16)
  face(neck,3.656,1.502,.378,pale,0x6c362a)
  bill(neck,1.714,.572,t=>[3.606-.104*t,.262*sqrt(1-t**3),.17*(1-t**3),.111*(1-t)],tan)
  return finish()
}
