import {scene} from '../lib/organics.js'
const {sin,PI,abs}=Math
export function create(){
  const {root,targets,part,oval,tube,sheet,camera,batch}=scene()
  const eyes=part('eyes',[0,0.429,1.623])
  const veins=part('veins',[1.851,0.293,-0.538])
  const body=part('body',[0.37,0.169,-0.334])
  const ink=0x222137,amber=0xff8019,red=0xe63a21
  oval(eyes,[0,.343,1.582],[.977,.532,.513],ink,27)
  for(let i=-1;i<=1;i++)oval(eyes,[.151*i,.834,1.659-.177*abs(i)],.048,red)
  oval(body,[0,.255,.547],[.853,.777,.888],ink,26)
  for(let i=0;i<8;i++){
    const r=.716-.0084*i*i
    oval(body,[0,.084,-.044-i*.252],[r,r*.816,.419],ink)
    oval(body,[0,.084,-.122-i*.252],[r*1.017,r*.824,.123],0xb8501c)
  }
  for(const d of [-1,1]){
    oval(eyes,[d*.858,.508,1.771],[.263,.282,.287],red,22)
    oval(eyes,[d*.899,.607,1.982],.08,0xffa32f)
    tube(eyes,[[d*.451,.376,1.954],[d*.678,.507,2.366],[d*.956,.495,2.616]],t=>.032*(1-t),ink)
    for(let i=-1;i<=1;i++){
      const p=[1.078*d,-.151,.523+.923*i],q=[1.632*d,-.796,.546+1.303*i]
      tube(body,[[d*.433,.006,.533+.397*i],p],.106,amber)
      tube(body,[p,q],.076,ink)
      tube(body,[q,[1.872*d,-.867,q[2]+i*.23]],.042,amber)
    }
    for(let j=1;j>=0;j--){
      const pt=(t,u)=>[d*(.591+(j?1.746:2.833)*t+.437*u*sin(PI*t)),.681-j*.216-.431*t,.942-t*(j?3.566:2.636)+u*(j?.764:.864)*sin(PI*t)**.65]
      sheet(veins,29,11,(t,u)=>pt(t,2*u-1),j?0x668698:0xa9cbd5)
      for(const u of [-1,-.46,.17,.68,1]){
        const path=[]
        for(let i=0;i<=25;i++)path.push(pt(i/25,u))
        tube(veins,path,u===1?.043:.022,amber,26,6)
      }
      for(let i=1;i<=4;i++)tube(veins,[pt(i/6,-1),pt((i+.481)/6,.174),pt((i+.372)/6,1)],.019,amber,11,6)
    }
  }
  for(const g of Object.values(targets))batch(g)
  const frames={"eyes":[0,0.429,1.623,3.373,0.534,0.35],"veins":[1.851,0.293,-0.538,4.526,0.569,1.074],"body":[0.37,0.169,-0.334,3.612,0.931,0.529]}
  const update=(t=0,id='')=>{root.rotation.y=id?0:.137*Math.sin(t*.621)}
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.226,-0.181,8.116,6.54,0.541,0.789]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  return {root,targets,view,update}
}
