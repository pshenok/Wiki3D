import {scene,points,curve,TAU} from '../lib/organics.js'
import {ink} from '../lib/forms.js'
const {sin,cos,exp,PI}=Math

// A frontal cut through a kidney. Distinct colors separate the paths of
// blood and urine. The pyramids and collecting spaces are schematic.
export function create(){
  const {root,targets,part,group,paint,oval,tube,rim,sheet,batch,show,camera}=scene()
  const cortex=part('cortex',[-1.26,2.52,.08])
  const medulla=part('medulla',[-1.29,-.76,.135])
  const pelvis=part('pelvis',[.16,-1.03,.35])
  const ureter=part('ureter',[1.48,-2.65,.15])
  const vessels=part('vessels',[2.47,.88,.62])
  const outline=(a,r,z)=>{
    const q=cos(a),p=sin(a)
    const x=1.99*q*(1+.055*sin(3*a))-.87*exp(-9*p*p)*Math.max(q,0)
    return [-.54+r*x,3.12*r*p,z]
  }
  const flush=(color,k=.23)=>paint(color,{emissive:color,emissiveIntensity:k})
  const red=0xba373d
  sheet(cortex,92,22,(u,v)=>outline(TAU*u,cos(v*PI/2),-1.53*sin(v*PI/2)),red,true)
  sheet(cortex,92,2,(u,v)=>outline(TAU*u,v,.018),flush(0xd96854),true)
  rim(cortex,a=>outline(a,.998,.005),.046,0xffb488,92)
  rim(cortex,a=>outline(a,.932,.025),.041,0xb74139,92)
  sheet(cortex,92,2,(u,v)=>outline(TAU*u,v*.761,.03),flush(0xee9974),true)
  for(let i=0;i<156;i++){
    const a=i*2.399963
    oval(cortex,outline(a,.837+.084*sin(51*a),.047),.026+.018*cos(39*a)**2,i%2?0xffbc88:0xb43d3e,6)
  }
  // A renal pyramid has a broad base toward the cortex and a narrow
  // apex pointing into a small cup. Each cup joins the collecting system.
  const cream=0xffdfa2
  const angles=[.98,1.54,2.18,2.81,3.47,4.10,4.75,5.30]
  for(let i=0;i<angles.length;i++){
    const a=angles[i],up=i<4?1:-1
    const tip=outline(a,.38,.22)
    const flank=(u,v)=>{
      const angle=a+(u-.5)*(.166+.345*v)
      return outline(angle,.38+.37*v,.198-.102*v+.068*sin(PI*u))
    }
    sheet(medulla,18,6,flank,i%2?0xa23846:0xb44241)
    sheet(medulla,18,6,(u,v)=>{const [x,y]=flank(u,v);return [x,y,.065]},0x9a3541)
    for(const j of [0,1]){
      sheet(medulla,16,1,(u,v)=>{const [x,y,z]=flank(j,u);return [x,y,.065+v*(z-.065)]},red)
      sheet(medulla,16,1,(u,v)=>{const [x,y,z]=flank(u,j);return [x,y,.065+v*(z-.065)]},red)
    }
    for(let j=1;j<8;j++)
      tube(medulla,points(8,t=>flank(j/8,.02+t*.96)),.016,j%2?0xf69775:0xe77359,8,5)
    const p=[-.13,.53*up,.24]
    const mid=outline(a,.27,.241)
    tube(pelvis,[p,mid,tip],t=>.116+.066*Math.pow(t,6),cream,20,10)
    tube(pelvis,points(10,t=>outline(a+(t-.5)*.218,.343+.023*Math.abs(2*t-1),.273)),.038,0xfff2ca,12)
    oval(pelvis,tip,[.166,.154,.175],cream)
  }
  oval(pelvis,[.026,.015,.22],[.597,.826,.246],cream,22)
  tube(pelvis,[[-.113,.36,.193],[.291,-.25,.176],[.89,-.71,.19]],t=>.22+.183*(1-t),cream)
  const drain=curve([[.851,-.673,.19],[1.38,-1.32,.204],[1.544,-2.21,.18],[1.45,-3.41,.12]])
  const whole=group(ureter)
  tube(whole,drain,t=>.154+.087*(1-t)**3,0xffbc62,45,14)
  tube(whole,points(35,t=>{const v=drain.getPoint(t);return [v.x,v.y,v.z+.153]}),.044,0xffeca8)
  const drops=[],routes=[]
  // The renal vein lies in front of the renal artery at the hilum.
  for(const sign of [-1,1]){
    const hue=sign===1?0xe82f38:0x2883ca
    const z=sign===1?.58:.82
    const y=.52+sign*.312
    const fork=[.43,y-.22,z]
    const trunk=curve([[2.94,y,z],[1.95,y-.11,z],[1.25,y-.074,z],fork])
    tube(vessels,trunk,t=>.221-.079*t,hue,33,13)
    oval(vessels,fork,.142,hue,16)
    const route={sign,trunk}
    routes.push(route)
    const aperture=t=>[2.941,y+.216*cos(t),z+.216*sin(t)]
    rim(vessels,aperture,.029,sign>0?0xfc8581:0x72c5fe,22)
    oval(vessels,[2.93,y,z],[.025,.21,.21],sign>0?0x8c1b25:0x114077)
    for(let j=0;j<7;j++){
      const a=(angles[j]+angles[j+1])*.5+.042*sign
      // Offset the two arcs at each pyramid base so neither hides the other.
      const arc=angle=>outline(angle,.742+.023*sign,.194)
      const dest=arc(a)
      const turn=outline(a,.386,.468)
      const branch=curve([fork,[.08,.053+sign*.106+sin(a)*.44,.492+sign*.04],turn,dest])
      tube(vessels,branch,t=>.026+.057*(1-t),hue,22,8)
      if(j===3)route.branch=branch
      tube(vessels,points(11,t=>arc(a+(t-.5)*.408)),.023,hue,12,5)
    }
  }
  batch(whole)
  for(const o of Object.values(targets))batch(o)
  const flow=group(vessels),white=ink(0xffffff)
  flow.name='blood flow'
  rim(flow,a=>outline(a,.998,-.06),.022,ink(0xc17774),96)
  for(const route of routes){
    const arrow=route.arrow=group(flow)
    arrow.name=route.sign>0?'inflow':'outflow'
    tube(arrow,[[-.24,0,0],[.04,0,0]],.046,white,2)
    tube(arrow,[[.04,0,0],[.26,0,0]],u=>.151*(1-u),white,2,16)
    batch(arrow)
    route.dot=oval(flow,[0,0,0],.064,white,16)
    route.dot.name=arrow.name+' branch'
  }
  for(let j=0;j<2;j++)drops.push(oval(whole,[0,0,0],[.07,.11,.07],flush(0xfffb8a,.53),10))
  // Longitudinal section of a short segment. Move one contraction down
  // the wall per cycle. The next wave enters as the previous one leaves.
  const section=group(ureter),layers=[],length=4.8,rows=96
  section.name='ureter section'
  const layer=(name,n,color,at,loop=false)=>{
    const initial=(u,v)=>at(length*(.5-u),v,.46,.68,.42)
    const m=loop?sheet(section,n,rows,(v,u)=>initial(u,v),color,true):sheet(section,rows,n,initial,color)
    m.name=name
    layers.push({geo:m.geometry,n,loop,at})
  }
  layer('lining',26,0x9b4440,(y,v,r)=>[-r*cos(PI*v),y,-r*sin(PI*v)])
  layer('outside',26,0xe2885b,(y,v,r,s)=>[s*cos(PI*v),y,-s*sin(PI*v)])
  for(const side of [-1,1]){
    layer('muscle',3,0xef8667,(y,v,r,s)=>[side*(r+.05)+(s-r-.05)*(side>0?v:v-1),y,0])
    layer('inner edge',2,0xffdab3,(y,v,r)=>[side*r+.05*(side>0?v:v-1),y,0])
  }
  layer('urine',24,0xffbe15,(y,v,r,s,f)=>[f*cos(TAU*v),y,f*sin(TAU*v)],true)
  const squeeze=[],down=group(section),blue=ink(0x60d9ff)
  down.name='toward bladder'
  tube(down,[[0,.32,0],[0,-.06,0]],.062,white,2)
  tube(down,[[0,-.06,0],[0,-.35,0]],u=>.185*(1-u),white,2,16)
  batch(down)
  for(const side of [-1,1]){
    const g=group(section)
    tube(g,[[side*1.38,0,0],[side*.83,0,0]],.066,blue,2)
    tube(g,[[side*.83,0,0],[side*.51,0,0]],u=>.18*(1-u),blue,2,16)
    batch(g)
    squeeze.push(g)
  }
  function contract(t){
    const wrap=d=>d-length*Math.floor(d/length+.5)
    const wave=wrap(1.2-length*(t/4.5%1))
    for(let i=0;i<=rows;i++){
      const y=length*(.5-i/rows)
      const d=wrap(y-wave),ahead=wrap(d+1.07)
      const packet=Math.max(0,1-(ahead/.86)**2)
      const inner=.32-.29*exp(-10*d*d)+.19*packet
      // Keep wall area constant as the passage narrows. Bound the liquid
      // by the lining even as the ends of the wave cross the cut planes.
      const outer=Math.sqrt(inner*inner+.26)
      const liquid=Math.min(inner-.018,.487*Math.sqrt(packet))
      for(const {geo,n,loop,at} of layers){
        const pos=geo.attributes.position
        for(let j=0;j<(loop?n:n+1);j++){
          const k=loop?j*(rows+1)+i:i*(n+1)+j
          pos.setXYZ(k,...at(y,j/n,inner,outer,liquid))
        }
      }
    }
    for(const {geo} of layers){
      geo.attributes.position.needsUpdate=true
      geo.computeVertexNormals()
    }
    for(const g of squeeze){
      g.position.y=wave
      g.visible=Math.abs(wave)<length/2-.18
    }
    down.position.set(.96,wrap(wave-1.07),0)
    down.visible=Math.abs(down.position.y)<length/2-.35
  }
  const frames={cortex:[-.57,0,-.47,7.65],medulla:[-.54,0,.145,7.56],pelvis:[.06,0,.243,3.39],vessels:[.16,0,.32,7.04]}
  function update(t=0,id=''){
    show(id,id==='medulla'?['cortex']:[])
    section.visible=id==='ureter'
    whole.visible=!section.visible
    if(section.visible)contract(t)
    flow.visible=id==='vessels'
    if(flow.visible){
      const phase=(t/3+.0625)%1
      for(const {sign,trunk,branch,arrow,dot} of routes){
        const u=sign>0?phase:1-phase
        const x=.12+.76*u,tangent=trunk.getTangentAt(x)
        arrow.position.copy(trunk.getPointAt(x))
        arrow.position.z+=.25-.079*x
        arrow.rotation.z=Math.atan2(sign*tangent.y,sign*tangent.x)
        dot.position.copy(branch.getPointAt(u))
        dot.position.z+=.10-.057*u
        dot.scale.setScalar(.079*sin(PI*u)**.35)
      }
    }
    drops.forEach((m,j)=>{
      const u=(t*.29+j*.5+.12)%1
      m.position.copy(drain.getPointAt(u))
      m.position.z+=.173
      m.scale.setScalar(.074*sin(PI*u))
    })
    root.rotation.y=section.visible?0:.16*sin(.41*t)
  }
  function view(id,aspect=1){
    if(id==='ureter')return camera([0,0,0,5.52,.13,.075])
    const [x,y,z,span]=frames[id]||[.08,-.12,-.11,8.14/Math.min(1.19,Math.max(1,1/aspect))]
    return camera([x,y,z,span,.217,.115])
  }
  update()
  return {root,targets,update,view,interval:.375}
}
