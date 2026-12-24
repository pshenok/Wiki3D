import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const head=part('head',[-1.59,1.981,.571]),legs=part('legs',[1.374,-.154,1.059])
  const hook=part('forelegs',[-2.357,.533,.767]),wing=part('wings',[2.051,.204,.018])
  const leaf=0x70ac23,dark=0x3c7420,lime=0xbcde42,ochre=0xaa692d,cream=0xf2df79,black=0x372242
  const skull=group(head,[-1.629,1.66,.156])
  // The face is a tapered triangular mask with compound eyes on its corners.
  const face=(t,a)=>[-.193+.329*sin(a)*sin(PI*t)**.417,-.264+.837*t,(.298+.311*t)*cos(a)*sin(PI*t)**.356]
  sheet(skull,42,19,(u,t)=>face(t,TAU*u),leaf,true)
  oval(skull,[-.386,-.045,0],[.192,.155,.213],cream,16)
  const fore=[]
  for(const s of [-1,1]){
    const eye=group(skull,[-.278,.343,.434*s])
    oval(eye,[0,0,0],[.243,.241,.204],lime,20)
    for(let i=0;i<74;i++){
      const a=i*2.4,b=Math.acos(2*(i+.27)/74-1)
      oval(eye,[.224*sin(b)*cos(a),.225*sin(b)*sin(a),.184*cos(b)],.031,i%3?leaf:0xd8de59,6)
    }
    oval(eye,[-.132,.088,s*.149],.067,black,10)
    oval(eye,[-.157,.125,s*.166],.026,0xfeffff,7)
    batch(eye)
    tube(skull,[[-.329,.519,.131*s],[-.454,.912,.273*s],[-.93,1.242,.589*s],[-1.633,1.45,.835*s]],t=>.027-.019*t,ochre,29,6)
    const elbow=[-2.064,.373,.575*s],knee=[-3.119,1.208,.767*s]
    tube(hook,[[-1.323,1.153,.136*s],elbow],t=>.082+.037*sin(PI*t),leaf,14,9)
    tube(hook,[elbow,knee],t=>.092+.123*sin(PI*t)**.815,lime,22,12)
    for(let i=0;i<9;i++){
      const p=V(elbow).lerp(V(knee),.146+.091*i)
      tube(hook,[[p.x-.101,p.y-.085,p.z],[p.x-.276,p.y-.178,p.z]],t=>.039-.037*t,dark,4,5)
    }
    oval(hook,knee,.123,ochre,13)
    const g=group(hook,knee)
    fore.push(g)
    const end=[.472,-1.109,.031*s]
    tube(g,[[0,0,0],[.112,-.571,.043*s],end],u=>.107-.051*u,leaf,17,8)
    for(let j=0;j<7;j++){
      const y=-(.143+j*.116),x=.386*y*y
      tube(g,[[x,y,.032*s],[x+.163,y+.012,.036*s]],t=>.028-.026*t,ochre,4,5)
    }
    tube(g,[end,[.551,-1.207,.065*s],[.329,-1.404,.149*s],[.179,-1.309,.164*s]],t=>.044-.041*t,ochre,12,7)
    for(let j=0;j<2;j++){
      const x=.061+.615*j,f=j?1:-1
      const a=[x,-.087,.201*s],b=[x+f*(.667+.562*j),.602,.739*s]
      const c=[x+f*(1.184+.713*j),-1.743,s*(1.453+.121*j)]
      tube(legs,[a,b],t=>.102-.04*t,lime,15,9)
      tube(legs,[b,c],t=>.068-.034*t,dark,15,7)
      oval(legs,b,.097,leaf,9)
      tube(legs,[c,[c[0]-.238,-1.791,c[2]+.111*s],[c[0]-.642,-1.816,c[2]+.229*s]],t=>.052-.038*t,ochre,12,7)
    }
    const blade=(u,v)=>{
      const r=sin(PI*u)**.61
      return [.147+3.141*u,.201-.348*u+.353*r*v,s*(.064+.254*r-.071*v*v*r)]
    }
    sheet(wing,42,12,(u,v)=>blade(u,2*v-1),leaf)
    for(let j=-3;j<=3;j++){
      tube(wing,points(27,t=>blade(t,j/3)),.011,j===0?lime:dark,29,5)
    }
    for(let j=0;j<12;j++)for(const v of [-1,1]){
      tube(wing,points(8,t=>blade(j*.063+.099+.119*t,t*v)),.007,lime,9,5)
    }
  }
  tube(legs,[[-1.633,1.684,.122],[-1.112,.985,.082],[-.446,.21,0],[.213,.12,0],[.899,.05,0]],t=>.164+.099*t+.074*cos(t*TAU),leaf,38,13)
  oval(wing,[1.645,-.109,0],[1.392,.267,.24],0x5c9318,26).rotation.z=-.073
  for(const g of [legs,wing,hook,skull])batch(g)
  function update(t=0,id=''){
    show(id)
    skull.rotation.y=.591+.413*sin(.731*t)
    for(const g of fore)g.rotation.z=.131*sin(2.516*t)
    root.rotation.y=.087*sin(t*.57)
  }
  const frames={head:[-2.066,2.131,.244,3.439,-.767,.17],forelegs:[-2.377,.592,0,3.422,-.804,.414],
    wings:[1.712,.025,0,3.941,.328,.665],legs:[.226,-.102,0,6.661,-.233,.675]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.393,.069,8.521/Math.min(1.138,Math.max(1,aspect)),-.391,.185])
  update()
  return {root,targets,update,view}
}
