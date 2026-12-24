import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const ear=part('ears',[1.388,.943,.809]),trunk=part('trunk',[.069,-.59,2.669])
  const tusks=part('tusks',[.746,-.278,2.704]),feet=part('feet',[.679,-1.643,1.147])
  const hide=0x8195ac,light=0x9eafbf,shadow=0x59697e,ink=0x232433,pink=0xb2949e,ivory=0xffedc7
  const torso=group()
  oval(torso,[0,.294,-.386],[1.125,1.184,1.855],hide,39)
  oval(torso,[0,.865,1.37],[.908,1.049,.942],hide,36)
  oval(torso,[0,1.408,1.495],[.684,.566,.661],hide,29)
  tube(torso,[[0,.724,-2.091],[.044,-.149,-2.301],[-.231,-1.004,-2.342]],t=>.081-.053*t,shadow,21)
  oval(torso,[-.232,-1.037,-2.34],[.106,.232,.093],ink,13).rotation.z=-.339
  const flaps=[]
  for(const s of [-1,1]){
    const flap=group(ear,[s*.512,.838,1.369])
    const edge=curve([[.023,.724,.015],[.495,1.084,-.079],[1.373,.907,-.43],[1.663,.323,-.653],
      [1.479,-.396,-.713],[1.049,-.973,-.631],[.589,-1.204,-.341],[.155,-.608,-.053]])
    const at=(t,u,d=0)=>{
      const p=edge.getPoint(t)
      return [s*(p.x*u),(.724-1.332*t)*(1-u)+u*p.y,p.z*u-.156*sin(PI*u)*sin(t*PI)+.052*sin(18*t)*u+d]
    }
    sheet(flap,48,24,(t,u)=>at(t,u),0x75859d)
    sheet(flap,46,21,(t,u)=>at(.053+.877*t,.074+.808*u,.009),0x8e8394)
    tube(flap,points(48,t=>at(t,1)),t=>.041+.023*sin(PI*t),hide,49)
    for(let j=0;j<7;j++){
      const k=.098+.126*j
      tube(flap,points(14,u=>at(k+.042*sin(4*u),.924*u,.019)),t=>.018*(1-t),pink,14,5)
    }
    flaps.push([flap,s])
    batch(flap)
    const x=s*.621
    for(const z of [-1.253,.709]){
      const footZ=z+(z<0?-.103:.149)
      const limb=curve([[x,.457,z],[x,-.274,z],[x,-.97,z+(z<0?-.139:.054)],[x,-1.719,footZ]])
      tube(feet,limb,t=>.37+.136*cos(PI*t)+.123*t**4,hide,26,21)
      oval(feet,[x,-1.759,footZ],[.391,.194,.408],hide,22)
      for(let j=0;j<(z<0?3:4);j++){
        const a=.57*(j-(z<0?1:1.5))
        oval(feet,[x+.335*sin(a),-1.81,footZ+.347*cos(a)],[.119,.11,.073],light,11).rotation.y=a
      }
      for(const t of [.697,.728,.77]){
        const p=limb.getPointAt(t),normal=limb.getTangentAt(t),w=.37+.136*cos(PI*t)+.123*t**4
        const q=normal.clone().cross(V([1,0,0])).normalize()
        rim(feet,a=>p.clone().addScaledVector(V([1,0,0]),w*sin(a)).addScaledVector(q,w*cos(a)).toArray(),.009,shadow,33,5)
      }
    }
    const p=[.624*s,.977,2.023]
    oval(torso,p,[.127,.099,.124],shadow,17)
    oval(torso,[p[0]+.024*s,p[1],p[2]+.058],.079,ink,15)
    oval(torso,[p[0]+.063*s,p[1]+.031,p[2]+.111],.021,0xf9ffff,8)
    tube(torso,[[s*.457,1.127,2.162],[s*.637,1.109,2.036],[s*.758,1.088,1.874]],t=>.036*sin(PI*t),hide,13)
    const start=[.43*s,.283,1.954]
    oval(tusks,start,[.238,.244,.277],hide,19)
    tube(tusks,[start,[.542*s,-.104,2.364],[.754*s,-.209,2.904],[.848*s,.047,3.382]],t=>.158*(1-t)**.628,ivory,39,17)
  }
  const nose=curve([[0,1.434,1.854],[0,.754,2.178],[0,.089,2.345],[.012,-.683,2.412],
    [.037,-1.139,2.683],[.151,-1.152,3.098],[.27,-.768,3.267]])
  const width=t=>.45-.52*t+.189*t**2
  tube(trunk,nose,t=>width(t)*(1+.034*sin(PI*56*t)),hide,154,19)
  for(let i=0;i<27;i++){
    const t=.107+.032*i,p=nose.getPointAt(t),normal=nose.getTangentAt(t)
    const z=normal.clone().cross(V([1,0,0])).normalize(),x=z.clone().cross(normal)
    tube(trunk,points(16,u=>{
      const a=PI*(u-.5)
      return p.clone().addScaledVector(x,width(t)*sin(a)).addScaledVector(z,width(t)*cos(a)).toArray()
    }),u=>.014*sin(PI*u),shadow,16,5)
  }
  for(const s of [-1,1]){
    oval(trunk,[.271+s*.049,-.766,3.261],[.031,.016,.047],ink,11)
    oval(trunk,[.271,-.757,3.26+s*.106],[.051,.07,.031],hide,11)
  }
  for(const g of [trunk,tusks,feet,torso])batch(g)
  function update(t=0,id=''){
    for(const [g,s] of flaps)g.rotation.y=s*(.13+.211*sin(t*1.549))
    root.rotation.y=id?0:.115*sin(.469*t)
  }
  const frames={ears:[.529,.742,.778,4.316,.281,.15],trunk:[0,.134,2.684,3.899,.522,.083],
    tusks:[.117,.055,2.494,2.967,1.1,.338],feet:[.474,-1.423,.076,3.899,1.165,-.078]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,-.008,.388,6.847/Math.max(1,Math.min(1.179,aspect)),.694,.153])
  update()
  return {root,targets,update,view}
}
