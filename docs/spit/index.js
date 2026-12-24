import {T,exhibit,metal,mesh,box,random,trace,paint,ink,path} from '../lib/weather.js'
const {sin,cos}=Math
export function create(){
  const w=exhibit([0,0,0,9.5,7.14,.18,.88])
  const ridge=w.detail('ridge',[1.06,.15,.67],[.06,.14,.57,6.84,4.16,.14,.99])
  const current=w.detail('drift',[-.88,.05,1.73],[-1.04,0,1.26,6.31,2.96,.18,.65])
  const bay=w.detail('bay',[-1.16,.03,-.94],[-.71,.1,-.92,5.44,3.89,.22,.84])
  const seed=random(147)
  box(w.root,paint(0x156293,.1,.27),8.46,.6,6.07,0,-.33,0)
  box(w.root,metal(0xa67146),8.47,.15,6.09,0,-.707,0)
  function coast(g,color,points,h){
    const s=new T.Shape()
    points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z))
    s.closePath()
    const geo=new T.ExtrudeGeometry(s,{depth:h+.104,bevelEnabled:false})
    mesh(g,paint(color,.074,.6),geo,0,-.104,0).rotation.x=-Math.PI/2
  }
  coast(bay,0x30aeb4,[[-3.6,-2.44],[2.53,-2.58],[2.27,-1.53],[1.94,-.47],[1.22,.43],[-3.03,.43]],-.012)
  coast(ridge,0xeeb85f,[[-4.21,1.11],[-2.3,.96],[-.55,.93],[.31,.99],[1.49,.88],[2.17,.66],[2.67,.29],[2.92,-.19],[2.91,-.53],[2.65,-.93],[2.42,-1.03],[2.61,-.43],[2.23,.057],[1.36,.3],[.78,.31],[-1.74,.16],[-2.55,-.51],[-2.31,-1.46],[-.49,-1.97],[1.24,-2.27],[3.02,-2.06],[4.21,-2.64],[4.21,-3.02],[-4.21,-3.02]],.11)
  coast(ridge,0xfade92,[[-2.71,.72],[-1.94,.74],[-.82,.81],[1.45,.71],[2.04,.52],[2.47,.25],[2.63,-.02],[1.74,.34],[.89,.43],[-1.82,.37],[-2.95,-.23]],.15)
  coast(bay,0x60954f,[[-4.19,.92],[-2.77,.7],[-2.31,.46],[-2.65,-.24],[-2.66,-.83],[-2.45,-1.52],[-1.25,-1.94],[1.26,-2.42],[3.11,-2.25],[4.19,-2.8],[4.19,-3],[-4.19,-3]],.234)
  for(let i=0;i<54;i++){
    const x=-3.98+1.02*seed(),z=-2.8+3.19*seed()
    const h=.15+.39*seed()
    mesh(bay,paint(i%2?0x195f48:0x2c7e41),new T.ConeGeometry(.109,h,7),x,.23+h/2,z)
  }
  trace(w,current,0xffed99,u=>[-4.06+6.75*u,.075,1.74-.25*u-.43*u**6],10,.119,.019)
  for(let i=0;i<21;i++){
    const x=-3.92+7.21*seed(),phase=seed()
    const line=path(current,ink(0xafedff),u=>[.55*u,.008,.21*u+.024*sin(u*4.1)],.017,11)
    w.motion.push(t=>{
      const d=(phase+t*.15)%1
      line.position.set(x+.31*d,0,2.68-1.58*d)
    })
  }
  return w
}
