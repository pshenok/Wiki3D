import {exhibit} from '../lib/exhibit.js'
import {T,mesh,box,bar,ink,metal,brass,group,light,graphite} from '../lib/digital.js'
export function create(){
  const w=exhibit([0,0,0,10.23,6.2,-.25,.41])
  const paper=w.detail('stock',[-3.97,.29,.03],[0,0,0,9.62,5.73,.38,.18])
  const holes=w.detail('holes',[1,-.58,.12],[1,-.19,.11,3.59,3.69,-.32,.35])
  const data=w.detail('columns',[2.55,1.39,.15],[2.16,0,.13,4.42,4.46,.24,.19])
  const shape=new T.Shape()
  shape.moveTo(-4.36,-1.94);shape.lineTo(4.36,-1.94);shape.lineTo(4.36,1.94);shape.lineTo(-4,1.94);shape.lineTo(-4.36,1.58);shape.closePath()
  const sheet=metal(0xffda86)
  for(let i=0;i<80;i++){
    const x=(i-39.5)*.101,y=(5.5-(2+(i*i+3*i+1)%10))*.257
    const hole=new T.Path()
    hole.moveTo(x-.032,y-.1);hole.lineTo(x-.032,y+.1);hole.lineTo(x+.032,y+.1);hole.lineTo(x+.032,y-.1);hole.closePath()
    shape.holes.push(hole)
    box(holes,graphite,.063,.199,.016,x,y,-.06)
    box(data,i%10?graphite:brass,.039,i%10?.059:.118,.024,x,1.647,.065)
  }
  const geo=new T.ExtrudeGeometry(shape,{depth:.048,bevelEnabled:false})
  mesh(paper,sheet,geo)
  for(let i=0;i<11;i++)box(paper,metal(0xb47a3a),8.14,.012,.012,0,(5-i)*.257,.05)
  for(let i=1;i<4;i++)mesh(w.root,i%2?metal(0xb9793b):metal(0xaa5d27),geo,-.04*i,.13*i,-.076*i).rotation.z=i*.058
  const scan=box(data,light,.039,3.48,.036,0,0,.107)
  w.motion.push(t=>scan.position.x=.101*(Math.floor(t*8)%80-39.5))
  return w
}
