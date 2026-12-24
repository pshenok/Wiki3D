import {scene,curve,points,TAU,V} from '../lib/organics.js'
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
  const channels=[]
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
      rim(network,t=>at(center,a+.128*cos(4*t),t,r+.01),.024,[blue,lilac,red,red][i],46,6)
    }
    for(let i=0;i<3;i++){
      const b=(i+1)*PI/4
      rim(network,t=>at(center,t,b+.074*sin(8*t),r+.016),.028,[blue,lilac,red][i],63,6)
    }
  }
  for(const s of [-1,1]){
    const c=s===-1?blue:red
    const v=[[-.74+s*.563,2.838,-.267],[-.516+s*.536,2.189,-.219],[-.138+s*.68,1.392,-.083],[1.338*s,.437,.071],[1.886*s,-.433,.131],[1.427*s,-1.551,.198],[.069,-1.903,.324]]
    tube(network,v,u=>.095-.051*u,c,44,13)
    channels.push({line:curve(v),s,pos:oval(network,v[0],.109,s<0?0xb6daff:0xff8271,11)})
  }
  const center=[.078,-.116,1.038],r=.982
  const bowl=(a,t,r)=>[center[0]+r*cos(a)*sin(t),center[1]+r*sin(a)*sin(t),center[2]-r*cos(t)]
  sheet(sacs,67,31,(u,v)=>bowl(u*TAU,v*PI*.529,r),cream,true)
  rim(sacs,a=>bowl(a,PI*.529,r),.057,rose)
  for(let i=0;i<2;i++){
    const u=(i?.526:.016)*TAU
    tube(network,points(47,t=>bowl(u+t*PI,PI*.53,1.061)),.08,i?red:blue,53,9)
  }
  for(let i=0;i<17;i++){
    const a=TAU*i/17
    tube(sacs,points(13,t=>bowl(a,.511+1.14*t,r-.011)),.016,blush,12,6)
  }
  batch(airway)
  batch(sacs)
  const dots=[]
  for(let i=0;i<16;i++){
    const into=i<8
    dots.push({m:oval(gas,[0,0,0],.079,into?0x22cad5:0xeb9224,11),into,i})
  }
  function update(t=0,id=''){
    show(id,id==='exchange'?['sacs','capillaries']:[])
    const q=1+.037*sin(t*1.874)
    for(const g of [network,gas,sacs])g.scale.setScalar(q)
    for(const {m,into,i} of dots){
      const s=(i*.276+t*.479)%1,v=into?s:1-s
      const a=(into?1.41:.42)*PI+.392*sin(i*2.45)
      m.position.set(center[0]+(.095+v*1.006)*cos(a),center[1]+(.095+v*1.006)*sin(a),1.219+.564*(1-v))
      m.scale.setScalar(.077*sin(PI*s)**.44)
    }
    channels.forEach(({line,s,pos})=>pos.position.copy(line.getPointAt(s===-1?(t*.374)%1:1-(t*.374)%1)))
  }
  const frames={bronchiole:[-.227,1.105,-.186,5.492,.306,.519],sacs:[0,-.55,0,6.322,.351,.206],
    capillaries:[0,.116,0,6.931,-.287,.426],exchange:[.071,-.116,1.176,3.442,.198,-.088]}
  const view=id=>camera(frames[id]||[-.01,.295,.103,6.935,-.289,.298])
  update()
  return {root,targets,update,view}
}
