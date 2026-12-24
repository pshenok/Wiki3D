import {scene,points} from '../lib/organics.js'
const {sin,cos,PI,sqrt,max}=Math
const bone=0xf2d3a0,light=0xffe8ba,tan=0xc69056,ivory=0xffffdf
export function create(){
  const {root,targets,part,tube,sheet,batch}=scene()
  const husk=part('husk',[2.827,0.409,-0.72])
  const shell=part('shell',[-1.777,0.514,0.06])
  const meat=part('meat',[1.51,0.128,0.04])
  const water=part('water',[0.247,-0.645,0.08])
  const coir=0xc38238,wood=0x78411c,brown=0x46241a
  const shellPoint=(a,b,f=1)=>[1.936*cos(a)*cos(b)*f,2.09*sin(b)*f,-1.817*sin(a)*cos(b)*f]
  const huskPoint=(a,b)=>{
    const r=2.797*(1+.091*cos(3*a)-.112*sin(b))*cos(b)
    return [cos(a)*r,3.092*sin(b)+.17*sin(b)**11,-sin(a)*r]
  }
  const blend=(x,y,f)=>x.map((k,i)=>k*(1-f)+y[i]*f)
  const at=(a,b,f)=>blend(shellPoint(a,b),huskPoint(a,b),f)
  for(let i=0;i<12;i++)sheet(husk,8,40,(u,v)=>huskPoint(PI*(i+u)/12,PI*(v-.5)),i%3?0xa96d2d:0x98612b)
  for(let i=0;i<72;i++){
    tube(husk,points(30,v=>huskPoint(PI*(i+.57*sin(i+4*v))/72,PI*(v-.5))),.016,i%2?wood:coir,38,5)
  }
  for(const a of [0,PI]){
    sheet(husk,5,45,(u,v)=>at(a,PI*(v-.5),u),coir)
    for(let j=1;j<62;j++){
      const b=PI*(j/62-.5)
      tube(husk,points(14,u=>at(a,b+.168*(u-.5)+.027*sin(8*u+j),.013+.97*u)),.023,j%3?tan:bone,15,5)
    }
    for(const [g,start,end,c] of [[shell,.889,1,brown],[shell,.852,.889,wood],[meat,.655,.852,ivory]]){
      sheet(g,4,56,(u,v)=>shellPoint(a,PI*(v-.5),start+u*(end-start)),c)
      sheet(g,58,37,(u,v)=>shellPoint(PI*u,PI*(v-.5),start),c)
    }
    tube(shell,points(48,u=>shellPoint(a,(u-.5)*PI,.953)),.049,wood,51)
    tube(meat,points(48,u=>shellPoint(a,(u-.5)*PI,.748)),.028,light,51)
  }
  const level=-.223
  const chord=(u,v)=>{
    const y=-1.365+(1.365+level)*u
    return [1.254*sqrt(max(0,1-(y/1.367)**2))*(2*v-1),y,.029]
  }
  sheet(water,37,5,chord,0x66beda)
  sheet(water,41,5,(u,v)=>[1.25*v*cos(PI*u),level,-1.172*v*sin(PI*u)],0x89d9e5)
  for(const [x,y,w] of [[-.64,-.402,.62],[.13,-.561,.316],[-.383,-1.042,.18]]){
    tube(water,[[x,y,.036],[x+w,y,.036]],.028,ivory,6)
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    husk:[0.814,0.235,-0.6,5.814,6.481,1.183,0.278],
    shell:[-0.766,0.256,0.044,4.55,5.282,-0.37,0.25],
    meat:[0.468,0.311,-0.056,4.56,4.82,0.398,0.226],
    water:[0,-0.481,0.093,3.911,3.512,0.226,0.546]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0,0,6.641,7.36,0.615,0.231]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
