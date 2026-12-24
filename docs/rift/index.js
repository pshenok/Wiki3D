import {T,exhibit,paint,mesh,bar,ink,path,random} from '../lib/weather.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,9.23,5.66,.37,.4])
  const bed=w.detail('graben',[0,1.11,.74],[0,.21,0,5.14,4.11,.24,.64])
  const faults=w.detail('normal',[1.42,.04,1.85],[1.28,.2,1.51,4.5,3.73,.35,.18])
  const wings=w.detail('flanks',[-2.87,1.11,.05],[-2.73,.42,0,4.46,4.15,.29,.39])
  const seed=random(67)
  const l=new T.Group(),r=new T.Group()
  wings.add(l,r)
  const layers=[[-1.25,0x894b40],[-.69,0xcf7151],[-.49,0x8e4e41],[.18,0xf8c170],[.347,0xae6141],[.78,0xce965d],[1.025,0x62985a],[1.105,0]]
  const cut=h=>1.38+.464*h
  for(let i=1;i<layers.length;i++){
    const [a,c]=layers[i-1],[b]=layers[i]
    for(const [g,s] of [[bed,0],[l,-1],[r,1]]){
      const boundary=h=>s===-1?[-3.92,-cut(h)]:s===1?[cut(h),3.92]:[-cut(h),cut(h)]
      const q=new T.Shape()
      q.moveTo(boundary(a)[0],a);q.lineTo(boundary(a)[1],a)
      q.lineTo(boundary(b)[1],b);q.lineTo(boundary(b)[0],b);q.closePath()
      mesh(g,paint(c,.02,.9),new T.ExtrudeGeometry(q,{depth:3.6,bevelEnabled:false}),0,0,-1.8)
    }
  }
  for(const s of [-1,1]){
    const a=[s*cut(-1.25),-1.25,1.838],b=[s*cut(1.11),1.11,1.838]
    bar(faults,ink(0xffe29c),.041,a,b)
    const g=s<0?l:r
    bar(g,ink(0xffc64a),.037,[s*2.16,1.636,0],[s*3.49,1.636,0])
    mesh(g,ink(0xffc64a),new T.ConeGeometry(.153,.39,12),s*3.51,1.636,0).rotation.z=-s*Math.PI/2
    for(let j=0;j<24;j++){
      const h=.12+seed()*.36
      mesh(g,paint(j%2?0x235a3e:0x32724c),new T.ConeGeometry(.125,h,7),s*(2.12+1.56*seed()),1.1+h/2,3.3*seed()-1.65)
    }
  }
  path(bed,ink(0x4ad4f0),u=>[.39*sin(u*9),1.078,3.6*u-1.8],.081,54)
  w.motion.push(t=>{
    // A descent h along each plane matches .464 h of outward extension.
    const h=.51-.45*cos(t*.72)
    bed.position.y=-h
    l.position.x=-.464*h;r.position.x=.464*h
    faults.position.y=-h
    wings.userData.anchor=[-2.87+l.position.x,1.11,.05]
  })
  return w
}
