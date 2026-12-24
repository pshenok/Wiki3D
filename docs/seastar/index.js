import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const arms=part('arms',[-1.975,.47,.419]),tips=part('eyes',[2.986,.941,.094])
  const feet=part('feet',[1.239,-1.697,-.509]),mouth=part('mouth',[0,0,-.392])
  const red=0xcf3935,coral=0xf3692d,cream=0xffd187,gold=0xe99639

  const pos=(a,x,y,z)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
  const rows=[]
  oval(arms,[0,0,0],[1.225,1.225,.483],coral,35)
  oval(mouth,[0,0,-.404],[.368,.368,.144],cream,25)
  oval(mouth,[0,0,-.482],[.211,.211,.109],0x5a1f26,22)
  for(let j=0;j<5;j++){
    const a=j*TAU/5+PI*.1
    const at=(u,b)=>{
      const v=1-u,r=.847*v**.86+.062
      return pos(a,.479+2.932*u,r*cos(b),(.523*v**.732+.036)*sin(b)+.097*sin(u*TAU))
    }
    sheet(arms,45,26,(u,v)=>at(u,v*TAU),j%2?coral:0xe96029)
    for(let i=0;i<15;i++){
      const u=.05+i*.062,r=.115-.073*u
      for(const b of [.081,.56,1.122,1.57,2.02,2.58,3.06]){
        const p=at(u,b)
        oval(arms,p,r,red,8)
        p[2]+=.049
        oval(arms,p,.65*r,b===1.57?0xffed91:cream,7)
      }
    }
    oval(tips,pos(a,3.411,0,0),.104,0x79232d,12)
    oval(tips,pos(a,3.442,0,.061),.076,0xe42d24,11)
    const g=group(feet)
    rows.push(g)
    for(const s of [-1,1]){
      for(let i=0;i<18;i++){
        const u=.038+i*.052
        const p=at(u,1.5*PI+s*.309)
        const end=[p[0]+.071*cos(a),p[1]+.071*sin(a),p[2]-.272+.065*u]
        tube(g,[p,end],.051-.012*u,cream,5,7)
        oval(g,end,[.074,.074,.043],gold,8)
      }
      tube(mouth,[[0,0,-.429],pos(a,.219,s*.105,-.492),pos(a,.452,s*.107,-.499)],.052,gold,14)
    }
    batch(g)
  }
  for(const g of [arms,tips,mouth])batch(g)
  function update(t=0,id=''){
    show(id,id?['arms','feet','eyes','mouth']:[])
    rows.forEach((g,i)=>g.scale.z=1+.083*sin(3.41*t+i*1.232))
    root.rotation.z=.081*sin(.722*t)
  }
  const frames={eyes:[2.892,.938,.012,1.714,.458,.186],feet:[-.02,.127,-.268,7.981,PI,-.515],mouth:[0,0,-.34,2.074,PI,-.196],arms:[0,.021,0,8.13,.19,.205]}
  const view=id=>camera(frames[id]||[0,.164,0,8.031,-.146,.224])
  update()
  return {root,targets,update,view}
}
