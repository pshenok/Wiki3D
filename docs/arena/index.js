import {exhibit,stone,ivory,trim,dark,slate,metal,box,round,bar,poly,onCircle,mesh,group,sin,cos,tau,PI,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,.93,0,10.58,7.89,.26,.57])
  const shell=w.detail('arcades',[3.64,1.32,-.63],[2.92,1.27,0,5.76,3.85,1.76,.25])
  const seats=w.detail('seats',[-2.62,1.18,-.61],[-2.1,1,-1.11,5.21,3.76,.79,.49])
  const floor=w.detail('arena',[.21,.29,-.62],[0,.25,.14,4.67,3.28,.23,.98])
  const under=w.detail('hypogeum',[.95,.19,.54],[0,.12,.41,4.49,2.68,.25,.84])
  const sand=metal(0xe5ab5a)
  const plinth=round(w.root,slate,4.06,.25,0,-.154,0)
  plinth.scale.x=1.235
  // Circular construction in local space, scaled into an oval after assembly.
  const arc=PI*.27
  for(let i=0;i<13;i++){
    const r=1.64+i*.145
    const y=.32+i*.127
    const g=new T.Shape()
    g.absarc(0,0,r+.158,-PI/2+arc,3*PI/2-arc,false)
    g.absarc(0,0,r,3*PI/2-arc,-PI/2+arc,true)
    const seg=mesh(seats,i%2?trim:ivory,new T.ExtrudeGeometry(g,{depth:y,bevelEnabled:false,curveSegments:28}))
    seg.rotation.x=-PI/2
  }
  const deck=mesh(floor,sand,new T.CylinderGeometry(1.63,1.63,.13,64,1,false,1.55,PI),0,.321,0)
  round(under,dark,1.62,.078,0,0,0)
  for(let i=-5;i<=5;i++){
    const x=i*.275
    box(under,stone,.082,.29,2*Math.sqrt(2.52-x*x),x,.146,0)
  }
  for(let j=0;j<4;j++)box(under,trim,2.13,.215,.08,0,.108,.37*j)
  // A sector of outer masonry with three superimposed arcades.
  const count=56,total=tau-2*arc,wd=3.67*total/count
  const outline=[[-wd/2,0],[-wd/2,.687],[wd/2,.687],[wd/2,0],[wd*.365,0]]
  for(let j=0;j<=10;j++)outline.push([wd*.365*cos(PI*j/10),.374+.218*sin(PI*j/10)])
  outline.push([-wd*.365,0])
  for(let j=0;j<count;j++){
    const a=arc+total*(j+.5)/count,g=group(shell,null,3.67*sin(a),0,3.67*cos(a))
    g.rotation.y=a
    for(let i=0;i<3;i++){
      poly(g,(i+j)%3?stone:ivory,outline,.37,0,i*.69,0)
      box(g,trim,wd+.031,.056,.51,0,(i+1)*.69,0)
    }
    box(g,ivory,wd+.02,.29,.32,0,2.236,0)
    box(g,trim,wd+.02,.073,.48,0,2.4,0)
  }
  for(const g of [seats,shell,floor,under]){
    g.scale.x=1.22
    g.userData.anchor[0]/=1.22
  }
  w.motion.push((t,id)=>{deck.position.y=id==='hypogeum'?.79+.35*sin(t):.321})
  return w
}
