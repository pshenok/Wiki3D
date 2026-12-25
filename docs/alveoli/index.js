import {scene,curve,points,TAU,V} from '../lib/organics.js'
import {redCell} from '../lib/red-cell.js'
import {ink} from '../lib/forms.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const airway=part('bronchiole',[-.477,1.784,.308]),sacs=part('sacs',[1.517,-.77,1.149])
  const network=part('capillaries',[-1.51,-1.247,.661]),gas=part('exchange',[.025,.034,1.782])
  const blush=0xf6afa6,rose=0xd9556e,pink=0xf18b93,cream=0xffd6b3
  const blue=0x427adb,lilac=0x985fa7,red=0xed253a
  const at=(p,a,b,r)=>[p[0]+r*sin(b)*cos(a),p[1]+r*cos(b),p[2]+r*sin(b)*sin(a)]
  const path=[[-.738,2.886,-.27],[-.515,2.192,-.224],[-.369,1.582,-.139],[.098,.428,-.212]]
  tube(airway,path,u=>.442-.145*u,pink,24,26)
  const throat=V(path[0]).sub(V(path[1])).normalize()
  oval(airway,path[0],[.371,.371,.029],0x8d3440,26).quaternion.setFromUnitVectors(V([0,0,1]),throat)
  const cluster=group(network),mesh=group(cluster),channels=[]
  const sizes=[
    [-.99,.296,-.568],[.64,.335,-.521],[-1.682,-.477,-.246],[-.481,-.658,-.853],[1.601,-.473,-.482],
    [.479,-1.728,-.435],[-1.513,-1.443,.408],[-.528,-1.698,.612],[.645,-1.361,.791],
    [1.692,-.54,.826],[-1.433,-.135,.811],[1.211,.473,.537]
  ]
  for(const [j,center] of sizes.entries()){
    const r=.688+.059*sin(4.07*j)
    oval(sacs,center,r,j%2?blush:pink,24)
    if(j<6)tube(airway,[path[3],center],.181,blush,12,12)
    for(let i=0;i<4;i++){
      const a=i*PI/4+.119*j
      rim(mesh,t=>at(center,a+.128*cos(4*t),t,r+.01),.024,[blue,lilac,red,red][i],46,6)
    }
    for(let i=0;i<3;i++){
      const b=(i+1)*PI/4
      rim(mesh,t=>at(center,t,b+.074*sin(8*t),r+.016),.028,[blue,lilac,red][i],63,6)
    }
  }
  for(const s of [-1,1]){
    const c=s===-1?blue:red
    const v=[[-.74+s*.563,2.838,-.267],[-.516+s*.536,2.189,-.219],[-.138+s*.68,1.392,-.083],[1.338*s,.437,.071],[1.886*s,-.433,.131],[1.427*s,-1.551,.198],[.069,-1.903,.324]]
    tube(cluster,v,u=>.095-.051*u,c,44,13)
    channels.push({line:curve(v),s,pos:oval(cluster,v[0],.109,s<0?0xb6daff:0xff8271,11)})
  }
  const center=[.078,-.116,1.038],r=.982
  const bowl=(a,t,r)=>[center[0]+r*cos(a)*sin(t),center[1]+r*sin(a)*sin(t),center[2]-r*cos(t)]
  sheet(sacs,67,31,(u,v)=>bowl(u*TAU,v*PI*.529,r),cream,true)
  rim(sacs,a=>bowl(a,PI*.529,r),.057,rose)
  for(let i=0;i<2;i++){
    const u=(i?.526:.016)*TAU
    tube(cluster,points(47,t=>bowl(u+t*PI,PI*.53,1.061)),.08,i?red:blue,53,9)
  }
  for(let i=0;i<17;i++){
    const a=TAU*i/17
    tube(sacs,points(13,t=>bowl(a,.511+1.14*t,r-.011)),.016,blush,12,6)
  }
  batch(mesh)
  // Follow a single path around one sac. Every cross-link meets a branch
  // at the same spherical coordinates, including on the far side.
  const closeup=group(network),web=group(closeup)
  closeup.name='one sac'
  oval(closeup,[0,0,0],1.42,blush,48)
  const surface=(u,i)=>{
    const a=PI*u,angle=TAU*i/10,b=angle+.09*sin(6*a+3*angle)
    return [-1.46*cos(a),1.46*sin(a)*sin(b),1.46*sin(a)*cos(b)]
  }
  const colors=[blue,lilac,red]
  for(let i=0;i<10;i++){
    for(const [j,color] of colors.entries()){
      tube(web,points(18,u=>surface((j+u)/3,i)),i===0?.075:.042,color,24,10)
    }
    for(let k=1;k<=5;k++){
      tube(web,points(8,u=>surface((k+.18*sin(PI*u)*cos(i+k))/6,i+u)),.027,colors[Math.floor(k/2)],10,7)
    }
  }
  const white=ink(0xffffff)
  for(const side of [-1,1]){
    const color=side<0?blue:red
    tube(web,[[1.46*side,0,0],[2.45*side,0,0]],u=>.096+.06*u,color,14,18)
    oval(web,[1.46*side,0,0],.104,color)
    oval(web,[2.45*side,0,0],[.015,.156,.156],color,20)
    for(const sign of [-1,1]){
      tube(web,[[1.84*side-.12,sign*.113,.12],[1.84*side+.06,0,.15]],.031,white,4)
    }
  }
  batch(web)
  const tracer=oval(closeup,[0,0,0],.119,white,20)
  tracer.name='blood flow'
  batch(airway)
  batch(sacs)
  const overview=group(gas),dots=[]
  for(let i=0;i<16;i++){
    const into=i<8
    dots.push({m:oval(overview,[0,0,0],.079,into?0x22cad5:0xeb9224,11),into,i})
  }
  // Enlarge one shared wall in section so both paths stay visible when paused.
  const detail=group(gas),blood=group(detail)
  detail.name='section'
  blood.name='blood'
  const arch=(a,d)=>[1.98*cos(a),.055+1.59*sin(a)*cos(d),-1.12*sin(a)*sin(d)]
  sheet(detail,52,22,(u,v)=>arch(PI*u,PI*v/2),cream)
  tube(detail,points(52,u=>arch(PI*u,0)),.061,pink,52)
  sheet(detail,4,32,(u,v)=>[6.2*(.5-u),-.67+.62*cos(PI*v),-.62*sin(PI*v)],0xa63752)
  for(const y of [-.05,-1.29])tube(detail,[[-1.98,y,0],[1.98,y,0]],.05,rose)
  tube(detail,[[-2.04,.055,0],[2.04,.055,0]],.061,pink)
  // Cells wrap out of sight behind the two intact ends of the vessel.
  for(const side of [-1,1]){
    sheet(detail,2,32,(u,v)=>[side*(1.98+1.12*(side>0?u:1-u)),-.67+.62*cos(PI*v),.62*sin(PI*v)],rose)
    tube(detail,points(32,u=>[side*1.98,-.67+.62*cos(PI*u),.62*sin(PI*u)]),.044,pink,32)
  }
  for(let i=0;i<5;i++){
    const cell=sheet(blood,28,18,(u,v)=>redCell(PI*v,-TAU*u),0xcf2235,true)
    cell.scale.setScalar(.96)
    cell.rotation.set(.54+.22*sin(i*3),.34*cos(i*4),0)
  }
  const paths=[[-.82,-1,0x006576,0x22cad5,'oxygen'],[.82,1,0x924000,0xeb9224,'carbon dioxide']]
  const markers=paths.map(([x,d,c,tint,name])=>{
    const arrow=group(detail,[x,0,.54]),line=ink(c)
    arrow.rotation.z=d<0?PI:0
    tube(arrow,[[0,-.78,0],[0,.57,0]],.061,line,2)
    tube(arrow,[[0,.52,0],[0,.91,0]],u=>.209*(1-u),line,2,20)
    const bead=oval(arrow,[0,0,.13],.135,tint,18)
    bead.name=name
    return bead
  })
  function update(t=0,id=''){
    show(id)
    closeup.visible=id==='capillaries'
    cluster.visible=!closeup.visible
    detail.visible=id==='exchange'
    overview.visible=!detail.visible
    if(detail.visible){
      gas.scale.setScalar(1)
      for(const bead of markers)bead.position.y=-.74+1.48*((t/3+.125)%1)
      blood.children.forEach((cell,i)=>{
        const x=5.2*((i/5+.1+t/12)%1-.5)
        cell.position.set(x,-.67,0)
      })
      return
    }
    const q=1+.037*sin(t*1.874)
    for(const g of [network,gas,sacs])g.scale.setScalar(q)
    if(closeup.visible){
      // Nine positions, with the fifth at the center of the front branch.
      const u=(t/3.375+1/18)%1
      tracer.position.set(...surface(u,0))
      tracer.position.multiplyScalar(1.58/1.46)
      return
    }
    for(const {m,into,i} of dots){
      const s=(i*.276+t*.479)%1,v=into?s:1-s
      const a=(into?1.41:.42)*PI+.392*sin(i*2.45)
      m.position.set(center[0]+(.095+v*1.006)*cos(a),center[1]+(.095+v*1.006)*sin(a),1.219+.564*(1-v))
      m.scale.setScalar(.077*sin(PI*s)**.44)
    }
    channels.forEach(({line,s,pos})=>pos.position.copy(line.getPointAt(s===-1?(t*.374)%1:1-(t*.374)%1)))
  }
  const frames={bronchiole:[-.227,1.105,-.186,5.492,.306,.519],sacs:[0,-.55,0,6.322,.351,.206]}
  function view(id,aspect=1){
    const width=Math.max(1,aspect)
    if(id==='capillaries')return camera([0,0,0,Math.max(3.64,5.63/width),0,.08])
    if(id==='exchange')return camera([0,.18,0,Math.max(3.58,7.08/width),0,0])
    return camera(frames[id]||[-.01,.295,.103,6.935,-.289,.298])
  }
  update()
  return {root,targets,update,view,interval:.375}
}
