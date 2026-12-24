import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const gills=part('gills',[-1.365,.02,.66]),pec=part('pectoral',[-.258,-.646,1.436])
  const dorsal=part('dorsal',[.165,1.524,0]),tail=part('tail',[3.232,.674,0])
  function hull(u,a,r=1){
    const radius=(1.318-1.154*u)*sin(PI*u)**.567+.142*u
    return [-3.62+6.48*u,radius*cos(a)*r-.074*cos(PI*u),.819*r*radius*sin(a)]
  }
  for(let s of [-1,1]){
    const line=u=>1.866+.071*sin(29*u)+.102*sin(49*u)
    sheet(root,84,28,(u,v)=>hull(u,s*line(u)*v),0x5082ac)
    sheet(root,84,24,(u,v)=>hull(u,s*(line(u)+(PI-line(u))*v)),0xd4e7ec)
    const eye=hull(.143,s*1.503)
    oval(root,eye,.089,0x121b29,14)
    oval(root,[eye[0]-.035,eye[1]+.047,eye[2]+s*.064],.022,0xeaffff,9)
    tube(root,points(16,t=>hull(.054+.16*t,s*(PI-.996*t),1.009)),.022,0x1a304b,20,5)
    for(let j=0;j<5;j++){
      const f=t=>hull(.285+.029*j+.022*sin(PI*t),s*(1.089+.852*t),1.009)
      tube(gills,points(14,f),t=>.029*sin(PI*t)**.52,0x1d3447,14,7)
      tube(gills,points(14,t=>{const [x,y,z]=f(t);return [x+.036,y,z]}),t=>.018*sin(PI*t),0x81adc4,14,6)
    }
  }
  function fin(g,pt,clr=0x4a789f){
    sheet(g,22,16,(u,v)=>pt(u,cos(v*TAU)*(1-u),sin(v*TAU)*(1-u)),clr)
  }
  for(let s of [-1,1]){
    fin(pec,(u,a,b)=>[-.412+.804*u+.449*a-.214*sin(PI*u),-.37-.483*u+.115*b,s*(.491+1.886*u)])
    fin(root,(u,a,b)=>[1.391+.392*u+.227*a,-.404-.163*u+.066*b,s*(.204+.418*u)])
  }
  fin(dorsal,(u,a,b)=>[.298+.045*u+.652*a-.264*sin(PI*u),.664+1.265*u,.151*b])
  for(let s of [-1,1])fin(dorsal,(u,a,b)=>[2.252+.197*u+.158*a,.049+s*(.195+.242*u),.063*b])
  const pivot=group(tail,[2.719,.071,0])
  for(let s of [-1,1])fin(pivot,(u,a,b)=>[.269+.627*u+.243*a-.218*sin(PI*u),s*u*(s>0?1.337:1.064),.161*b])
  oval(pivot,[.166,0,0],[.211,.264,.138],0x4a789f)
  batch(pivot)
  batch(root)
  const frames={gills:[-1.35,.04,.59,1.951,-.27,.078],pectoral:[-.17,-.445,1.31,3.667,-.54,.86],dorsal:[.33,1.205,0,2.738,.28,.13],tail:[3.1,.21,0,3.186,.43,.291]}
  function move(t){
    pivot.rotation.y=.451*sin(2.58*t)
    tail.userData.anchor=[2.72+.55*cos(pivot.rotation.y),.72,-.55*sin(pivot.rotation.y)]
  }
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,0.296,0,Math.max(8.03/aspect,5.558)*Math.min(1,aspect),-0.565,0.31])
  }
  update()
  return {root,targets,view,update}
}
