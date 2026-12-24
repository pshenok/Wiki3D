import {scene} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,oval,tube,sheet,camera,batch}=scene()
  const covers=part('covers',[0.648,0.752,-0.647])
  const shield=part('shield',[0,0.54,1.076])
  const legs=part('legs',[0.829,-0.546,0.38])
  const ink=0x121326,orange=0xf64e16,pale=0xfff2cf
  oval(legs,[0,-.271,-.131],[1.296,.479,1.767],ink,26)
  oval(shield,[0,.092,1.618],[.741,.539,.716],ink,24)
  oval(shield,[0,.254,1.069],[1.197,.639,.77],pale,24)
  oval(shield,[0,.309,1.042],[1.142,.636,.716],ink,27)
  for(const d of [-1,1]){
    oval(shield,[d*.613,.154,1.93],[.162,.215,.197],0x333746)
    tube(shield,[[d*.378,.184,2.044],[d*.573,.359,2.386],[d*.995,.524,2.627]],.039,ink)
    oval(shield,[d*.995,.524,2.627],.079,ink)
    tube(shield,[[d*.687,.743,1.18],[d*.502,.787,1.446],[d*.374,.752,1.544]],.067,pale)
    // Each spotted cover occupies one half of the convex back.
    function point(a,b,r=1){
      return [d*(.029+1.631*r*cos(a)*cos(b)),.011+1.356*r*sin(a)*cos(b),-.378+1.946*r*sin(b)]
    }
    sheet(covers,31,41,(u,v)=>point(u*PI/2,(v-.5)*PI),orange)
    for(const [a,b] of [[.581,-.734],[1.208,-.566],[.298,-.234],[.884,.023],[1.304,.423],[.537,.544]]){
      sheet(covers,23,6,(u,v)=>point(a+.139*v*cos(2*PI*u),b+.124*v*sin(2*PI*u),1.01),ink)
    }
    for(let i=-1;i<=1;i++){
      const path=[[d*.817,-.296,.87*i],[d*1.574,-.363,1.286*i],[d*1.953,-.862,1.587*i],[d*2.19,-.913,1.732*i]]
      for(let j=0;j<3;j++)tube(legs,path.slice(j,j+2),.117-.027*j,ink,8)
      oval(legs,path[1],.122,0x414759)
      oval(legs,path[2],.097,ink)
    }
  }
  for(const g of Object.values(targets))batch(g)
  const frames={"covers":[0.648,0.752,-0.647,4.171,0.896,0.914],"shield":[0,0.54,1.076,2.958,0.351,0.621],"legs":[0.829,-0.546,0.38,3.187,0.744,-0.582]}
  const update=(t=0,id='')=>{root.rotation.y=id?0:.137*Math.sin(t*.621)}
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0,0.156,6.784,6.248,0.785,0.765]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  return {root,targets,view,update}
}
