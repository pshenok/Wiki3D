import {T,exhibit,paint,ink,box,mesh,bead,path,random} from '../lib/weather.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,1.15,0,9.46,5.72,.31,.293])
  const bluff=w.detail('bluff',[-3.2,2.49,.8],[-2.64,1.56,0,4.65,4.06,.57,.39])
  const bridge=w.detail('arch',[-.68,2.03,.46],[-.57,1.18,.13,5.9,4.19,.23,.16])
  const stack=w.detail('stack',[2.69,1.38,.37],[2.75,1,.34,3.74,3.37,.63,.34])
  const surf=w.detail('waves',[-.1,.12,1.6],[.02,.28,.96,6.14,3.26,.41,.53])
  const seed=random(66)
  box(surf,paint(0x167997,.08,.2),8.88,.48,4.75,0,-.249,0)
  box(w.root,paint(0x634238),8.88,.235,4.75,0,-.598,0)
  // The central outline includes the opening below the rock bridge.
  function block(g,points,color,depth,z){
    const s=new T.Shape()
    points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y))
    s.closePath()
    mesh(g,paint(color,.04,.8),new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),0,0,z)
  }
  const beds=[[-.24,0x785048],[.27,0xa26955],[.43,0xdd945a],[1.17,0xb0704d],[1.68,0xdf8d52],[1.89,0xc07452],[2.54,0x8ab558]]
  for(let j=0;j<2;j++){
    const x=j?-3.3:-4.4,x1=j?-2.01:-3.22
    for(let i=0;i<6;i++){
      const a=beds[i][0],b=beds[i+1][0],h=0
      block(bluff,[[x,a],[x1,a],[x1,b],[x+.41,b+(i===5?h*.56:0)],[x,b+(i===5?h:0)]],beds[i][1],j?2.42:3.59,j?-1.48:-2.21)
    }
  }
  block(bluff,[[-4.4,2.54],[-3.22,2.54],[-3.22,2.68],[-4.4,2.73]],0x709f5d,3.59,-2.21)
  block(bluff,[[-3.3,2.54],[-2.01,2.54],[-2.01,2.62],[-3.3,2.68]],0x76a763,2.42,-1.48)
  block(bridge,[[-2.14,-.23],[-1.83,-.23],[-1.67,.63],[-1.53,.92],[-1.34,1.19],[-1,1.51],[-.56,1.63],[-.16,1.56],[.25,1.23],[.48,.86],[.52,.16],[.33,-.23],[1.68,-.23],[1.45,.68],[1.32,1.48],[1.03,1.87],[-2.14,1.87]],0xcd8250,1.31,-.88)
  block(bridge,[[-2.14,1.87],[1.03,1.87],[.52,2.32],[-.23,2.27],[-1.26,2.44],[-2.14,2.48]],0xf2aa67,1.365,-.907)
  block(bridge,[[-2.14,2.48],[-1.26,2.44],[-.23,2.27],[.52,2.32],[.06,2.4],[-1.15,2.54],[-2.14,2.58]],0x72a659,1.344,-.89)
  for(let j=0;j<4;j++){
    const height=[1.78,1.3,.76,.57][j],x=[2.69,3.06,2.4,3.53][j],z=[.16,.35,.54,-.43][j]
    const h=height/5
    for(let i=0;i<5;i++){
      const r=.48-.055*j-.032*i
      const geo=new T.CylinderGeometry(r-.032,r,h+.015,7)
      mesh(stack,paint([0x84574a,0xae6845,0xe99260,0xc7754a,0xe5a767][i],.05,.89),geo,x,h*(i+.5),z).rotation.y=j
    }
  }
  for(let i=0;i<56;i++){
    const x=-4.18+8.34*seed(),z=-2.23+4.44*seed()
    if(Math.hypot(x-2.9,z)<1.35||Math.hypot(x-1.08,z)<1.1||x<-1.4){
      const o=mesh(surf,paint(0x96715e),new T.DodecahedronGeometry(.055+.145*seed()),x,.03,z)
      o.scale.y=.65
    }
  }
  for(let i=0;i<28;i++){
    const x=seed()*7.87-4.27,phase=seed(),length=.31+seed()*.41
    const line=path(surf,ink(i%3?0x66d9ee:0xf6fdff),u=>[x+length*u,.026,.042*sin(5*u)],.013+seed()*.009,14)
    w.motion.push(t=>line.position.z=2.28-4.56*((phase+t*.127)%1))
  }
  return w
}
