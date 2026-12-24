import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const fins=part('fins',[-2.519,.248,.114]),horns=part('cephalic',[1.103,.111,2.331])
  const face=part('mouth',[.036,-.016,1.742]),gills=part('gills',[-.586,-.402,.817])
  const tail=part('tail',[.106,.009,-2.761])
  const navy=0x24507a,blue=0x3281a5,ink=0x0b172c,white=0xf6e9db,pale=0x8ac5c8
  const wingBones=[]
  const trunk=(u,v,sign)=>{
    const z=-1.779+3.406*u,r=.415+.645*sin(.588*PI*u)**.713+.078*sin(PI*u)
    const arch=.341+.098*sin(PI*u)
    return [r*sin(v),sign*arch*cos(v)*(.146+.854*sin(PI*.826*u)**.716),z]
  }
  for(const s of [-1,1]){
    const g=group(fins,[s*.693,0,.382])
    wingBones.push({s,g})
    const span=(u,v,q)=>{
      const z=1.161*(1-u)-2.852*v*(1-u)**.849-.822*u**1.76
      const ridge=.184*sin(u*PI)-.084*sin(PI*v)+.264*u**4
      return [s*3.897*u,ridge+q*.264*sin(v*PI)**.687*(1-u)**.891,z]
    }
    sheet(g,56,28,(u,v)=>span(u,v,1),navy)
    sheet(g,56,28,(u,v)=>span(u,v,-1),white)
    tube(g,points(53,t=>span(t,0,1)),t=>.066-.056*t,blue,49,7)
    tube(g,points(48,t=>span(t,1,1)),t=>.075-.073*t,blue,46,7)
    for(let j=0;j<3;j++){
      const line=points(22,t=>span((.13+.039*j)*t,.104+.082*j+.416*t,1))
      tube(g,line,t=>.011+.126*(1-t),j?white:pale,22,6)
    }
    for(let j=0;j<16;j++){
      const p=span(.041+.213*(.5+.5*cos(j*2.4)),.28+.044*j,-1)
      oval(g,p,.035+.031*cos(j*4.7),blue,8)
    }
    batch(g)
    const lip=(u,v)=>{
      const w=(.428-.175*u)*v
      return [s*(.933+.156*u+w),.14*sin(PI*u)+.231*u*u+.258*v*v-.111,1.335+1.148*u+.14*sin(PI*u)*(1-v*v)]
    }
    for(const q of [1,-1]){
      sheet(horns,31,18,(u,v)=>{
        const p=lip(u,v*2-1)
        p[1]+=.031*q
        return p
      },q===1?navy:white)
      tube(horns,points(24,t=>lip(t,q)),.032,blue,24,6)
      tube(horns,points(24,t=>lip(.5+.5*q,t*2-1)),.033,blue,14,6)
    }
    oval(face,[1.04*s,.039,1.201],[.17,.161,.197],blue,17)
    oval(face,[1.134*s,.082,1.229],[.117,.131,.134],ink,16)
    oval(face,[1.163*s,.152,1.318],.042,white,10)
    for(let j=0;j<5;j++){
      const u=.579+j*.062
      const line=points(15,t=>{
        const p=trunk(u+.018*sin(t*PI),s*(.179+.671*t),-1)
        p[1]-=.009
        return p
      })
      tube(gills,line,t=>.012+.037*sin(t*PI),ink,18,7)
    }
    for(let j=0;j<15;j++){
      const p=trunk(.188+.321*(.5+.5*cos(3.671*j)),s*(.153+.063*j),-1)
      oval(face,p,.023+.031*sin(j)**2,blue,8)
    }
  }
  for(const q of [-1,1])sheet(face,52,46,(u,v)=>trunk(u,(v-.5)*PI,q),q===1?navy:white)
  oval(face,[0,-.005,1.626],[1.009,.291,.069],ink,35)
  rim(face,a=>[.986*cos(a),.283*sin(a),1.673],.036,blue,66)
  tube(face,[[-.928,-.133,1.679],[0,-.309,1.722],[.928,-.133,1.679]],.052,white,24,8)
  tube(tail,[[0,.04,-1.529],[0,0,-2.046],[.076,-.108,-3.011],[.512,-.042,-4.266],[.354,-.171,-5.126]],t=>.175*(1-t)**2+.026,navy,55,12)
  sheet(tail,18,12,(t,v)=>[0,(1-v)*.091+(.618-.334*t)*v,(-.824-.915*t)*(1-v)+(-1.473-.287*t)*v],blue)
  for(const g of [face,gills,tail])batch(g)
  function update(t=0,id=''){
    show(id,id==='gills'||id==='tail'||id==='cephalic'?['mouth']:id==='mouth'?['cephalic']:[])
    for(const {s,g} of wingBones)g.rotation.z=s*(.173+.454*sin(t*1.769))
    tail.rotation.y=.076*sin(t*1.769+.845)
    fins.userData.anchor=V([-1.891,.337,-.11]).applyEuler(wingBones[0].g.rotation).add(wingBones[0].g.position).toArray()
    root.rotation.z=.074*sin(.81*t)
  }
  const frames={gills:[0,-.319,.476,2.948,.066,-1.217],cephalic:[0,.061,1.874,3.966,.327,.72],mouth:[0,0,1.677,3.579,.031,.087],
    tail:[.124,0,-2.883,5.847,1.126,.669]}
  const view=(id,aspect=1)=>camera(frames[id]||[-.069,.23,-.914,10.723/Math.min(1.249,Math.max(1,aspect)),.385,.901])
  update()
  return {root,targets,update,view}
}
