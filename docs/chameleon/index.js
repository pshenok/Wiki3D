import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const eyes=part('eyes',[-1.733,1.533,.47]),feet=part('feet',[-1.447,.15,.246])
  const tail=part('tail',[2.145,1.169,0]),crest=part('casque',[-1.419,2.152,0])
  tube(root,[[-3.121,0,.02],[-1.859,.04,0],[.876,-.024,0],[3.036,-.017,0]],t=>.193-.05*t,0x99532c)
  const lime=0x85ce35,teal=0x219b69
  function shape(u,v,r=1){
    const a=TAU*v,d=sin(PI*u)**.61
    return [-1.586+2.984*u,1.294-.333*u+.87*r*d*cos(a),.55*r*d*sin(a)]
  }
  sheet(root,84,49,(u,v)=>shape(u,v),lime)
  for(let i=0;i<6;i++)sheet(root,8,42,(u,v)=>shape(.113+i*.14+u*.061+.034*cos(v*TAU)+.009*sin(v*TAU*8),v,1.014),i%2?teal:0x26baa2)
  for(let i=0;i<28;i++){
    const [x,y,z]=shape(.048+.033*i,0,1)
    tube(root,[[x,y-.033,0],[x+.03,y+.117,0]],u=>.061*(1-u*.99),0xeacc37,3,6)
  }
  oval(root,[-1.733,1.384,0],[.771,.55,.479],0xa8dc36,31)
  tube(crest,[[-1.622,1.49,0],[-1.472,1.952,0],[-1.202,2.366,0]],u=>.531*(1-.964*u),teal,26,21)
  tube(crest,[[-2.151,1.674,0],[-1.751,2.086,0],[-1.206,2.374,0]],.041,0xe8d64c)
  tube(tail,[[.839,1.081,0],[1.373,.764,0],[1.867,.418,0],...points(44,u=>{
    const a=-PI/2+u*PI*3.642,r=.757-.688*u
    return [2.155+r*cos(a),1.177+r*sin(a),0]
  })],u=>.245*(1-.909*u),teal,136,14)
  const gaze=[]
  for(let s of [-1,1]){
    const g=group(eyes,[-1.774,1.587,s*.356])
    for(let [d,r,c] of [[.022,.291,teal],[.137,.217,0xfcab29],[.231,.154,0x57a838],[.292,.088,0x0d152e]]){
      oval(g,[0,0,d*s],r,c,17)
    }
    oval(g,[-.042,.042,.365*s],.022,0xffffff,9)
    batch(g)
    gaze.push(g)
    tube(root,[[-2.463,1.212,0],[-2.244,1.171,.32*s],[-1.853,1.154,.431*s],[-1.439,1.191,.379*s]],.021,0x425122)
    for(let k of [-1,1]){
      const x=k<0?-1.339:1.031,dx=.18*s
      tube(root,[[x*.72,1.331,s*.25],[x*.54,.623,s*.757],[x+dx,.238,s*.095]],t=>.179-.079*t,0x59b23a)
      for(let side of [-1,1]){
        const count=k*side>0?3:2
        for(let i=0;i<count;i++){
          const q=x+dx+.081*(i-(count-1)/2)
          tube(feet,[[x+dx,.233,.092*s],[q,.187,side*.154],[q,.04,side*.219],[q,-.089,.154*side]],t=>.06-.027*t,0xffc73e,13,6)
        }
      }
    }
  }
  const frames={eyes:[-1.716,1.54,.349,1.477,-.614,.235],feet:[-1.41,.084,.127,1.467,-.959,.571],tail:[2.105,1.122,0,2.334,.253,.089],casque:[-1.54,1.968,0,1.692,-.23,.309]}
  function move(t){gaze.forEach((g,i)=>{g.rotation.y=(i?1:-1)*(-.366+.63*sin(t*(i+1)+i));g.rotation.x=.204*cos(t*1.63+i)})}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,1.101,0,Math.max(6.693/aspect,3.939)*Math.min(1,aspect),-0.416,0.194])
  }
  update()
  return {root,targets,view,update}
}
