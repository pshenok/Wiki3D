import {scene} from '../lib/organics.js'
const {sqrt}=Math
export function create(){
  const {root,targets,part,oval,tube,camera,batch}=scene()
  const head=part('head',[0,0.297,1.999])
  const thorax=part('thorax',[0.889,-0.281,0.364])
  const waist=part('waist',[0,0.231,-1.083])
  const red=0x9a3519,rust=0xbf4a25,ink=0x321b26
  oval(head,[0,.086,1.669],[.859,.808,.834],red,28)
  oval(thorax,[0,.14,.141],[.616,.623,1.015],rust,27)
  oval(thorax,[0,.074,.712],[.664,.582,.594],red,21)
  for(let i=0;i<2;i++)oval(waist,[0,.098+.051*i,-.886-.423*i],[.308,.379,.312],red)
  oval(waist,[0,.195,-2.446],[.964,.924,1.196],0x612528,27)
  for(let i=-2;i<=2;i++){
    const a=i*.372
    oval(waist,[0,.195,-2.446+a],[.971*sqrt(1-a*a/1.449),.929*sqrt(1-a*a/1.449),.079],ink,22)
  }
  for(const d of [-1,1]){
    oval(head,[d*.723,.251,2.027],[.171,.226,.184],ink)
    const elbow=[d*.846,1.173,2.548]
    tube(head,[[d*.341,.472,2.109],elbow],.059,rust)
    oval(head,elbow,.082,rust)
    tube(head,[elbow,[d*1.417,1.114,3.276],[d*1.526,.935,3.728]],.047,red)
    oval(head,[d*1.526,.935,3.728],[.083,.083,.153],ink)
    tube(head,[[d*.437,-.192,2.107],[d*.452,-.34,2.568],[d*.117,-.363,2.866],[0,-.278,2.842]],t=>.163*(1-t*t),ink)
    for(let i=-1;i<=1;i++){
      const path=[[d*.342,-.162,.32*i+.241],[d*1.245,.474,1.124*i+.243],[d*1.925,-1.008,1.83*i+.206],[d*2.41,-1.06,2.238*i+.22]]
      for(let j=0;j<3;j++){
        oval(thorax,path[j],.122-.017*j,rust)
        tube(thorax,path.slice(j,j+2),.104-.023*j,j?red:rust,9)
      }
    }
  }
  for(const g of Object.values(targets))batch(g)
  const frames={"head":[0,0.297,1.999,4.174,0.798,0.386],"thorax":[0.889,-0.281,0.364,4.229,0.884,0.722],"waist":[0,0.231,-1.083,3.288,1.377,0.341]}
  const update=(t=0,id='')=>{root.rotation.y=id?0:.137*Math.sin(t*.621)}
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0.214,0.239,8.650,5.79,0.954,0.502]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  return {root,targets,view,update}
}
