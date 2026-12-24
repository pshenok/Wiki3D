import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const plumage=part('plumage',[.31,.068,.691]),flippers=part('flippers',[1.072,-.396,-.323])
  const beak=part('bill',[.063,1.603,1.086]),feet=part('feet',[.327,-2.327,.338])
  const midnight=0x1e283e,black=0x131929,blue=0x27344a,snow=0xfdfbf1,tangerine=0xff9333,gold=0xffc734
  // Profile vectors store the radius, height and fore-aft displacement.
  const profile=curve([[.008,-2.174,-.331],[.538,-1.947,-.201],[.896,-1.257,-.056],[.981,-.592,-.028],
    [.876,.249,.004],[.578,.991,.073],[.457,1.299,.142],[.463,1.647,.235],[.293,1.967,.201],[0,2.065,.181]])
  const body=(t,a,r=1)=>{
    const p=profile.getPoint(t)
    return [p.x*sin(a)*r,p.y,p.z+p.x*1.071*cos(a)*r]
  }
  sheet(plumage,75,82,(u,t)=>body(t,TAU*u),midnight,true)
  const edge=t=>1.423*(1-.113*t)-.523*t**4
  sheet(plumage,55,48,(u,v)=>body(.017+.623*v,(2*u-1)*edge(v),1.012),snow)
  for(let i=0;i<3;i++){
    sheet(plumage,55,13,(u,v)=>{
      const a=2*u-1,m=(i+v)/3
      return body(.618+m*(.099-.043*a*a),a*(.87-.21*m),1.023)
    },[0xffecaa,0xffd467,gold][i])
  }
  const wings=[]
  for(const s of [-1,1]){
    sheet(plumage,19,32,(u,v)=>{
      const a=1.632+.455*sin(PI*v)**.542*(2*u-1)+.51*(1-v)
      return body(.591+.258*v,s*a,1.027)
    },gold)
    sheet(plumage,16,14,(u,v)=>body(.732+.117*v,s*(1.627+.343*sin(PI*v)**.624*(2*u-1)+.186*(1-v)),1.044),tangerine)
    const eye=body(.793,s*.933,1.023)
    oval(plumage,eye,.065,0x070c13,19)
    oval(plumage,[eye[0]+s*.032,eye[1]+.022,eye[2]+.042],.017,0xf9ffff,10)
    const g=group(flippers,[s*.658,.674,.008])
    const wing=(u,v,q)=>{
      const w=.289*sin(PI*u)**.628
      return [s*(.557*u+.132*sin(PI*u)+.381*q*w*(1-v*v)),-2.217*u-.121*v*w,-.898*u*u+v*w]
    }
    for(const q of [-1,1])sheet(g,42,15,(u,v)=>wing(u,2*v-1,q),q===1?blue:snow)
    tube(g,points(36,u=>wing(u,1,0)),t=>.036*sin(PI*t)**.638,black,31)
    wings.push([g,s])
    tube(feet,[[s*.289,-1.826,-.163],[s*.302,-2.259,-.139]],.153,midnight,9,11)
    for(let i=-1;i<=1;i++){
      const toe=s*(.405+i*.244)
      const length=.633-.113*i*i
      tube(feet,[[s*.302,-2.259,-.139],[toe,-2.277,length]],t=>.074-.031*t,blue,11)
      tube(feet,[[toe,-2.277,length],[toe,-2.328,length+.114]],t=>.047*(1-t),black,6)
      if(i<1)sheet(feet,8,14,(u,v)=>[s*(.302+u*(.103+(i+v)*.244)),-2.281-.017*u,-.139+u*(.765-.113*(i+v)**2-.081*sin(PI*v))],0x44526a)
    }
  }
  sheet(plumage,22,11,(u,v)=>[(2*u-1)*.421*(1-v),-1.879-.411*v,-.484-.743*v],black)
  // Curved upper bill and a warm stripe on each side of the lower mandible.
  const bill=(u,a,k)=>[(.226*(1-u)+.014)*cos(a),1.697-.042*u-.179*u**3+k+.112*(1-u*u)*sin(a),.532+.913*u]
  sheet(beak,26,39,(v,u)=>bill(u,TAU*v,0),black,true)
  sheet(beak,23,37,(v,u)=>bill(.894*u,TAU*v,-.082),blue,true)
  for(const s of [-1,1])tube(beak,points(26,t=>bill(.731*t+.115,s<0?PI:0,-.106)),t=>.046*sin(PI*t)**.554,tangerine,25)
  for(const g of [beak,feet,plumage])batch(g)
  function update(t=0,id=''){
    for(const [g,s] of wings)g.rotation.z=s*(.067+.134*sin(1.491*t))
    flippers.userData.anchor=V([.455,-1.27,-.292]).applyEuler(wings[1][0].rotation).add(wings[1][0].position).toArray()
    root.rotation.y=id?0:.136*sin(.54*t)
  }
  const frames={plumage:[0,.322,.027,4.527,.568,.104],bill:[0,1.579,.671,1.846,1.063,.146],
    feet:[0,-2.137,.116,2.597,.52,.136],flippers:[.626,-.276,-.219,3.148,1.342,.14]}
  const view=id=>camera(frames[id]||[0,-.125,0,5.347,.765,.132])
  update()
  return {root,targets,update,view}
}
