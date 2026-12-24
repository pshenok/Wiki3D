import {bird,ink,white,slate} from '../lib/avian.js'
const {sin,PI}=Math
export function create(){
  const {detail,egg,face,bill,sheet,finish}=bird(0.252,0.916)
  const head=detail('cap',0,.149,1.233,2.69,1.07)
  const wings=detail('wings',2.123,.23,-.117,4.94,.252,1.193)
  const tail=detail('tail',0,.042,-2.069,3.489,.428,1.002)
  const grey=0xbecbda,red=0xd5241c
  egg(wings,grey,0,0,.487,.481,1.413)
  egg(wings,white,-.188,.297,.456,.351,1.042)
  face(head,.109,1.129,.392,white,ink)
  egg(head,ink,.265,1.098,.413,.284,.473)
  bill(head,1.377,.849,t=>[.078-.153*t,.136*(1-t),.15*(1-t)],red)
  for(const d of [-1,1]){
    sheet(wings,34,13,(u,v)=>[d*(.17+4.462*u),.311*sin(u*PI)+.091*sin(v*PI)*(1-u),.619+.411*sin(u*PI)-1.492*u*u-1.499*v*(1-u**2)],grey)
    for(let i=0;i<7;i++){
      const f=egg(wings,i===0?slate:grey,.161+.018*i,-.399-.051*i,.098,.037,1.19-.086*i,.14,d*(3.413-.194*i))
      f.rotation.set(-.153,-d*(1.047+.038*i),-.026)
    }
    for(let i=0;i<5;i++)egg(tail,i%2?grey:white,.037,-1.492-.128*i,.171,.051,.754+.302*i,0,d*(.072+.087*i)).rotation.y=-d*i*.081
  }
  return finish()
}
