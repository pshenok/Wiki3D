import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const trap=part('trap',[-.879,-1.228,.705]),rimPart=part('rim',[.784,1.044,.682])
  const lid=part('lid',[-.116,2.447,-.266]),tendril=part('tendril',[1.852,-1.483,-.681])
  const jade=0x56973c,lemon=0xcadc4b,berry=0xb4243e,coral=0xf45545,plum=0x691b34
  const urn=(a,t,r=1)=>{
    const width=(.776+.106*cos(PI*2*t)+.164*cos(t*PI*3.15-2.338)+.24*t**9)*Math.sqrt(1-(1-t)**16)
    return [r*width*sin(a)-.214*sin(t*PI),-2.252+3.758*t-.435*cos(a)*t**5,width*r*cos(a)]
  }
  const section=(u,v)=>urn(.713+u*(TAU-1.426),v)
  sheet(trap,79,55,section,0xa0bc4a)
  sheet(trap,31,54,(u,v)=>urn(-.713+1.426*u,v),paint(0xaced63,{transparent:true,opacity:.23,depthWrite:false}))
  for(let j=0;j<271;j++){
    const u=((j*.618)%1),v=.096+.848*((j*.377)%1)
    const r=.036+.049*sin(5.721*j)**2
    oval(trap,section(u,v),[r,.779*r,.635*r],j%2?0xc83338:0x9c3d32,7)
  }
  for(let j=0;j<18;j++){
    const u=(j+.117)/18
    tube(trap,points(47,t=>section(u,.033+.936*t)),.009,0xc4db47,47,5)
  }
  for(const s of [-1,1]){
    tube(trap,points(52,t=>urn(.713*s,t)),.039,lemon,52,7)
    for(let j=0;j<29;j++){
      const t=.097+.0295*j
      const fringe=points(6,u=>urn(.713*s,t+.017*u,1+.177*u))
      tube(trap,fringe,t=>.027-.023*t,lemon,7,5)
    }
  }
  const fluid=paint(0x32b2af,{transparent:true,opacity:.736,depthWrite:false})
  sheet(trap,65,12,(u,v)=>urn(TAU*u,.348,.976*v),fluid,true)
  sheet(trap,36,11,(u,v)=>urn(-.713+1.426*u,v*.348,.977),fluid)
  const at=(a,b)=>{const [x,y,z]=urn(a,1);return [x+.213*sin(a)*cos(b),y+.147*sin(b),z+.213*cos(a)*cos(b)]}
  sheet(rimPart,136,26,(u,v)=>at(TAU*u,TAU*v),berry,true)
  for(let j=0;j<105;j++){
    const a=j*TAU/105
    rim(rimPart,t=>at(a,t),.017,j%4?coral:0xffc65b,19,5)
  }
  const canopy=(t,v,d=0)=>{
    const w=.963*sin(PI*t)**.57*v
    return [w,1.862+.863*t+.305*sin(PI*t)-.156*w*w+d,-.986+1.492*t-.228*w*w]
  }
  sheet(lid,47,25,(u,v)=>canopy(u,2*v-1),berry)
  for(const v of [-1,0,1])tube(lid,points(44,t=>canopy(t,v)),.03,v?coral:lemon,45,6)
  for(const s of [-1,1])for(let j=0;j<8;j++){
    const u=.038+.091*j
    tube(lid,points(15,t=>canopy(u+.162*t,s*t,.009)),.011,0xf37c56,15,5)
  }
  const support=[[0,-2.252,0],[.497,-2.524,-.034],[1.567,-2.252,-.331],[1.924,-1.375,-.456],[1.864,-.264,-.134],[1.926,.591,.399],[2.31,1.019,.628],[2.693,.652,.523],[2.457,.494,.242],[2.013,.841,.093],[2.426,1.544,-.208]]
  tube(tendril,support,t=>.094-.032*t,jade,91,10)
  for(const g of [lid,trap,rimPart])batch(g)
  function update(t=0,id=''){
    show(id,id==='rim'||id==='lid'?['rim','lid','trap']:id==='trap'?['rim']:[])
    root.rotation.z=.058*sin(1.343*t)
    root.rotation.y=.176*sin(.833*t)
  }
  const frames={lid:[0,2.236,-.182,3.445,-.298,1.204],rim:[.026,1.384,0,3.938,.229,.572],
    trap:[0,-.462,-.014,5.67,.217,.263],tendril:[1.37,-.501,0,5.418,.144,.116]}
  const view=id=>camera(frames[id]||[.625,.098,.061,6.95,-.297,.28])
  update()
  return {root,targets,update,view}
}
