import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const armor=part('scutes',[.317,.612,-.716]),tail=part('tail',[.713,.228,-3.449])
  const eyes=part('eyes',[.349,.512,1.941]),head=part('jaws',[.278,.171,3.113])
  const olive=0x738e40,green=0x546e3d,dark=0x304c37,black=0x191e1b,mustard=0xc2a04a,sand=0xf7d585,tooth=0xffeed5
  const body=group()
  // Parametric back with paired rows of raised scutes over the trunk.
  const radius=t=>.433+.497*sin(PI*t)**.833
  const trunk=(a,t,r=1)=>[r*radius(t)*sin(a),.66*r*radius(t)*cos(a),-2.213+3.811*t]
  sheet(body,49,48,(u,t)=>trunk(TAU*u,t),olive,true)
  sheet(body,25,32,(u,t)=>trunk(PI+(u-.5)*2.381,t,1.009),sand)
  for(let j=0;j<14;j++)for(let k=-3;k<=3;k++){
    const point=(u,v)=>{
      const t=(j+.034+.93*v)/14,a=.334*(k+(u-.5)*.928)
      const p=trunk(a,t,1.009+.076*sin(PI*u)*sin(PI*v))
      p[1]+=.063*sin(PI*u)**4*sin(PI*v)
      return p
    }
    sheet(armor,7,6,point,(j+k)%3?green:dark)
  }
  const caudal=group(tail,[0,0,-1.996])
  const at=(a,t,r=1)=>{
    const k=(1-t)**.72
    return [1.459*t*t+.556*r*k*sin(a),.413*r*k*cos(a),-3.347*t]
  }
  sheet(caudal,32,47,(u,t)=>at(TAU*u,t),olive,true)
  for(let j=0;j<17;j++){
    const t=j/17
    rim(caudal,a=>at(a,t),.023*(1-t),green,27,5)
    for(const s of [-1,1]){
      const q=at(s*.65*(1-t)**2,t)
      tube(caudal,[q,[q[0]+.053*s,q[1]+.327*(1-t),q[2]-.188]],u=>.099*(1-u)*(1-t),dark,8,5)
    }
  }
  for(const s of [-1,1]){
    for(const back of [true,false]){
      const z=back?-1.396:.842,k=back?1:-1
      const p=[s*1.201,-.56,z-.18*k]
      tube(body,[[s*.466,-.128,z],[s*1.048,-.037,z+.355*k],p],t=>.229-.119*t,green,17,12)
      oval(body,p,[.237,.096,.256],olive,14)
      const n=back?4:5
      for(let i=0;i<n;i++){
        const a=(i-(n-1)/2)*.479
        const tip=[p[0]+s*.421*sin(a),-.617,p[2]+.433*cos(a)]
        tube(body,[p,tip],t=>.072-.047*t,green,6)
        if(i<3)tube(body,[tip,[tip[0]+s*.063*sin(a),-.647,tip[2]+.092*cos(a)]],t=>.039*(1-t),black,5)
      }
    }
  }
  oval(head,[0,.063,1.65],[.599,.434,.884],olive,25)
  const chin=group(head,[0,.03,1.547])
  const snout=(a,t,r=1)=>{
    const w=(.497-.372*t+.103*cos(2.49*PI*t)**2)*Math.sqrt(1-t**12)
    return [r*w*cos(a),.168+.215*r*(1-.411*t)*sin(a)*Math.sqrt(1-t**22),1.624+2.109*t]
  }
  sheet(head,37,46,(u,t)=>snout(TAU*u,t),olive,true)
  sheet(chin,37,46,(u,t)=>{
    const [x,y,z]=snout(TAU*u,t,.936)
    return [x,-.168+.654*(y-.168),z-1.547]
  },sand,true)
  for(const s of [-1,1]){
    oval(eyes,[s*.359,.411,1.935],[.236,.207,.279],green,17)
    oval(eyes,[s*.412,.493,2.064],[.145,.136,.147],0xffbe2e,17)
    oval(eyes,[s*.47,.531,2.183],[.041,.107,.036],black,12).rotation.y=.488*s
    oval(eyes,[s*.466,.579,2.202],.021,0xffffff,8)
    oval(head,[s*.119,.27,3.447],[.084,.068,.125],green,11)
    oval(head,[s*.135,.316,3.49],[.041,.032,.061],black,9)
    for(let j=1;j<15;j++){
      const t=.172+.057*j
      for(const down of [false,true]){
        const [x,y,z]=snout(s<0?PI:0,t-(down?.029:0),down?.943:.997)
        const h=j===9?.231:.124+.046*cos(2.923*j)
        const base=[x,down?-.141:.113,down?z-1.547:z]
        tube(down?chin:head,[base,[x*1.024,base[1]+(down?h:-h),base[2]-.026]],u=>.047*(1-u),tooth,5,7)
      }
    }
  }
  for(const g of [caudal,armor,body,chin,head,eyes])batch(g)
  function update(t=0,id=''){
    caudal.rotation.y=.189*sin(t*1.349)
    chin.rotation.x=.084+.064*sin(t*1.228)
    tail.userData.anchor=V([.462,.221,-1.642]).applyEuler(caudal.rotation).add(caudal.position).toArray()
  }
  const frames={scutes:[0,.164,-.267,4.772,1.185,1.116],tail:[.63,.02,-3.587,4.559,1.161,.646],
    eyes:[0,.423,1.97,1.777,.376,.456],jaws:[0,.099,2.658,2.841,1.188,.181]}
  const view=(id,aspect=1)=>camera(frames[id]||[.456,.037,-.824,10.297/Math.max(1,Math.min(1.669,aspect)),.89,.606])
  update()
  return {root,targets,update,view}
}
