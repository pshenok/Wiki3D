import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const folds=part('pleats',[.14,4.54,.584]),spines=part('spines',[-1.675,2.84,.432])
  const arms=part('arms',[1.696,3.95,0]),blooms=part('blooms',[-.21,5.927,.32])
  function column(g,x,start,end,r,n){
    const f=(a,t,d=0)=>{
      const h=t*(end-start),cap=Math.max(0,h-(end-start-r))/r
      const radius=(r*(1+.077*cos(n*a))+d)*sqrt(1-Math.min(1,cap)**2)
      return [x+radius*cos(a),start+h,radius*sin(a)]
    }
    sheet(g,n*5,54,(u,v)=>f(u*TAU,v),x===0?0x41845b:0x579968,true)
    for(let j=0;j<n;j++){
      const a=TAU*j/n
      for(let y=.21;y<end-start-r*.91;y+=.292){
        const p=f(a,y/(end-start),.01)
        oval(spines,p,.043,0x784839,6)
        for(let k=-1;k<=1;k++){
          const tip=[p[0]+.152*cos(a+k*.34),p[1]+.119*k,p[2]+.152*sin(a+k*.34)]
          tube(spines,[p,tip],u=>.017*(1-.97*u),0xffda93,2,4)
        }
      }
    }
  }
  column(folds,0,0,5.816,.552,14)
  for(let s of [-1,1]){
    const h=s>0?2.95:1.62
    const f=t=>[s*(.282+1.372*sin(t*PI*.5)),h+.751*(1-cos(t*PI*.5)),0]
    tube(arms,points(24,f),.398,0x579968,36,33)
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      tube(arms,points(15,t=>{
        const [x,y,z]=f(t),b=t*PI*.5
        return [x+s*.389*sin(b)*cos(a),y-.389*cos(b)*cos(a),z+.389*sin(a)]
      }),.037,0x579968,19,6)
    }
    column(arms,1.654*s,h+.751,s>0?4.86:3.91,.395,12)
  }
  for(const [x,y,z] of [[.27,5.71,.14],[-.13,5.76,.316],[-.342,5.668,-.117],[1.649,4.777,0]]){
    const g=group(blooms,[x,y,z])
    tube(g,[[0,-.094,0],[0,.162,0]],.113,0x94a442,3,9)
    for(let j=0;j<13;j++){
      const a=j*TAU/13
      const petal=oval(g,[.154*cos(a),.243,.154*sin(a)],[.068,.209,.059],0xfffae0,8)
      petal.rotation.set(.775*sin(a),0,-.775*cos(a))
    }
    oval(g,[0,.257,0],.126,0xffce4c,11)
    batch(g)
  }
  for(let i=0;i<36;i++){
    const a=i*2.4,r=.57+.43*sin(i)**2
    oval(root,[r*cos(a),.02,r*sin(a)],[.084,.074,.096],i%2?0xd39660:0xb77541,7)
  }
  const frames={pleats:[0,4,0,3.16,.44,.509],spines:[-1.65,2.94,.298,1.79,-.48,.19],arms:[1.14,3.486,0,3.43,.24,.27],blooms:[0,5.71,0,1.973,.28,.91]}
  function move(t){blooms.rotation.y=.008*sin(2*t)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,3.04,0,Math.max(5.12/aspect,6.94)*Math.min(1,aspect),0.383,0.17])
  }
  update()
  return {root,targets,view,update}
}
