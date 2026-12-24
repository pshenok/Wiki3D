import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const surface=part('epidermis',[-1.872,1.172,1.086]),dermis=part('dermis',[1.972,.212,.964])
  const fat=part('fat',[-1.571,-1.453,.933]),glands=part('sweat',[.908,-.531,1.051]),hair=part('hair',[-.833,.79,.864])
  const umber=0x78361f,gold=0xeeb63a,cream=0xffd496,peach=0xffb278,pink=0xdb7773
  const layer=(x,z)=>.902+.119*sin(9.55*x+.58*cos(4*z))+.061*sin(z*8.41)
  const crest=(x,z)=>1.352+.034*sin(x*2.933+5.491*z)
  const flat=(y)=>()=>y
  const block=(parent,bottom,top,edge,cap,n)=>{
    const across=t=>4.728*(t-.5),deep=t=>2.278*(t-.5)
    for(const s of [0,1]){
      const yface=s?top:bottom
      sheet(parent,n*2,n,(a,b)=>[across(a),yface(across(a),deep(b)),deep(b)],cap)
      const at=(x,z,j)=>[x,(1-j)*bottom(x,z)+j*top(x,z),z]
      sheet(parent,n*2,6,(a,b)=>at(across(a),deep(s),b),edge)
      sheet(parent,n,4,(a,b)=>at(across(s),deep(a),b),edge)
    }
  }
  block(surface,layer,crest,0xb95449,0xe39a58,42)
  for(let j=0;j<5;j++){
    const path=points(85,t=>{
      const x=4.726*(t-.5)
      return [x,1.288-j*.036+.023*sin(3*x),1.148]
    })
    tube(surface,path,.017,j%2?peach:0xf5a26c,85,5)
  }
  block(dermis,flat(-.931),layer,0xed9690,0xffb5a8,43)
  block(fat,flat(-1.819),flat(-.931),0xe9a22c,cream,16)
  for(let i=0;i<11;i++)for(let j=0;j<5;j++)for(const y of [-1.575,-1.163]){
    const x=(i-5)*.431+.055*sin(j*7.05+y*8)
    const z=(j-2)*.469+.062*cos(i*2+y)
    oval(fat,[x,y,z],[.244,.274,.289],i%2?gold:0xffcb42,10)
  }
  for(const s of [-1,1]){
    const c=s===1?0xc93234:0x3e72aa
    const trunk=points(31,t=>[(t-.5)*4.731,-.67+.153*s+.057*cos(8.561*t),1.174+.033*s])
    tube(dermis,trunk,.054,c,34,8)
    for(const x of [-1.999,-.235,1.864]){
      const y=-.641+.154*s
      const line=[[x+.164*s,y,1.19],[x+.079*s,-.027,1.201],[x+.111*s,.443,1.196],[x+.056*s,.742,1.194],[x,.781,1.196]]
      tube(dermis,line,t=>.035-.017*t,c,35,6)
    }
  }
  for(let i=0;i<16;i++){
    const x=.638*cos(i*2.39)+.82,y=.505*Math.cos(7.113*i)-.045
    tube(dermis,points(13,t=>[x+.316*t,y+.153*sin(PI*t*2+i),1.16]),.012,0xf8b89d,14,5)
  }
  // Surface follicle wall and shaft in the front section.
  const route=[[-1.357,-.668,1.172],[-1.27,-.364,1.184],[-.839,.871,1.133],[-.736,1.319,1.034],[-.359,2.379,.742]]
  tube(hair,route.slice(0,4),t=>.216-.114*t,0xb85b45,31,17)
  oval(hair,route[0],[.256,.298,.238],0x994943,20)
  tube(hair,route.map(([x,y,z])=>[x,y,z+.147]),t=>.079-.047*t,0x411c17,31,14)
  for(let j=0;j<7;j++)oval(hair,[-1.284+.108*cos(j*2.4),.359+.169*sin(j*2.4),1.26],.135,0xffbb72,12)
  for(let j=0;j<3;j++){
    const x=j*1.144-1.359
    tube(hair,[[x,1.261,-.379],[x+.068,1.694,-.416],[x+.257,1.895,-.469]],t=>.038-.017*t,umber,17,7)
  }
  const teal=0x208f9d
  const coil=points(118,t=>[.894+.366*cos(6*TAU*t),-.569+.594*t,.994+.338*sin(6*TAU*t)])
  tube(glands,coil,.076,teal,120,9)
  const duct=[coil.at(-1),[1.113,.185,1.182],[.986,.394,1.189],[.971,.797,1.213],[.782,1.155,1.173],[.856,1.351,.972]]
  tube(glands,duct,.067,0x45bdc8,43,12)
  rim(glands,a=>[.856+.086*cos(a),1.364,.965+.096*sin(a)],.021,teal)
  for(const g of [surface,dermis,fat,hair,glands])batch(g)
  const drop=oval(glands,[.852,1.447,.974],[.123,.154,.147],0x8becfa,18)
  const path=curve(duct)
  const pulse=oval(glands,duct[0],.081,0xc6fff7,10)
  function update(t=0,id=''){
    show(id,id==='sweat'?['epidermis']:[])
    const f=(t*.343)%1
    drop.scale.set(.145*f,.211*f,.145*f)
    drop.position.y=1.364+.128*f
    pulse.position.copy(path.getPointAt(f))
    root.rotation.y=.093*sin(.786*t)
  }
  const frames={epidermis:[0,1.178,0,5.96,.273,.159],dermis:[0,.05,0,6.425,.658,.463],
    fat:[0,-1.324,0,6.283,.49,.404],hair:[-.778,.732,.548,4.372,-.426,.053],sweat:[.887,.491,1.052,3.235,.265,.133]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.205,0,7.154/Math.min(1.051,Math.max(1,aspect)),.479,.278])
  update()
  return {root,targets,update,view}
}
