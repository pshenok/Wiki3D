import {scene,points} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube,sheet}=scene()
  const layers=part('scales',[1.1,.08,0]),skin=part('tunic',[-1.876,.1,-.28])
  const bud=part('bud',[0,.57,.015]),plate=part('plate',[0,-1.384,.08]),roots=part('roots',[-.47,-1.97,.11])
  // Parametric longitudinal half-shells close at both edges of the cut.
  const r=(u,i)=>.17*i*(.18+.96*sin(PI*u)**.75*(1+.33*cos(PI*u)))
  const y=(u,i)=>-1.33+u*(2.48+.128*i)
  const profile=(u,i,a)=>[r(u,i)*cos(a),y(u,i),-r(u,i)*sin(a)]
  for(let i=2;i<=10;i++){
    const g=i===10?skin:layers
    sheet(g,51,42,(u,v)=>profile(u,i,PI*v),i===10?0x933455:0xc44d7b)
    for(let side of [0,PI]){
      sheet(g,51,5,(u,v)=>profile(u,i-1+v,side),i===10?0xae426f:i%2?0xf8d4de:0xffefe0)
      tube(g,points(34,u=>profile(u,i,side)),.018,0xa13b72,49,6)
    }
    sheet(g,18,4,(u,v)=>profile(1,i-1+v,PI*u),0xd18b97)
  }
  for(let i=0;i<27;i++)tube(skin,points(16,u=>profile(.05+u*.938,10.018,PI*(i+.5)/27)),.009,0xe27995,21,5)
  tube(bud,[[0,-1.33,0],[.01,-.45,0],[-.067,.6,0],[.063,1.37,0]],t=>.195*(1-.96*t*t),0xacd74e)
  oval(plate,[0,-1.34,-.086],[.479,.146,.392],0xd4a153)
  for(let i=0;i<22;i++){
    const a=i*2.4
    tube(roots,points(8,u=>{
      const r=.271+u*(.39+.21*sin(i))+.044*sin(13*u+i)
      return [r*cos(a),-1.395-u*(.791+.22*sin(i*4)),-.094+r*sin(a)]
    }),u=>.034*(1-.9*u),0xf7d8a2,16,6)
  }
  const frames={scales:[.61,0,0,3.14,.24,.19],tunic:[0,.22,-.6,4.68,-2.52,.22],bud:[0,.08,0,3.09,0,.07],plate:[0,-1.38,0,1.81,.32,-.18],roots:[0,-1.79,0,2.46,.46,-.4]}
  function move(t){bud.scale.x=1+.012*sin(t)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,0,-0.35,Math.max(4.69/aspect,5.28)*Math.min(1,aspect),-0.43,0.12])
  }
  update()
  return {root,targets,view,update}
}
