import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const wings=part('wings',[-2.765,.938,.083]),head=part('eyes',[.297,1.492,.147])
  const thorax=part('thorax',[.186,.528,.268]),tail=part('abdomen',[.133,-1.605,.083])
  const ink=0x112e42,marina=0x11668a,sky=0x2bb5fc,cyan=0x51f5dd,amber=0xff9836
  const pane=paint(0x62dce9,{transparent:true,opacity:.44,depthWrite:false,roughness:.163,metalness:.19})
  const frames=[]
  for(const s of [-1,1]){
    for(const hind of [false,true]){
      const g=group(wings,[s*.217,hind?.429:.887,.064])
      frames.push({g,s,hind})
      const panel=(u,v,z=0)=>{
        const f=sin(PI*u)**.529
        const y=hind?-.395*u-.079*f:.52*u+.094*f
        const w=hind?.539*(1.182-.498*u):.27+.198*u
        const tip=(hind?3.458:3.77)*u+.088*f*v
        return [s*tip,y+v*w*f,.163*f+.113*u*v+.023*sin(61*u)*f+z]
      }
      sheet(g,64,19,(u,v)=>panel(u,v*2-1),pane)
      for(let i=0;i<=6;i++)tube(g,points(67,u=>panel(u,(i-3)*.333,.005)),i===6?.025:i===0?.018:.009,i>0&&i<6?marina:ink,68,5)
      for(let j=1;j<24;j++)for(let k=0;k<6;k++){
        const t=j/24
        const cut=u=>panel(t+.011*sin(PI*t)*(u+(k%2)),(u+k-3)/3,.007)
        tube(g,points(3,cut),.007,marina,3,4)
      }
      // Dark patches at the leading edges and amber at the wing bases.
      sheet(g,9,5,(t,v)=>panel(.751+.079*t,.684+.286*v,.016),0x644421)
      sheet(g,16,5,(t,v)=>panel(.183*t,(v-.5)*1.845,.014),amber)
      batch(g)
    }
    const eye=group(head,[s*.224,1.506,.207])
    oval(eye,[0,0,0],[.32,.316,.272],0x11615f,30)
    for(let i=0;i<96;i++){
      const a=2.4*i,b=Math.acos((i+.61)/96)
      oval(eye,[.316*cos(a)*sin(b),.303*sin(a)*sin(b),.258*cos(b)],.032,i%3?0x14b2ab:0x52f8c7,7)
    }
    batch(eye)
    for(let j=0;j<3;j++){
      const y=.344+j*.265
      const path=[[s*.119,y,.017],[s*(.693-j*.087),y+.167,-.255],[s*(.878-.068*j),y+.615,-.469],[s*(.631-.093*j),y+.887,-.639]]
      tube(thorax,path,t=>.054-.039*t,ink,24,6)
    }
  }
  oval(head,[0,1.259,.332],[.291,.162,.162],cyan,22)
  for(let j=0;j<3;j++)oval(head,[.098*(j-1),1.369+.053*(j%2),.449],.049,ink,11)
  oval(thorax,[0,.689,0],[.381,.68,.319],marina,26)
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const line=[[s*.27,.297+j*.219,.112],[s*.236,.42+j*.219,.21],[s*.052,.65+j*.198,.296]]
    tube(thorax,line,t=>.043+.012*sin(PI*t),cyan,14,7)
  }
  for(let j=0;j<10;j++){
    const y=.111-j*.322,r=.119+.06*Math.exp(-.591*j)+.043*Math.exp(-Math.pow(j-8,2))
    tube(tail,[[0,y,0],[0,y-.362,0]],t=>r*(.976+.053*cos(t*TAU)),j<8?sky:marina,12,13)
    rim(tail,a=>[r*cos(a),y-.315,r*sin(a)],.026,ink,17,5)
    for(const s of [-1,1])oval(tail,[s*.042,y-.244,r*.95],[.036,.048,.016],ink,10)
  }
  for(const s of [-1,1])tube(tail,[[s*.068,-3.08,0],[s*.138,-3.237,0],[s*.072,-3.431,.037]],t=>.057-.051*t,ink,16,7)
  for(const g of [head,thorax,tail])batch(g)
  function update(t=0,id=''){
    show(id)
    for(const {g,s,hind}of frames)g.rotation.y=-s*(.138+.276*sin(t*5.08+(hind?1.447:0)))
    tail.rotation.x=.088*sin(.985*t)
    root.rotation.z=.146+.072*sin(t*.711)
  }
  const zoom={eyes:[0,1.451,.207,1.511,.486,.229],thorax:[0,1.009,-.037,2.882,.539,-.688],abdomen:[0,-1.644,0,4.39,.272,.122]}
  const view=(id,aspect=1)=>camera(zoom[id]||[0,id==='wings'?.738:-.517,0,9.701/Math.min(1.325,Math.max(1,aspect)),.163,-.259])
  update()
  return {root,targets,update,view}
}
