import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const frond=part('frond',[.771,1.852,.257]),fiddle=part('fiddlehead',[-2.095,.286,.29])
  const stem=part('rhizome',[-.341,-2.034,.041]),sori=part('sori',[1.65,-.286,.022])
  const fern=0x259453,lime=0x8ed247,light=0xb8e155,green=0x467332,brown=0x935424,ochre=0xe49132
  // The main frond curves over a horizontal rhizome.
  const mid=t=>[.189+.699*t+.484*t*t,-1.967+t*5.148,.37*sin(PI*t)]
  tube(frond,points(32,mid),t=>.072-.059*t,green,40,8)
  for(let i=0;i<15;i++)for(const s of [-1,1]){
    const a=.211+.0518*i+.009*s,[x,y,z]=mid(a)
    const L=(.659+1.236*sin(PI*(a-.016))**.84)*(1-.35*a)*(1-.48*a**4)
    const blade=(u,v,depth=0)=>{
      const r=.159*(1-.5*a)*sin(PI*u)**.597*v*(.933+.065*sin(77*u))
      return [x+s*L*(u-.053*v*sin(PI*u)),y+L*(.211*u+.192*u*u)+r,z+.151*sin(PI*u)+.108*u*s+.049*(1-v*v)+depth]
    }
    sheet(frond,33,6,(u,v)=>blade(u,2*v-1),i%2?fern:0x43aa4e)
    tube(frond,points(17,t=>blade(t,0,.007)),t=>.021-.018*t,lime,18,5)
    for(const v of [-1,1])for(let j=0;j<6;j++){
      const u=.123+.131*j
      tube(frond,points(4,t=>blade(u+.106*t,t*v,.007)),.006,lime,5,4)
      if(i<10)oval(sori,blade(u,v*.58,-.033),.031,ochre,7)
    }
  }
  tube(stem,[[-2.138,-2.038,0],[-.636,-2.209,.079],[.574,-2.007,-.017],[2.172,-2.202,-.127]],.209,brown,31,13)
  for(let i=0;i<18;i++){
    const x=-2+i*.229
    const line=points(16,t=>[x+.213*sin(5*t+i)*t,-2.086-t*(.75+.395*sin(i*4.64)),.217*t*cos(4*i)])
    tube(stem,line,t=>.047-.036*t,0xc48741,16,6)
    for(let j=1;j<4;j++)tube(stem,[line[j*3],[x+.169*sin(i+2*j),line[j*3][1]-.34,.213*cos(i)]],t=>.021-.016*t,ochre,6,5)
  }
  const coil=points(96,t=>{
    const a=PI-TAU*1.892*t,r=.668-.548*t
    return [-1.437+r*cos(a),.163+r*sin(a),.164+.081*t]
  })
  const line=[[-1.33,-2.088,0],[-1.529,-1.623,.074],[-2.11,-.765,.131],...coil]
  tube(fiddle,line,t=>.099-.033*t,lime,128,10)
  for(let i=2;i<93;i+=3)oval(fiddle,coil[i],.098-i*.00038,i%2?green:light,9)
  for(const g of [frond,stem,fiddle,sori])batch(g)
  function update(t=0,id=''){
    show(id,id==='sori'?['frond']:[])
    for(const g of [frond,sori])g.rotation.x=.074*sin(1.437*t)
    fiddle.rotation.z=.036*sin(.946*t)
  }
  const frames={frond:[.783,.41,0,6.354,-.238,.122],rhizome:[0,-2.452,0,5.346,.31,.488],sori:[1.342,-.016,.33,2.537,PI,.17],fiddlehead:[-1.49,-.546,0,3.773,.23,.101]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.073,0,Math.max(6.35,7.994*Math.min(1,aspect)),.126,.072])
  update()
  return {root,targets,update,view}
}
