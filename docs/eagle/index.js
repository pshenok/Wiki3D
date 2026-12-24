import {bird,white,gold} from '../lib/avian.js'
const {PI,abs}=Math
export function create(){
  const {detail,egg,face,bill,finish}=bird(0.327,0.693)
  const head=detail('head',0,.242,1.548,2.551,1.143)
  const wings=detail('wings',2.416,.311,-.21,5.32,.34,.891)
  const tail=detail('tail',0,0,-1.731,3.541,.477,1.076)
  const brown=0x56352b,deep=0x342322
  egg(wings,brown,0,0,.664,.693,1.686)
  egg(head,white,.115,1.133,.579,.607,.819)
  face(head,.22,1.547,.503,white)
  bill(head,1.826,.707,t=>[.179-.253*t**4,.286*(1-t**3),.282*(1-t**5),.147*(1-t)],gold)
  for(const d of [-1,1]){
    egg(wings,brown,.165,.033,.658,.217,2.221,.042,d*1.983).rotation.y=PI/2
    for(let i=0;i<12;i++){
      const z=-.672+.031*i
      egg(wings,i%2?deep:brown,.205,z,.195,.099,.91-.013*i,.018,d*(.51+i*.238)).rotation.y=-d*(.109+.042*i)
    }
    for(let i=0;i<8;i++){
      const l=1.474-.043*i
      const p=egg(wings,i%2?deep:0x4a3026,.251-.018*i,.421-.23*i,.159,.074,l,.028,d*(3.69-.081*i))
      p.rotation.set(.038,-d*(1.641-.093*i),0)
    }
    for(let i=0;i<8;i++)egg(wings,i%2?brown:0x6b4031,.322,.124,.224,.119,.591,.042,d*(.539+.318*i)).rotation.y=-d*.313
  }
  for(let i=-5;i<=5;i++)egg(tail,white,0,-1.679,.148,.075,1.067-.011*abs(i),0,.128*i).rotation.y=-i*.074
  return finish()
}
