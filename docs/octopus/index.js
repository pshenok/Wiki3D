import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const mantle=part('mantle',[-.56,2.03,.73]),eyes=part('eyes',[.72,.67,.776])
  const arms=part('arms',[-2.37,-.793,.25]),suckers=part('suckers',[1.59,-1.91,1.65])
  const siphon=part('siphon',[.972,.241,.901])
  const brick=0xb33039,orange=0xe75536,copper=0xcd3e30,salmon=0xff9560,cream=0xffd596,ink=0x201227
  const bulb=group(mantle,[0,.61,0])
  function hood(a,v){
    const r=sin(v*PI)*(.945-.119*cos(v*PI))
    return [r*sin(a),1.04-1.21*cos(v*PI),r*cos(a)-.31*v]
  }
  sheet(bulb,54,31,(u,v)=>hood(TAU*u,v),orange,true)
  for(let j=0;j<144;j++){
    const v=.25+(j%19)*.036
    oval(bulb,hood(j*2.397,v),.026+.033*(.5+.5*cos(j*134.29)),j%3?copper:salmon,7)
  }
  batch(bulb)
  oval(arms,[0,.34,0],[.91,.74,.924],copper,31)
  for(const s of [-1,1]){
    const g=group(eyes,[s*.615,.647,.567])
    g.rotation.y=s*.493
    oval(g,[0,0,0],[.359,.379,.265],brick,22)
    oval(g,[0,.012,.138],[.255,.257,.227],0xffae2b,23)
    oval(g,[0,0,.336],[.222,.066,.049],ink,21)
    oval(g,[-.077,.085,.345],.04,0xfffcee,11)
  }
  const vent=[[.27,-.01,.08],[.627,.077,.498],[1.043,.227,.963]]
  tube(siphon,vent,u=>.231-.097*u,salmon,22,18)
  const dir=V(vent[2]).sub(V(vent[1])).normalize()
  oval(siphon,vent[2],[.121,.121,.024],ink,22).quaternion.setFromUnitVectors(V([0,0,1]),dir)
  const flow=[]
  for(let i=0;i<4;i++)flow.push(oval(siphon,[0,0,0],.043,0x6ce3f4,8))
  const swivel=[]
  for(let j=0;j<8;j++){
    const a=TAU*(j+.53)/8
    const arm=group(arms),cups=group(suckers)
    const A=j*.71,h=.16*cos(3.07*j),len=.18*cos(1.41*j)
    const line=curve([[.35,0,.33],[.804,-.34,.243],[1.23,-1.24,.119],[1.66,-1.61+.31*sin(A),-.074],
      [2.39+len,-1.42+h,-.23],[2.967+len,-.9+h*3,-.28],[2.896+len,-.42+h*3,-.162],[2.568+len,-.49+h*3,.077],[2.612+len,-.826+h*3,.161]])
    tube(arm,line,t=>.424*(1-t)**1.32+.022,j%3?orange:copper,76,16)
    for(let i=0;i<18;i++){
      const v=.108+.0401*i,r=.424*(1-v)**1.32+.022
      const p=line.getPointAt(v),u=line.getTangentAt(v),n=V([u.y,-u.x,0]).normalize()
      for(const s of [1,-1]){
        const d=n.clone().multiplyScalar(.731).add(V([0,0,s*.687])).normalize()
        const c=p.clone().addScaledVector(d,r*.959)
        for(const [off,k,col] of [[0,1,cream],[.085,.61,brick]]){
          const disc=oval(cups,c.clone().addScaledVector(d,off*r).toArray(),[.275*r*k,.275*r*k,.123*r*k],col,8)
          disc.quaternion.setFromUnitVectors(V([0,0,1]),d)
        }
      }
    }
    batch(cups)
    swivel.push({a,arm,cups})
  }
  function update(t=0,id=''){
    show(id,id==='suckers'?['arms']:id==='siphon'?['eyes','mantle','arms']:[])
    const q=(1+sin(t*2.27))*.5
    bulb.scale.set(1-.074*q,1+.063*q,1-.074*q)
    for(const {a,arm,cups} of swivel){
      for(const g of [arm,cups])g.rotation.set(0,a-PI/2,.11*sin(a*3+1.46*t),'YXZ')
    }
    flow.forEach((m,i)=>{
      const u=((t*1.35+i/4)%1)
      m.position.copy(V(vent[2])).addScaledVector(dir,.84*u)
      m.scale.setScalar((.032+.033*u)*q)
    })
    root.rotation.y=.078*sin(.641*t)
  }
  const frames={mantle:[0,1.72,0,3.58,.345,.109],arms:[0,-.64,0,7.96,.205,1.19],eyes:[0,.665,.54,2.56,.21,.127],
    suckers:[0,-1.22,0,7.37,.115,-1.34],siphon:[1.1,.263,1.024,2.422,.359,.289]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.29,0,8.08/Math.min(1.14,Math.max(1,aspect)),.22,.254])
  update()
  return {root,targets,update,view}
}
