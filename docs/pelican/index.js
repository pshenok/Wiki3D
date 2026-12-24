import {bird,ink,white,orange,gold,slate} from '../lib/avian.js'
const {sin,PI}=Math
export function create(){
  const {detail,egg,face,bill,tube,finish}=bird(0.429,0.58)
  const beak=detail('pouch',0,.447,2.432,3.224,1.26,.04)
  const body=detail('neck',0,.53,.509,2.868,1.242,.131)
  const wings=detail('wings',2.626,.087,-.644,5.338,.493,.921)
  egg(body,white,0,-.137,.85,.833,1.87)
  tube(body,[[0,.067,.953],[0,.529,1.229],[0,.993,.271],[0,1.113,.874]],t=>.451-.14*t,white)
  face(body,1.082,.927,.425,white,orange)
  bill(beak,1.083,2.902,t=>[1.041-.454*t,.239*(1-t**8),.121*(1-t**9),.151*(1-t**5)+.472*sin(PI*t)],gold,0xea821b)
  for(const d of [-1,1]){
    egg(wings,white,.212,.028,.774,.189,2.354,.034,d*2.37).rotation.y=PI/2
    for(let i=0;i<14;i++){
      egg(wings,ink,.143,-.859,.236,.064,.962-.026*i,.074,d*(.753+i*.256)).rotation.y=-d*.161
      egg(wings,white,.247,-.232,.215,.123,.824-.019*i,.04,d*(.662+i*.251)).rotation.y=-d*.164
    }
    for(let i=0;i<8;i++){
      const p=egg(wings,i%2?ink:slate,.171,.309-.199*i,.153,.073,1.127,.04,d*(4.32-.053*i))
      p.rotation.set(.032,-d*(1.538-.102*i),0)
    }
  }
  for(let j=-3;j<=3;j++)egg(body,white,0,-1.682,.164,.121,.686,0,j*.146)
  return finish()
}
