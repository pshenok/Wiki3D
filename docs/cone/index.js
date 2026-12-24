import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  // Scales have separate pivots where they meet the woody axis.
  const scales=part('scales',[-.97,.905,.776]),axis=part('axis',[0,1.808,0])
  const seeds=part('seeds',[.427,-.446,.637]),wings=part('wings',[1.318,-.124,.928])
  const amber=0xc57d36,ochre=0x915027,umber=0x653921,cream=0xf5c772
  const sepia=paint(0xffdc91,{opacity:.748,transparent:true,depthWrite:false})
  tube(axis,[[0,-2.617,0],[0,-1.148,0],[0,1.588,0],[0,2.137,0]],t=>.247-.177*t,umber,43,14)
  const units=[]
  for(let i=0;i<76;i++){
    const j=i/75,a=2.399963*i
    const y=-1.798+3.573*j,length=.525+1.167*sin(PI*(.135+.849*j))**.772
    const pivot=[.113*sin(a),y,.113*cos(a)]
    const g=group(scales,pivot)
    const blade=(u,v,d=0)=>{
      const w=.311*length*(.149+.846*u**.864)
      return [v*w,length*(.034*u+.117*u*u+.077*v*v*u+.065*sin(PI*u))+d,length*(u-.135*v*v*u**4)]
    }
    const c=[amber,ochre,0xad5a22,0xbd722e][i%4]
    for(const k of [0,1]){
      sheet(g,11,8,(u,v)=>blade(u,2*v-1,k?.016:-.099),k?c:umber)
      sheet(g,9,3,(u,v)=>blade(u,k?1:-1,.016-.115*v),ochre)
    }
    sheet(g,12,4,(v,d)=>blade(1,2*v-1,.016-.115*d),c)
    for(const side of [-1,1]){
      const line=points(9,t=>blade(t,.577*side,.013))
      tube(g,line,t=>.009*sin(t*PI),cream,10,5)
    }
    tube(g,points(12,t=>blade(1,t*2-1,.016)),.022,cream,13,6)
    const lip=blade(1,0,-.053)
    oval(g,lip,[.118*length,.091,.098],ochre,9)
    tube(g,[lip,[lip[0],lip[1]+.069,lip[2]+.127]],t=>.044-.039*t,umber,6,5)
    batch(g)
    const singled=i===32
    units.push({g,a,j,singled})
    if(!singled)continue
    for(const s of [-1,1]){
      const seed=oval(seeds,[s*.153,.249,.522],[.101,.133,.225],0x612411,17)
      seed.rotation.y=s*.176
      const fin=(u,v)=>[s*(.148+.145*u+.122*sin(u*PI)**.63*v),.246+.286*u+.049*sin(PI*u),.568+u*.933]
      sheet(wings,21,6,(t,v)=>fin(t,v*2-1),sepia)
      for(const k of [-1,0,1])tube(wings,points(19,t=>fin(t,k)),.012,cream,17,5)
    }
  }
  function update(t=0,id=''){
    const open=id==='seeds'||id==='wings'
    show(id,open?['seeds','wings','scales']:id==='scales'?['axis']:[])
    const lift=.45+.13*sin(.917*t)
    for(const {g,a,j,singled} of units){
      g.visible=!open||singled
      const tilt=-.223-.776*j*j-.118*sin(.929*t)
      g.rotation.set(open?0:tilt,open?0:a,0,'YXZ')
      if(singled){
        const p=[.113*sin(a),-1.798+3.573*j,.113*cos(a)]
        g.position.set(...(open?[0,0,0]:p))
        for(const h of [seeds,wings]){
          h.position.copy(g.position)
          h.rotation.copy(g.rotation)
          if(open)h.position.y=lift
          h.userData.anchor=V(h===seeds?[.153,.249,.522]:[-.201,.43,1.001]).toArray()
        }
      }
    }
    root.rotation.y=.16*sin(.873*t)
  }
  const detail=[0,.568,.861,2.447,2.039,.969]
  const frames={axis:[0,-.204,0,5.769,.281,.221],seeds:detail,wings:detail}
  const view=id=>camera(frames[id]||[0,-.128,0,6.194,.234,.314])
  update()
  return {root,targets,update,view}
}
