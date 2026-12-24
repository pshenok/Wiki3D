import {scene} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube}=scene()
  const shell=part('shell',[0,0.61,-0.11])
  const pincers=part('pincers',[-2,0.26,1.74])
  const paddles=part('paddles',[2.1,0.08,-1.86])
  const blue=0x258ac6,teal=0x328781
  oval(shell,[0,.28,0],[1.54,.494,1.1],0x617855,32)
  oval(shell,[0,.04,0],[1.43,.264,1.035],0xd5d5b5,28)
  const fins=[]
  for(let s of [-1,1]){
    for(let i=0;i<9;i++){
      const a=.315+.169*i,x=1.426*sin(a),z=1.033*cos(a)
      tube(shell,[[x*s,.381,z],[(x+.13)*s,.351,z+.051],[(x+(i===8?.572:.236))*s,.321,z+.186]],u=>.154*(1-u),0x8b9a6a,6,9)
    }
    oval(shell,[s*.552,.494,1.03],.12,0x1e2831,16)
    for(let j=0;j<3;j++){
      const z=.604-j*.427
      tube(root,[[s,.08,z],[s*1.898,.056,z],[s*2.45,.22,z+.101-j*.213],[s*2.96,.124,z+.051-.382*j],[s*3.28,-.226,z-.15-.448*j]],t=>.152*(1-t**2),blue,21,9)
      oval(root,[s*2.43,.22,z+.101-j*.213],.152,teal)
    }
    tube(paddles,[[s,.14,-.52],[s*1.45,.131,-1.143],[s*2.271,.034,-1.637]],.124,teal)
    const blade=group(paddles,[s*2.271,.034,-1.637])
    oval(blade,[0,0,-.321],[.328,.079,.586],blue,22)
    blade.rotation.y=.42*s
    fins.push(blade)
    tube(pincers,[[s,.12,.527],[s*2.38,.137,.99],[s*2.09,.323,1.64]],.19,teal)
    oval(pincers,[s*2,.253,1.732],[.453,.235,.601],blue,22).rotation.y=-s*.51
    for(const h of [-1,1]){
      const p=[[s*(1.876+.263*h),.21,1.94],[s*(1.62+.216*h),.21,2.38],[s*(1.214+.134*h),.21,2.64+.18*h]]
      tube(pincers,p,t=>.173-.15*t,blue,16)
      oval(pincers,p[2],.054,0xff9b59)
    }
  }
  for(const node of [root,...Object.values(targets)])batch(node)
  const frames={"shell":[0,0.16,-0.12,3.802,0.31,1.08],"pincers":[-1.95,0.25,1.61,2.85,-0.414,0.76],"paddles":[2,0.11,-1.33,2.61,0.34,1.26]}
  function update(t=0,id=''){
    root.rotation.y=id?0:.126*sin(.58*t)
    fins.forEach((f,i)=>f.rotation.x=.44*sin(t*3+i*PI))
  }
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.16,0,7.52,5.91,0.23,0.82]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  update()
  return {root,targets,update,view}
}
