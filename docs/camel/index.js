import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const hump=part('hump',[.178,1.425,-.873]),feet=part('feet',[.528,-1.957,.496])
  const eyes=part('eyes',[.336,2.028,1.929]),nose=part('nose',[.146,1.841,2.648])
  const ochre=0xda8f48,sand=0xf4b65f,gold=0xf1ad54,cream=0xffde8e,brown=0x75412e,black=0x281b29
  const body=group()
  // The dorsal profile rises smoothly into a single fat-filled hump.
  const barrel=(a,t,r=1)=>{
    const k=Math.max(0,sin(PI*t))**.503,w=Math.max(0,cos(a))
    const raised=.931*Math.exp(-(((t-.422)/.192)**2))*w**2
    return [r*.761*k*sin(a),.247+r*k*(.792*cos(a)+raised),3.495*t-2.356]
  }
  sheet(hump,58,53,(u,t)=>barrel(-u*TAU,t),sand,true)
  sheet(hump,33,28,(u,t)=>barrel((u-.5)*1.738*sin(PI*t)**.691,.163+.53*t,1.007),ochre)
  for(let i=0;i<48;i++){
    const t=.257+.0067*i
    const p=barrel(.119*sin(3*i),t,1)
    tube(hump,[p,[p[0]+.037*cos(i*3.4),p[1]+.073+.028*cos(i*7.1),p[2]-.114]],u=>.063*(1-u),ochre,5,6)
  }
  tube(body,[[0,.521,-2.189],[.061,.16,-2.517],[.127,-.81,-2.534]],t=>.093-.048*t,ochre,21)
  oval(body,[.128,-.848,-2.547],[.106,.246,.11],brown,12)
  const neck=curve([[0,.331,.427],[0,.319,1.031],[0,.613,1.543],[0,1.319,1.638],[0,1.879,1.793]])
  tube(body,neck,t=>.511-.276*t+.068*t*t,sand,41,20)
  for(let i=0;i<22;i++){
    const t=.158+.034*i,p=neck.getPointAt(t),n=neck.getTangentAt(t)
    const q=V([0,0,0]).copy(n).cross(V([1,0,0]))
    p.addScaledVector(q,.505-.276*t+.068*t*t)
    tube(body,[p.toArray(),p.clone().addScaledVector(q,.093).add(V([0,.05,-.036])).toArray()],t=>.077*(1-t),ochre,6)
  }
  oval(body,[0,1.871,1.934],[.369,.357,.561],gold,27)
  oval(nose,[0,1.766,2.317],[.321,.227,.431],sand,24).rotation.x=.12
  oval(nose,[0,1.605,2.372],[.273,.144,.386],cream,19)
  for(const s of [-1,1]){
    const ear=oval(body,[.301*s,2.067,1.648],[.126,.208,.104],ochre,18)
    ear.rotation.set(-.551,0,-s*.574)
    oval(body,[.331*s,2.08,1.71],[.071,.111,.067],0x985742,12).rotation.copy(ear.rotation)
    oval(nose,[s*.127,1.746,2.592],[.203,.159,.21],ochre,23)
    oval(nose,[s*.173,1.816,2.768],[.068,.022,.028],black,14).rotation.z=-s*.434
    tube(nose,[[s*.227,1.62,2.49],[s*.173,1.617,2.728],[0,1.611,2.778]],.016,brown,13)
    const eye=[s*.328,1.982,2.049]
    oval(eyes,eye,[.081,.101,.141],brown,17)
    oval(eyes,[s*.356,1.981,2.067],[.071,.082,.093],black,17)
    oval(eyes,[s*.414,2.005,2.092],.018,0xffffff,9)
    for(let j=-4;j<=4;j++)for(const k of [0,1]){
      const z=2.06+.026*j,y=2.064-.039*(j/4)**2
      tube(eyes,[[s*.372,y,z],[s*.431,y+.036,z],[s*(.467-.021*k),y+.107-.033*k,z+j*.012]],t=>.013*(1-t),black,7,5)
    }
    for(const back of [true,false]){
      const x=s*.405,z=back?-1.598:.475
      const pivot=back?-.229:.052
      const path=[[x,.167,z],[x,-.333,z+(back?.223:0)],[x,-1.007,z+pivot],[x,-1.884,z+pivot+.06],[x,-2.044,z+.155]]
      oval(body,[x,.078,z],[.334,.728,.394],sand,23)
      tube(feet,path,t=>.106+.209*(1-t)**2+.033*cos(t*PI*2)**4,sand,32,15)
      oval(feet,path[2],[.173,.237,.171],ochre,18)
      oval(feet,path[3],[.149,.161,.173],ochre,15)
      oval(feet,[x,-2.121,z+.219],[.231,.081,.326],brown,18)
      for(const q of [-1,1]){
        oval(feet,[x+q*.091,-2.071,z+.241],[.135,.114,.281],ochre,14)
        oval(feet,[x+q*.103,-2.077,z+.491],[.101,.068,.059],0xb06b38,12)
      }
    }
  }
  for(const g of [body,hump,eyes,feet,nose])batch(g)
  function update(t=0,id=''){
    root.rotation.y=id?0:.137*sin(t*.487)
  }
  const frames={hump:[0,1,-.781,3.766,1.312,.235],feet:[.097,-1.831,-.374,3.983,.865,-.118],
    eyes:[.204,2.053,2.059,1.165,.926,.125],nose:[.018,1.771,2.426,1.637,.559,.251]}
  const view=id=>camera(frames[id]||[0,.023,.056,6.493,1.137,.122])
  update()
  return {root,targets,update,view}
}
