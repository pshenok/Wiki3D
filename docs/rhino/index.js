import {scene,} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const lip=part('lip',[-2.772,.829,.417]),horns=part('horns',[-2.726,1.853,.074])
  const ears=part('ears',[-1.534,2.233,.418]),feet=part('feet',[1.227,.257,.69])
  const hide=0x848792,shade=0x6a6b79,light=0x969ba4
  oval(root,[.44,1.502,0],[1.912,1.044,1.013],hide,33)
  oval(root,[-.469,1.786,0],[.88,1.013,.913],hide,24)
  oval(root,[1.494,1.506,0],[.878,1.025,.891],hide,27)
  oval(root,[-1.083,1.61,0],[.647,.811,.673],hide,25).rotation.z=.521
  oval(root,[-1.866,1.451,0],[.941,.686,.611],hide,31).rotation.z=.574
  oval(root,[-2.366,1.18,0],[.694,.523,.484],light,25).rotation.z=.298
  oval(lip,[-2.687,.876,0],[.534,.346,.527],hide,27)
  oval(lip,[-2.829,.69,0],[.373,.172,.494],shade,24)
  tube(horns,[[-2.547,1.417,0],[-2.759,1.972,0],[-3.094,2.508,0]],t=>.326*(1-.971*t)**1.264,0xe3c99c,32,24)
  tube(horns,[[-2.176,1.79,0],[-2.216,2.072,0],[-2.296,2.42,0]],t=>.214*(1-.957*t),0xc4a57b,18,20)
  const tips=[]
  for(let s of [-1,1]){
    const tip=group(ears,[-1.348,1.936,.343*s])
    oval(tip,[0,.277,.162*s],[.195,.348,.159],hide,22).rotation.x=s*.465
    oval(tip,[-.077,.302,.242*s],[.122,.269,.103],0x5a4645,18).rotation.x=s*.471
    batch(tip);tips.push(tip)
    oval(root,[-1.926,1.603,.574*s],[.109,.082,.057],0x181822,17)
    oval(root,[-1.951,1.649,.62*s],.024,0xffffff,9)
    oval(lip,[-2.947,1.069,.341*s],[.104,.066,.046],0x332d32,14).rotation.y=-s*.529
    tube(lip,[[-3.18,.721,0],[-3.054,.741,s*.376],[-2.677,.723,.477*s],[-2.433,.874,.437*s]],.022,0x352933)
    for(let k of [-1,1]){
      const x=k>0?1.574:-.577,z=.616*s
      oval(root,[x,1.314,z],[.583,.971,.424],hide,22)
      tube(root,[[x,1.199,z],[x+.064*k,.773,z],[x+.041*k,.211,z]],t=>.393-.11*sin(PI*t),hide,18,17)
      oval(feet,[x,.199,z],[.423,.229,.406],shade,19)
      for(let j=-1;j<=1;j++){
        const a=j*.869
        oval(feet,[x-.318*cos(a),.119,z+.318*sin(a)],[.154,.132,.153],0xb8a999,14)
      }
    }
  }
  const tuft=group(root,[2.115,1.95,0])
  tube(tuft,[[0,0,0],[.359,-.417,0],[.431,-1.071,0]],t=>.062-.034*t,shade)
  oval(tuft,[.434,-1.107,0],[.084,.186,.081],0x39333a)
  const frames={lip:[-2.634,.917,0,1.805,-1.142,.134],horns:[-2.514,1.977,0,1.972,-.491,.237],ears:[-1.338,2.303,.251,1.991,-.595,.266],feet:[1.442,.339,.423,1.986,-.565,.086]}
  function move(t){tips.forEach((g,i)=>g.rotation.z=.174*sin(2.487*t+i));tuft.rotation.x=.468*sin(t*2.31)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[-0.246,1.336,0,Math.max(6.766/aspect,4.577)*Math.min(1,aspect),-0.548,0.27])
  }
  update()
  return {root,targets,view,update}
}
