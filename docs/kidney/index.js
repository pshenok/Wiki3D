import {scene,points,curve,TAU} from '../lib/organics.js'
import {ink} from '../lib/forms.js'
const {sin,cos,exp,PI}=Math

const interval=.375
export const ureterStages=[
  ['Fill',0,'The circle shows a slice at the dotted line. Urine stretches the wall here.'],
  ['Squeeze',3,'The muscle tightens behind the urine, pushing it toward the bladder.'],
  ['Relax',5,'The wall relaxes. This traveling wave of squeezing is called peristalsis.']
]
function articleDiagram(article,id,refresh){
  if(id!=='ureter'||article.classList.contains('guided'))return
  const panel=document.createElement('div')
  panel.className='ureter-stages'
  panel.innerHTML='<div role="group" aria-label="Pause a muscle wave at the dotted line"></div><span></span>'
  const [row,hint]=panel.children
  const choices=ureterStages.map(([label,step])=>{
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>refresh(true,step*interval)
    row.append(button)
    return button
  })
  article.querySelector('.latin').after(panel)
  let previous
  return (t,shown,playing)=>{
    if(panel.hidden!==!shown)panel.hidden=!shown
    const step=playing?-1:t/interval%12
    const index=ureterStages.findIndex(([,n])=>Math.abs(step-n)<1e-5)
    if(index===previous)return
    previous=index
    choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    hint.textContent=index<0?'Watch the circle at the dotted line. When is the opening smallest?':ureterStages[index][2]
  }
}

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
  const cream=0xf4cc90,columns=group(cortex),cups=group(pelvis)
  columns.name='cortical columns'
  const tips=[]
  const angles=[.98,1.54,2.18,2.81,3.47,4.10,4.75,5.30]
  for(let i=0;i<angles.length;i++){
    const a=angles[i],up=i<4?1:-1
    const tip=outline(a,.38,.22)
    tips.push(tip)
    if(i){
      const gap=(a+angles[i-1])/2
      for(let j=0;j<6;j++){
        const r=.48+j*.05
        oval(columns,outline(gap+.036*sin(j*4+i),r,.053),.029,j%2?0xffca86:0xb54142,8)
      }
    }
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
    // Flare each branch toward the pyramid and leave the mouth open.
    const p=[-.13,.53*up,.24],mid=outline(a,.27,.241)
    const branch=curve([p,mid,tip])
    const mouth=branch.getPointAt(1),axis=branch.getTangentAt(1)
    const cup=(angle,u)=>{
      const r=.074+.083*u*u,h=.14*(1-u)
      return [mouth.x-h*axis.x-r*sin(angle)*axis.y,mouth.y-h*axis.y+r*sin(angle)*axis.x,mouth.z+r*cos(angle)]
    }
    tube(pelvis,branch,t=>.097+.062*t**7,cream,24,20)
    sheet(cups,24,8,(u,v)=>cup(TAU*u,v),0xbd7137,true)
    rim(cups,t=>cup(t,1),.022,0xffeac6,24)
  }
  batch(columns)
  batch(cups)
  // Loft the two sides into a single funnel, continuous with the outlet.
  const upper=curve([[-.47,0,0],[-.45,.23,0],[-.29,.56,0],[.05,.71,0],[.38,.45,0],[.6,-.13,0],[1.035,-.54,0]])
  const lower=curve([[-.47,0,0],[-.45,-.23,0],[-.29,-.56,0],[.05,-.71,0],[.34,-.69,0],[.53,-.74,0],[.745,-.88,0]])
  sheet(pelvis,32,48,(u,v)=>{
    const a=upper.getPoint(v),b=lower.getPoint(v),w=(1+cos(TAU*u))/2
    const depth=(.274-.05*v)*Math.sqrt(1-(1-v)**9)
    return [a.x*w+b.x*(1-w),a.y*w+b.y*(1-w),.22-.03*v+depth*sin(TAU*u)]
  },cream,true)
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
  // Mark the path from the striped pyramids into their cups, then
  // magnify a single route through the funnel to the start of the ureter.
  const collecting=group(medulla),routeView=group(pelvis)
  collecting.name='pyramid flow'
  routeView.name='collecting route'
  const gold=ink(0xffe657),brown=ink(0x78350d)
  const markers=angles.map(()=>oval(collecting,[0,0,0],.075,gold,14))
  const outlet=curve([tips[2],outline(angles[2],.27,.24),[-.13,.53,.24],[.06,.045,.22],[.375,-.32,.19],[.89,-.71,.19],[1.28,-1.14,.2]])
  const trace=curve(points(56,u=>{
    const p=outlet.getPointAt(u)
    return [p.x,p.y,p.z+.19+.12*sin(PI*u)]
  }))
  // Match the last ring of the funnel exactly at the color change.
  sheet(routeView,32,12,(u,v)=>{
    const w=(1-.18*v)*cos(TAU*u)
    return [.89+.39*v+.145*w,-.71-.43*v+.17*w,.19+.01*v+.224*(1-.18*v)*sin(TAU*u)]
  },0xffb037,true)
  tube(routeView,trace,.031,brown,56)
  const pointer=group(routeView)
  pointer.name='to ureter'
  tube(pointer,[[-.101,0,0],[.102,0,0]],u=>.103*(1-u),brown,2,20)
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
  // A magnified cross section stays at one level while the wave passes it.
  // Sample the middle mesh row directly, including the fluid boundary.
  const slice=group(section,[-2.54,0,0])
  slice.name='fixed slice'
  // Adjacent flat rings keep the same cut visible from either side.
  function ring(name,color){
    const mesh=sheet(slice,48,1,(u,v)=>[v*cos(TAU*u),v*sin(TAU*u),0],ink(color),true)
    mesh.name=name
    const pos=mesh.geometry.attributes.position
    const unit=pos.array.slice()
    return (inner,outer)=>{
      for(let i=0;i<pos.count;i+=2){
        const x=1.35*unit[3*(i+1)],y=1.35*unit[3*(i+1)+1]
        pos.setXYZ(i,x*inner,y*inner,0)
        pos.setXYZ(i+1,x*outer,y*outer,0)
      }
      pos.needsUpdate=true
    }
  }
  const wall=ring('wall',0xef8667),lining=ring('rim',0xffdab3)
  const opening=ring('opening',0x612a32),urine=ring('fluid',0xffbe15)
  for(let i=0;i<6;i++)oval(section,[-1.53+.15*i,0,.04],.033,white,8)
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
      if(i===rows/2){
        wall(inner+.05,outer)
        lining(inner,inner+.05)
        opening(liquid,inner)
        urine(0,liquid)
      }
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
  const frames={cortex:[-.57,0,-.47,7.65],medulla:[-.54,0,.145,7.56],vessels:[.16,0,.32,7.04]}
  function update(t=0,id=''){
    show(id,id==='medulla'?['cortex','pelvis']:id==='cortex'?['medulla']:[])
    columns.visible=id==='cortex'
    collecting.visible=id==='medulla'
    routeView.visible=id==='pelvis'
    if(collecting.visible){
      const u=(t/3+.0625)%1
      markers.forEach((m,i)=>m.position.set(...outline(angles[i],.695-.34*u,.32+.11*u)))
    }
    if(routeView.visible){
      const u=.03+.94*((t/4.5+1/24)%1),d=trace.getTangentAt(u)
      pointer.position.copy(trace.getPointAt(u))
      pointer.position.z+=.075
      pointer.rotation.z=Math.atan2(d.y,d.x)
    }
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
    root.rotation.y=section.visible||routeView.visible?0:.16*sin(.41*t)
  }
  function view(id,aspect=1){
    if(id==='pelvis')return camera([.05,0,.28,3.36,0,.035])
    if(id==='ureter')return camera([-.96,0,0,5.52,.06,.035])
    const [x,y,z,span]=frames[id]||[.08,-.12,-.11,8.14/Math.min(1.19,Math.max(1,1/aspect))]
    return camera([x,y,z,span,.217,.115])
  }
  update()
  return {root,targets,update,view,interval,articleDiagram}
}
