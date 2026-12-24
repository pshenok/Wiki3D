import {scene,TAU} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0.12,0,5.93,7.05,0.48,0.884])
  const {oval,tube,rim,sheet,batch}=scene()
  const doublets=w.detail('doublets',[1.31,1.17,.71],[1.31,1.17,.71,4.93,4.93,.36,1.31])
  const center=w.detail('center',[0,1.99,0],[0,1.99,0,4.07,4.07,.67,1.11])
  const wall=w.detail('wall',[-1.48,-.96,.31],[-1.48,-.96,.31,4.39,4.39,-.66,.28])

  // A short cutaway of a motile axoneme, looking down its axis.
  const rod=(g,x,z,h,r,c)=>{
    tube(g,[[x,-2.59,z],[x,h,z]],r,c,4,24)
    rim(g,a=>[x+r*cos(a),h,z+r*sin(a)],.047,0xfbe7be,20)
    oval(g,[x,h-.083,z],[r,.035,r],0x183366,16)
  }
  for(let i=0;i<9;i++){
    const a=i*TAU/9
    for(const s of [-1,1]){
      const x=1.593*cos(a)+s*.166*sin(a+.48),z=1.593*sin(a)-s*.166*cos(a+.48)
      rod(doublets,x,z,1.79,.212,s>0?0x25babd:0x3585d3)
    }
    for(let j=0;j<3;j++){
      const y=j*1.24-1.91
      tube(doublets,[[1.47*cos(a),y,1.47*sin(a)],[.635*cos(a),y,.635*sin(a)]],.053,0x9279bf,4)
      oval(doublets,[.635*cos(a),y,.635*sin(a)],.111,0xb49cdb)
    }
  }
  for(const s of [-1,1])rod(center,.293*s,0,2.38,.217,0xffa538)
  sheet(wall,71,4,(u,v)=>[2.245*cos(TAU*u),-.61-2.02*v,2.245*sin(TAU*u)],0x714c92,true)
  for(const y of [-2.63,-.61])rim(wall,a=>[2.245*cos(a),y,2.245*sin(a)],.071,0xbd8ad2)
  for(let i=0;i<46;i++){
    const a=i*TAU/46
    oval(wall,[2.248*cos(a),-.718,2.248*sin(a)],.112,0xd796d9,10)
  }
  for(const g of Object.values(w.targets))batch(g)
  return w
}
