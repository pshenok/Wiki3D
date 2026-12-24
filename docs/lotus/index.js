import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const petals=part('petals',[-1.488,1.052,1.263]),leaf=part('leaf',[1.832,-1.984,.164])
  const stamens=part('stamens',[-.491,1.357,.556]),center=part('receptacle',[.159,1.543,.178])
  const cream=0xfffcdc,rose=0xe64881,pink=0xff98b3,gold=0xffb516,lime=0xc8df51,emerald=0x288c65
  const pad=(a,u)=>{
    const r=u*(2.799+.073*cos(14*a)+.022*sin(29*a))
    return [r*sin(a)+.338,-1.723+.292*u*u+.109*cos(7*a)*u**5,r*cos(a)-.051]
  }
  sheet(leaf,112,17,(u,v)=>pad(u*TAU,v),emerald,true)
  rim(leaf,a=>pad(a,1),.022,0x68c977,142)
  for(let i=0;i<22;i++){
    const a=i*TAU/22
    tube(leaf,points(32,t=>pad(a,t)),t=>.027-.021*t,lime,32,5)
    for(const s of [-1,1])for(let j=1;j<=4;j++){
      tube(leaf,points(9,t=>pad(a+s*.136*t,.156*j+.231*t)),.008,0x69b971,9,4)
    }
  }
  tube(leaf,[[.331,-1.723,0],[.337,-2.139,-.057]],.082,emerald,11,8)
  const base=group()
  tube(base,[[.147,-2.63,-3.105],[.116,-1.203,-2.99],[0,-.666,-.986],[0,.366,0]],.099,0x3a8f48,28,11)
  oval(base,[0,.334,0],[.603,.281,.606],lime,27)
  const blades=[]
  for(let i=0;i<18;i++){
    const j=Math.floor(i/9),a=i*TAU/9+j*.377
    const g=group(petals,[0,.269+j*.105,0])
    blades.push({g,j,a})
    const shape=(t,v)=>{
      const L=2.532-j*.406,r=.159+L*t-.069*v*v
      const w=(.978-.252*j)*sin(PI*t)**.772*(1-.162*t)*v
      const height=.396*t+.675*t*t*t+.168*v*v*sin(PI*t)
      return [w,height,r]
    }
    for(let k=0;k<4;k++)sheet(g,7,12,(u,v)=>shape((u+k)/4,v*2-1),[cream,0xffdbd6,pink,rose][k])
    for(let k=-2;k<=2;k++)tube(g,points(31,t=>shape(t,k*.5)),t=>.014*sin(PI*t),k%2?pink:0xffb6c6,32,5)
    batch(g)
  }
  for(let i=0;i<54;i++){
    const a=i*2.4,r=.616+.236*(i%2),h=1.392+.172*sin(i*13.331)
    const end=[r*sin(a),h,r*cos(a)]
    tube(stamens,[[.337*sin(a),.378,.337*cos(a)],[r*.816*sin(a),.716,r*.816*cos(a)],end],t=>.028-.016*t,cream,11,6)
    oval(stamens,end,[.053,.144,.053],gold,9)
  }
  const profile=(t,a)=>[(.236+t*.316)*sin(a),.413+.991*t,(.236+t*.316)*cos(a)]
  sheet(center,43,8,(u,v)=>profile(v,TAU*u),0xffb627,true)
  oval(center,[0,1.408,0],[.555,.086,.555],0xffce2e,25)
  for(let i=0;i<16;i++){
    const r=.448*Math.sqrt(i/16),a=2.4*i
    oval(center,[r*cos(a),1.458,r*sin(a)],[.071,.056,.071],0xc27927,11)
    oval(center,[r*cos(a),1.492,r*sin(a)],[.041,.036,.041],lime,10)
  }
  for(const g of [leaf,stamens,center])batch(g)
  function update(t=0,id=''){
    show(id,id==='stamens'?['receptacle']:[])
    base.visible=!id
    for(const {g,j,a} of blades)g.rotation.set(-(.007+j*.333+.129*sin(.813*t)),a,0,'YXZ')
    root.rotation.y=.134*sin(.947*t)
  }
  const frames={leaf:[.342,-1.718,-.054,6.689,.173,1.057],stamens:[0,1.146,0,2.996,.533,.667],
    receptacle:[0,1.077,0,1.981,.332,.859],petals:[0,1.078,0,6.522,.143,.925]}
  const view=id=>camera(frames[id]||[.084,-.035,.011,7.765,.286,.681])
  update()
  return {root,targets,update,view}
}
