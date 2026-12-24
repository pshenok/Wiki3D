import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const quills=part('quills',[.71,1.179,-.454]),nose=part('snout',[.048,-.347,2.119])
  const ears=part('ears',[.612,.59,1.009]),feet=part('feet',[.603,-.976,.929])
  const cocoa=0x542a26,chestnut=0x905538,tan=0xc9905c,cream=0xffdcaa,tip=0xffefce,pink=0xee9e83,black=0x241821
  const body=group()
  oval(body,[0,-.094,-.337],[1.083,1.022,1.66],tan,36)
  oval(body,[0,-.441,-.041],[1.021,.61,1.41],cream,31)
  oval(nose,[0,.042,1.041],[.745,.706,.768],cream,31)
  const cheek=(a,t)=>{
    const r=.662-.562*t
    return [r*cos(a),.039-.503*t+.861*r*sin(a),1.129+1.113*t]
  }
  sheet(nose,36,18,(u,v)=>cheek(u*TAU,v),0xe6b282,true)
  oval(nose,[0,-.416,2.261],[.174,.143,.134],black,19)
  oval(nose,[.071,-.339,2.335],.039,0xc1a295,10)
  // A golden-angle distribution keeps the spines evenly spread over the
  // rounded back. Each spine has dark and light bands and a tapered tip.
  for(let i=0;i<861;i++){
    const a=i*2.399963,v=1.254*i/861-.254,u=Math.sqrt(1-v*v)
    const x=cos(a)*u,z=sin(a)*u
    if(z>.693&&v<.524)continue
    const p=V([1.062*x,-.094+1.019*v,-.337+1.652*z])
    const d=V([x+.078*sin(6*i),.319+v,z*.61-.543+.076*sin(i*4)]).normalize()
    const length=.293+.241*sin(i*5.874)**2
    const w=.044+.019*cos(8.134*i)**2
    const b=d.clone().cross(V([0,1,0])).normalize(),n=d.clone().cross(b)
    const at=(u,v)=>p.clone().addScaledVector(d,v*length).addScaledVector(b,w*(1-v)*sin(TAU*u)).addScaledVector(n,w*(1-v)*cos(TAU*u)).toArray()
    for(const [a,k,c]of [[0,.187,i%4?cocoa:tan],[.187,.395,i%5?tan:tip],[.395,.727,i%3?cocoa:chestnut],[.727,1,tip]])sheet(quills,5,1,(u,t)=>at(u,a+t*(k-a)),c,true)
  }
  for(const s of [-1,1]){
    oval(ears,[.589*s,.534,1.03],[.249,.305,.132],chestnut,19).rotation.y=.432*s
    oval(ears,[.609*s,.559,1.11],[.177,.225,.081],pink,17).rotation.y=.432*s
    oval(nose,[s*.46,.167,1.606],[.143,.146,.117],cocoa,17)
    oval(nose,[s*.475,.18,1.643],.112,black,16)
    oval(nose,[s*.516,.223,1.719],.029,0xffffff,9)
    for(let j=0;j<5;j++){
      tube(nose,[[s*.176,-.311+j*.016,2.067],[s*.384,-.332+j*.051,2.099],[s*(.783+.141*sin(j*4)),-.536+j*.124,1.931]],t=>.012*(1-t),cocoa,12,5)
    }
    for(const z of [-1.044,.673]){
      const x=s*.561
      oval(feet,[x,-.829,z],[.218,.32,.229],chestnut,17)
      oval(feet,[x,-1.098,z+.104],[.203,.118,.283],0xa86452,14)
      for(let j=-2;j<=2;j++){
        const q=x+j*.073
        oval(feet,[q,-1.133,z+.325-.023*j*j],[.048,.063,.138],pink,11)
        tube(feet,[[q,-1.113,z+.413-.023*j*j],[q,-1.155,z+.51-.023*j*j]],t=>.034*(1-t),cocoa,6)
      }
    }
  }
  for(const g of [quills,nose,ears,feet,body])batch(g)
  function update(t=0,id=''){
    nose.rotation.x=.022*sin(t*5.885)
    root.rotation.y=id?0:.119*sin(.585*t)
  }
  const frames={quills:[0,.413,-.622,3.907,1.016,.761],snout:[0,-.069,1.648,2.482,.48,.149],
    ears:[.262,.407,1.164,2.236,.311,.35],feet:[.192,-.972,.021,3.499,.862,-.59]}
  const view=id=>camera(frames[id]||[0,.08,-.061,5.782,.93,.287])
  update()
  return {root,targets,update,view}
}
