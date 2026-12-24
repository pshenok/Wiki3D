import {metal,bar,box,group,stone,ivory,poly,onCircle,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1,0,10.1,5.34,0.466,0.346])
  const faces=w.detail('faces',[-0.89,1.169,1.17],[-0.89,1.169,1.17,4.79,3.65,0.31,0.31])
  const frame=w.detail('frame',[1.73,0.742,0.146],[1.73,0.742,0.146,3.47,2.66,1.173,0.18])
  const satellites=w.detail('satellites',[3.521,0.339,-0.43],[3.521,0.339,-0.43,3.06,2.33,0.31,0.31])
  box(w.root,stone,8.671,.138,5.521,0,-.077,0)
  const glass=metal(0x368ca2)
  function pyramid(g,r,h,n){
    onCircle(g,4,0,f=>{
      poly(f,glass,[[-r,0],[r,0],[0,Math.hypot(h,r)]],.025,0,0,r).rotation.x=-Math.atan2(r,h)
    })
    const b=g===faces?frame:g
    onCircle(b,4,0,f=>{
      for(const s of [-1,1])for(let j=0;j<n;j++){
        const t=1-j/n
        bar(f,ivory,.018*r/2.276,[s*r*(1-2*t),0,r+.022],[s*r*(1-t),h*t,r*(1-t)+.022],6)
      }
    })
  }
  pyramid(faces,2.286,2.743,12)
  for(const s of [-1,1])pyramid(group(satellites,null,3.511*s,0,-.43),.68,.816,5)
  return w
}
