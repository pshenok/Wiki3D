import {scene} from '../lib/organics.js'
export function create(){
  const {root,targets,part,oval,tube,camera,batch}=scene()
  const eyes=part('eyes',[0,0.42,1.411])
  const legs=part('legs',[1.511,-0.25,0.013])
  const abdomen=part('abdomen',[0,0.207,-1.262])
  const dark=0x202638,slate=0x3a4149,jet=0x050615,white=0xffedd1
  oval(eyes,[0,.147,.604],[1.13,.944,1.148],dark,30)
  oval(abdomen,[0,.092,-1.248],[.949,.881,1.231],slate,31)
  oval(abdomen,[0,.946,-1.283],[.231,.053,.241],0xff762c)
  for(const d of [-1,1]){
    for(const [x,y,z,r] of [[.345,.508,1.559,.365],[.851,.447,1.253,.177],[1.057,.51,.733,.081],[.957,.531,.205,.133]]){
      oval(eyes,[d*x,y,z],r*1.092,0xa57957,26)
      oval(eyes,[d*(x+.036),y+.014,z+.049],r,jet,25)
      oval(eyes,[d*(x+.056),y+.39*r,z+.049+.897*r],r*.154,white,12)
    }
    oval(eyes,[d*.24,-.208,1.623],[.219,.356,.191],0x04b998,19)
    oval(eyes,[d*.589,-.153,1.735],[.158,.291,.155],white)
    for(let k=0;k<3;k++)oval(abdomen,[d*(.533+.106*k),.782-.193*k,-1.801+.352*k],[.12,.082,.162],white)
    for(let k=0;k<4;k++){
      const u=1.36-k*.923,v=k===0?.184:.129
      const a=[d*.731,-.141,.71-k*.34],b=[d*(1.96-.194*u*u),.386,u],c=[d*(2.418-.223*u*u),-.778,1.505*u],e=[d*(2.776-.24*u*u),-.991,1.742*u]
      tube(legs,[a,b],v,dark,9,10)
      oval(legs,b,v*1.117,white)
      tube(legs,[b,c],t=>v*(1-.206*t),slate,13,10)
      oval(legs,c,.787*v,white)
      tube(legs,[c,e],t=>v*(.787-.523*t),dark,7,9)
    }
  }
  for(const g of Object.values(targets))batch(g)
  const frames={"eyes":[0,0.42,1.411,3.061,0.297,0.135],"legs":[1.511,-0.25,0.013,4.517,0.471,0.71],"abdomen":[0,0.207,-1.262,3.492,1.081,0.682]}
  const update=(t=0,id='')=>{root.rotation.y=id?0:.137*Math.sin(t*.621)}
  function view(id,aspect=1){
    const [x,y,z,w,h,yaw,pitch]=[0,0,0,7.46,5.91,0.568,0.474]
    return camera(frames[id]||[x,y,z,Math.max(w/aspect,h)*Math.min(1,aspect),yaw,pitch])
  }
  return {root,targets,view,update}
}
