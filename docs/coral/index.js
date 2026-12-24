import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,oval,tube,rim,sheet,paint,batch,show,camera}=scene()
  const tentacles=part('tentacles',[-1.74,1.77,.4])
  const mouth=part('mouth',[.12,1.25,.02])
  const algae=part('algae',[1.27,.28,.958])
  const skeleton=part('skeleton',[-1.29,-1.93,.871])
  const polar=(a,r,y)=>[r*sin(a),y,r*cos(a)]
  // The raised rim of the skeletal cup is opened on one side.
  const angle=u=>.779+u*(TAU-1.56)
  const cup=(a,t)=>polar(a,1.49+.26*t+.028*cos(36*a),-2.33+2.13*t)
  sheet(skeleton,128,7,(u,t)=>cup(angle(u),t),0xfcbea4)
  sheet(skeleton,64,5,(u,t)=>polar(u*TAU,1.52*t,-2.31),0xf8deaf,true)
  for(let i=0;i<31;i++){
    const a=angle(i/30)
    const h=1.896+.165*cos(i*PI)
    const septum=(u,v)=>polar(a,.377+u*(1.14+.202*v),-2.32+v*h*(.53+.47*u))
    sheet(skeleton,11,7,septum,i%2?0xffba87:0xe98e6c)
    tube(skeleton,points(9,t=>cup(a,t)),.054,0xffdfaf,10,6)
    tube(skeleton,points(12,u=>septum(u,1)),.034,0xffddaf,13,6)
  }
  tube(skeleton,points(69,u=>cup(angle(u),1)),.07,0xffdda8,75)
  // A broad oral disc and narrow opening into the gastric cavity.
  const disk=(a,t)=>polar(a,.308+1.236*t,1.167-.41*t+.087*sin(PI*t)+.038*cos(24*a)*t)
  sheet(mouth,92,9,(u,t)=>disk(u*TAU,t),0xf54c7c,true)
  rim(mouth,a=>disk(a,0),.112,0xffbb62,44)
  sheet(mouth,42,8,(u,t)=>polar(TAU*u,.308-.077*t,1.17-1.48*t),0x8f274c,true)
  oval(mouth,[0,-.17,0],[.318,.081,.318],0x572543)
  for(let i=0;i<24;i++){
    tube(mouth,points(15,u=>disk(TAU*i/24,u)),.021,0xff9b66,14,5)
  }
  // The green cells are greatly enlarged and exposed in the tissue wall.
  const wall=(a,t)=>polar(a,1.236+.275*t+.038*cos(24*a),-.68+1.452*t)
  sheet(algae,84,9,(u,t)=>wall(u*TAU,t),0xa34476,true)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    tube(algae,points(10,t=>wall(a,t)),.062,0xdf6186,14,6)
    for(let j=0;j<5;j++){
      const p=wall(a+.131,.112+.183*j+.038*cos(2*i+j))
      oval(algae,p,.094+.037*sin(i*3+j)**2,j%2?0xa9e435:0x73c844,9)
    }
  }
  sheet(algae,68,14,(u,v)=>polar(TAU*u,1.23*cos(PI*v/2),-.658-1.36*sin(PI*v/2)),0x9b3a5f,true)
  for(let j=0;j<24;j++){
    const a=TAU*j/24
    tube(algae,points(19,v=>polar(a,1.231*cos(PI*v/2),-.655-1.362*sin(PI*v/2))),.024,0xe77579,20,6)
  }
  for(const g of [algae,mouth,skeleton])batch(g)
  // Staggered lengths leave the central opening visible from above.
  const glow=paint(0xffc459,{emissive:0xff920a,emissiveIntensity:.52})
  const arms=[]
  for(let i=0;i<24;i++){
    const a=i*TAU/24
    const base=group(tentacles,polar(a,1.451,.692))
    base.rotation.y=a
    const g=group(base)
    const h=1.31+.521*sin(i*1.86)+.149*sin(i*3.6)
    const width=.116+.021*cos(i*1.91)
    const line=t=>[.159*sin(t*4.5+i)*t,h*(t-.116*t*t),t*(.858+.30*cos(i*1.037))+.216*sin(t*3.8)]
    tube(g,points(19,line),t=>width*(1.16-.695*t),i%2?0x18d8cd:0x32b6d4,21,9)
    oval(g,line(1),.103,glow,10)
    for(const u of [.45,.62,.79]){
      const [x,y,z]=line(u)
      oval(g,[x,y,z+width*(1.05-.63*u)],.032,0xa1fff2,7)
    }
    batch(g)
    arms.push(g)
  }
  const frames={tentacles:[0,1.21,0,6.75,-.16,.73],mouth:[0,.89,0,4.01,.178,.99],algae:[0,-.53,0,4.51,.53,.24],skeleton:[0,-1.24,0,4.867,.34,.53]}
  function update(t=0,id=''){
    show(id)
    for(let i=0;i<arms.length;i++){
      arms[i].rotation.x=.112*sin(1.34*t+i*1.7)
      arms[i].rotation.z=.127*cos(1.46*t+i*.69)
    }
    root.rotation.y=.125*sin(.469*t)
  }
  function view(id){return camera(frames[id]||[0,.344,0,7.77,-.157,.462])}
  update()
  return {root,targets,update,view}
}
