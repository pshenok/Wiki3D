import {scene,TAU,points} from '../lib/organics.js'
const {sin,cos,PI,sqrt,max,exp}=Math
const bone=0xf2d3a0,tan=0xc69056
export function create(){
  const {root,targets,part,oval,tube,rim,sheet,batch}=scene()
  const skin=part('skin',[-2.095,0.421,-0.832])
  const flesh=part('flesh',[1.361,-0.434,0.009])
  const stone=part('stone',[-0.688,0.34,0.112])
  const kernel=part('kernel',[0,-0.12,0.117])
  // Keep the stem depression and the longitudinal groove visible from behind.
  const surface=(u,v)=>{
    const h=PI*(u-.5),a=PI*v,r=2.259*cos(h)*(1+.134*sin(h)-.084*exp(-((a-1.571)**2)/.018))
    return [r*cos(a),2.188*sin(h)-.557*u**14+.141*(1-u)**12,-r*sin(a)]
  }
  const colors=[0xffaa3f,0xffa749,0xff8123,0xff7343,0xef5341,0xd92713,0xe63120,0xdf2314]
  for(let i=0;i<8;i++)sheet(skin,51,8,(u,v)=>surface(u,(i+v)/8),colors[i])
  for(let i=0;i<250;i++){
    const u=.037+.925*((i*.618)%1),v=(i*.14142)%1
    oval(skin,surface(u,v),.011+.008*(i%3),i%2?0xffbc60:0xff7954,6)
  }
  tube(skin,[[-.07,1.58,0],[.014,2.216,0],[-.231,2.659,.058]],u=>.116-.038*u,0x754628,26,12)
  const leaf=(u,v)=>[-.08+2.16*u,2.335+.454*sin(PI*u)-.691*u+.487*sin(PI*u)*v,-.09-.23*u+.327*v*sin(PI*u)]
  sheet(skin,32,7,(u,v)=>leaf(u,v*2-1),0x5fa73c)
  tube(skin,points(24,u=>leaf(u,0)),u=>.042-.031*u,0x97c84a,29)
  const edge=t=>t<.5?surface(t*2,0):surface(2-2*t,1)
  const at=(t,f)=>{
    const [x,y]=edge(t%1)
    return [f*x,f*y,.018*(1-f)]
  }
  const bands=[.0,.338,.501,.73,.946,.994]
  for(let i=0;i<5;i++){
    sheet(flesh,100,4,(u,v)=>at(u,bands[i]+(bands[i+1]-bands[i])*v),[0xdc451d,0xee6716,0xffa72d,0xffbf43,0xffdc77][i],true)
  }
  rim(skin,a=>at(a/TAU,1),.034,0xe2472e,97)
  for(let i=0;i<83;i++){
    const t=i/83
    tube(flesh,points(9,v=>at(t+.004*sin(i*.73+5*v),.29+.23*v+.124*v*cos(i*17))),u=>.012+.015*(1-u),i%3?0xf88722:0xe85521,11,6)
  }
  const pit=(a,r,h=.079)=>{
    const b=r*(1+.028*sin(14*a))
    return [.791*b*cos(a)*(1+.123*sin(a)),1.251*b*sin(a),h]
  }
  sheet(stone,91,11,(u,v)=>pit(u*TAU,.562+.438*v,.052+.231*sin(v*PI)),0xa84212,true)
  for(let i=0;i<38;i++){
    const a=i*TAU/38
    tube(stone,points(14,u=>pit(a+.055*sin(i+u*7),.59+.382*u,.098+.199*sin(PI*u))),u=>.022+.033*sin(PI*u),i%2?0x71351a:0xc96322,16,6)
  }
  oval(kernel,[0,.03,.047],[.466,.795,.219],bone,25)
  for(let j=-1;j<2;j++){
    tube(kernel,points(20,u=>[.214*j*sin(u*PI),-.633+u*1.285,.048+.221*sqrt(max(0,1-(u-.5)**2*2.82-.213*j*j*sin(u*PI)**2))]),.022,tan,21)
  }
  for(const g of Object.values(targets))batch(g)
  function update(t=0){

    phase=t
  }
  let phase=0
  const frames={
    skin:[-1.15,0.4,-0.13,4.29,4,-1.12,0.224],
    flesh:[0.58,0,0,4.53,4.44,0.36,-0.14],
    stone:[0,0.13,0,2.788,3.26,-0.433,0.271],
    kernel:[0,-0.063,0.03,2.131,2.71,0.054,0.162]
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=frames[id]||[0,0.335,0,5.93,6.37,-0.523,0.233]
    return {center:[x,y,z],span:Math.max(w/aspect,h)*Math.min(1,aspect),yaw:yaw+(id?0:.104*Math.sin(phase*.354)),pitch}
  }
  update()
  return {root,targets,update,view}
}
