import {ink,bead,tau,path,paint,exhibit,trace,amber,cool,coral} from '../lib/weather.js'
const {sin,cos,PI}=Math
export function create(){
  const w=exhibit([.33,0,0,7.21,7.64,.26,.15])
  const ocean=paint(0x2663b7,.22,.37)
  bead(w.root,ocean,2.55,0,0,0,58)
  for(let i=-2;i<=2;i++){
    const a=i*PI/6
    path(w.root,ink(0xaeeaff,.84),u=>[2.56*cos(a)*cos(tau*u),2.56*sin(a),2.56*cos(a)*sin(tau*u)],.017,92,true)
  }
  for(let i=0;i<6;i++)path(w.root,ink(0x9fd5ff,.38),u=>[2.557*cos(tau*u)*cos(PI*i/6),2.557*sin(tau*u),2.557*cos(tau*u)*sin(PI*i/6)],.009,92,true)
  for(const [i,id,c] of [[0,'hadley',coral],[1,'ferrel',amber],[2,'polar',cool]]){
    const phi=PI/12+i*PI/6
    const x=3.21*cos(phi),y=3.21*sin(phi)
    const p=w.detail(id,[x,y,0],[x*.81,y*.83,0,4.61,3.96,.38,.16])
    for(const sign of [-1,1])for(const lon of [0,PI]){
      const f=u=>{
        const a=tau*u,lat=sign*(phi-PI*.078*cos(a)),r=3.09+.45*sin(a)*(i===1?-1:1)
        return [cos(lon)*cos(lat)*r,r*sin(lat),sin(lon)*cos(lat)*r]
      }
      trace(w,p,c,f,4,.169,.036)
    }
  }
  return w
}
