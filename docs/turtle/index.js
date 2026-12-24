import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const shield=part('carapace',[-.764,.637,.571]),belly=part('plastron',[.714,-.44,-.331])
  const head=part('head',[.341,.306,2.628]),front=part('front',[-2.351,.071,.711])
  const rear=part('rear',[.969,-.176,-2.148])
  const moss=0x68823d,deep=0x275745,olive=0x8a943a,umber=0x67462c,ochre=0xffbe50
  const pale=0xffdc81,cream=0xffedb0,black=0x181721,aqua=0x4ea677
  // Map curved quadrilateral scutes onto the upper shell.
  const shieldPoint=(u,v,lift=0)=>{
    const x=u*Math.sqrt(1-v*v*.5),z=v*Math.sqrt(1-u*u*.5)
    const r=x*x+z*z
    return [1.557*x*(1+.133*z),.146+.746*Math.sqrt(Math.max(0,1-r))+lift,1.971*z]
  }
  const plate=(x1,x2,z1,z2,color)=>{
    const patch=(t,v)=>{
      const x=x1+t*(x2-x1),z=z1+v*(z2-z1)
      return shieldPoint(x,z,.041*sin(PI*t)*sin(PI*v)+.011)
    }
    sheet(shield,14,13,patch,color)
    for(const k of [0,1]){
      tube(shield,points(18,t=>patch(k,t)),.014,ochre,19,5)
      tube(shield,points(18,t=>patch(t,k)),.014,ochre,19,5)
    }
    for(let i=0;i<7;i++){
      const a=i*TAU/7
      const line=points(12,t=>patch(.5+.444*t*cos(a),.5+.444*t*sin(a)))
      tube(shield,line,u=>.014-.012*u,umber,13,5)
    }
  }
  sheet(shield,51,51,(t,v)=>shieldPoint(t*2-1,v*2-1),umber)
  for(let j=0;j<5;j++)plate(-.31,.31,-.886+.354*j,-.886+.354*(j+1),j%2?olive:0x957038)
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)plate(s*.31,s*.911,-.886+.4425*j,-.886+.4425*(j+1),j%2?0x987637:olive)
    for(let j=0;j<9;j++)plate(s*.911,s,-1+j*2/9,-1+(j+1)*2/9,j%2?moss:0x8c6933)
    for(let j=0;j<3;j++)plate(-.911+j*1.822/3,-.911+(j+1)*1.822/3,s*(s>0?.884:.886),s,j%2?olive:0x8c6836)
  }
  rim(shield,a=>[1.557*sin(a)*(1+.133*cos(a)),.147,1.971*cos(a)],.062,pale)
  // Lower shell and the seams between abdominal scutes.
  const underside=(a,b)=>[1.531*sin(a)*(1+.127*cos(a))*sin(b),.12-.651*cos(b),1.946*cos(a)*sin(b)]
  sheet(belly,63,23,(u,v)=>underside(u*TAU,v*.5*PI),cream,true)
  for(let j=-2;j<=2;j++){
    const z=j*.589
    const line=points(28,t=>{
      const u=.669*(2*t-1),v=z-.099*Math.abs(u)
      const q=Math.sqrt(1-u*u-(v/1.946)**2)
      return [1.531*(1+.127*v/1.946)*u,.12-.657*q,v]
    })
    tube(belly,line,.024,ochre,27,5)
  }
  tube(belly,points(34,t=>underside(0,2.589*(t-.5))),.026,ochre,33,6)
  const paddles=[]
  for(const s of [-1,1]){
    for(const hind of [false,true]){
      const g=group(hind?rear:front,hind?[s*.612,-.122,-1.012]:[s*1.017,-.059,.866])
      paddles.push({g,s,hind})
      const flap=(t,v,q)=>{
        const d=sin(PI*t)**.657,w=(hind?.483:.559)*d
        const x=hind?.992*t+v*w:2.712*t
        const y=.137*q*d*(1-v*v)+.09*sin(PI*t)-.094*t-.043*v*v
        const z=hind?-1.406*t:.57*sin(2.835*t)-1.026*t*t+w*v
        return [s*x,y,z]
      }
      sheet(g,34,18,(u,v)=>flap(u,v*2-1,1),aqua)
      sheet(g,34,18,(u,v)=>flap(u,v*2-1,-1),pale)
      for(let i=1;i<8;i++){
        for(const k of [-1,0,1]){
          const t=.124*i
          const panel=(u,v)=>flap(t+(u-.5)*.114,(k+v-.5)*.631,1.144)
          sheet(g,5,5,panel,i%3?deep:moss)
        }
      }
      for(const q of [-1,1])tube(g,points(34,u=>flap(u,q,0)),.028,pale,33,5)
      batch(g)
    }
    const eye=group(head,[s*.409,.163,2.474])
    oval(eye,[0,0,0],[.129,.136,.151],umber,19)
    oval(eye,[s*.05,0,.047],[.11,.111,.113],black,18)
    oval(eye,[s*.126,.051,.089],.028,0xffffff,9)
    oval(head,[s*.124,.156,2.955],[.041,.033,.027],umber,9)
  }
  tube(head,[[0,-.072,1.042],[0,-.103,1.684],[0,.027,2.329]],t=>.347+.078*t,0x91b15a,28,17)
  oval(head,[0,.096,2.415],[.502,.421,.564],0xb2c357,31)
  oval(head,[0,-.115,2.624],[.414,.21,.395],cream,23)
  tube(head,[[-.381,-.061,2.702],[0,-.109,3.026],[.381,-.061,2.702]],.023,umber,23,7)
  for(let i=0;i<66;i++){
    const a=i*2.398,b=Math.acos(i/66)
    const p=[.487*sin(a)*sin(b),.096+.412*cos(b),2.415+.556*cos(a)*sin(b)]
    if(p[1]>.249||p[2]<2.177)oval(head,p,.058+.018*sin(i*7.23),deep,9)
  }
  for(const g of [head,shield,belly])batch(g)
  function update(t=0,id=''){
    show(id,id==='rear'?['plastron']:[])
    for(const {g,s,hind}of paddles)g.rotation.z=s*(hind?.081*sin(t*1.89+.416):.476*sin(t*1.89))
    root.rotation.z=.065*sin(t*1.89+.307)
    const side=paddles[0].g
    front.userData.anchor=V([-1.753,.091,.069]).applyEuler(side.rotation).add(side.position).toArray()
  }
  const frames={carapace:[0,.339,0,4.817,.396,1.048],plastron:[0,-.187,0,4.743,.207,-1.196],head:[0,.117,2.194,2.383,.537,.415],
    rear:[0,-.166,-1.416,4.485,.163,-.983],front:[0,0,.631,8.98,.211,.897]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.055,.163,9.31/Math.min(1.276,Math.max(1,aspect)),.688,.776])
  update()
  return {root,targets,update,view}
}
