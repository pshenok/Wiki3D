import {scene,TAU} from '../lib/organics.js'
const {sin,cos}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube,rim,sheet}=scene()
  const eyes=part('eyes',[-1.216,1.475,.591]),ears=part('ears',[-.618,1.087,.832])
  const legs=part('legs',[.737,.396,1.212]),feet=part('feet',[1.316,.093,1.68])
  const green=0x56943e,dark=0x235747,gold=0xffb72b
  const belly=oval(root,[0,.714,0],[1.521,.753,.849],0xffe9b8,28)
  oval(root,[.15,.961,0],[1.424,.733,.853],green,33)
  oval(root,[-.971,1.012,0],[.977,.548,.881],green,28)
  oval(root,[-1.18,.872,0],[.773,.283,.781],0xffdf87,25)
  for(let s of [-1,1]){
    tube(root,[[-1.936,.924,0],[-1.773,.875,.462*s],[-1.381,.871,.785*s],[-.607,.933,.811*s]],.018,0x3f4828)
    oval(root,[-1.746,1.295,s*.213],.041,0x2e4432)
    oval(eyes,[-1.138,1.391,.466*s],[.387,.437,.379],green,24)
    oval(eyes,[-1.226,1.529,.527*s],.269,gold,25)
    const pupil=oval(eyes,[-1.368,1.583,.686*s],[.191,.079,.056],0x101316,20)
    pupil.rotation.y=-.737*s
    oval(eyes,[-1.425,1.644,.713*s],.034,0xfff9e4,11)
    oval(ears,[-.617,1.189,.802*s],[.213,.218,.076],0xcdab53,19)
    rim(ears,a=>[-.617+.229*cos(a),1.189+.227*sin(a),.814*s],.027,dark,25,6)
    tube(root,[[-.46,.793,.594*s],[-.046,.453,.883*s],[-.711,.177,1.152*s]],u=>.187-.061*u,green)
    for(let j=-1;j<=2;j++){
      const p=[-1.164-.116*cos(j),.059,s*(1.125+.154*j)]
      tube(root,[[-.707,.177,1.14*s],p],u=>.054-.025*u,0xa3bc4a,9,6)
      oval(root,p,.045,0xb5ca4e,6)
    }
    const thigh=oval(legs,[.761,.647,.855*s],[.941,.497,.468],green,24)
    thigh.rotation.z=.398
    tube(legs,[[.09,.339,1.081*s],[.748,.283,1.218*s],[1.861,.237,1.042*s]],u=>.213-.077*u,0x8db83f)
    for(let j=0;j<5;j++)oval(legs,[.297+j*.22,.58+j*.09,(1.271-.023*(j-2)**2)*s],[.088,.079,.056],dark,10)
    const f=(u,j)=>[1.848-u*(.606+.358*cos((j-2)*.803)),.218-u*.174,s*(1.032+(.281+.247*j)*u)]
    sheet(feet,8,25,(u,v)=>f(u*(.843+.067*cos(v*TAU*4)),v*4),0xb9c341)
    for(let j=0;j<5;j++)tube(feet,[f(0,j),f(1,j)],u=>.042-.018*u,0xe1ce59,8,5)
    for(let i=0;i<12;i++){
      const a=i*2.4
      const x=.681+.602*cos(a),z=s*(.325+.176*sin(a))
      const y=.961+.733*Math.sqrt(1-((x-.15)/1.424)**2-(z/.853)**2)
      oval(root,[x,y-.036,z],.088,dark,9)
    }
  }
  const frames={eyes:[-1.131,1.452,.17,2.11,-.817,.219],ears:[-.623,1.117,.794,1.204,-.17,.113],legs:[.834,.615,.931,2.604,.493,.284],feet:[1.357,.179,1.318,1.951,.179,1.148]}
  function move(t){belly.scale.y=.753+.039*sin(t*2.86)}
  for(const node of Object.values(targets))batch(node)
  function update(t=0,id=''){
    root.rotation.y=id?0:.14*sin(.48*t)
    move(t,id)
  }
  function view(id,aspect=1){
    return camera(frames[id]||[0,0.869,0,Math.max(5.79/aspect,4.166)*Math.min(1,aspect),-0.981,0.303])
  }
  update()
  return {root,targets,view,update}
}
