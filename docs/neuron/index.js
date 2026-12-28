import * as T from '../lib/three.module.min.js'

// One stylized multipolar neuron. Segment lengths and axon thickness
// are compressed and enlarged respectively to make the whole path visible.
const {PI,cos,sin}=Math
const V=p=>new T.Vector3(...p)
const tint=(color,roughness=.33)=>new T.MeshStandardMaterial({color,roughness,metalness:.08})
function mesh(g,geo,paint){
  const m=new T.Mesh(geo,paint)
  g.add(m)
  return m
}
function bead(g,p,r,paint,n=10){
  const m=mesh(g,new T.SphereGeometry(1,n,Math.round(.65*n)),paint)
  m.position.copy(p)
  if(Array.isArray(r))m.scale.set(...r)
  else m.scale.setScalar(r)
  return m
}
// Taper the cross section along a smooth centerline.
function fiber(g,path,radius,paint,n=10,sides=6){
  const geo=new T.TubeGeometry(path,n,1,sides,false)
  const {position,normal}=geo.attributes
  for(let i=0;i<position.count;i++){
    const t=Math.floor(i/(sides+1))/n,d=radius(t)-1
    position.setXYZ(i,position.getX(i)+d*normal.getX(i),position.getY(i)+d*normal.getY(i),position.getZ(i)+d*normal.getZ(i))
  }
  return mesh(g,geo,paint)
}
// Five sheaths leave four internal gaps. Each half step alternates
// between an exposed node and the insulated stretch that follows it.
const interval=.7,first=.126,pitch=.166,width=.14
const gap=i=>first+width+(pitch-width)/2+i*pitch
// After the terminal flash the next impulse starts near the cell body.
const stops=[...Array.from({length:8},(_,i)=>gap(i/2)),1.064,1.35+gap(-.5)]
const phase=t=>t/interval%stops.length
const stage=t=>Math.round(phase(t))%stops.length
function propagation(t){
  const p=phase(t),i=Math.floor(p)
  const next=stops[i+1]??1.35+stops[0]
  return (stops[i]+(next-stops[i])*(p-i))%1.35
}
function articleDiagram(article,id,refresh){
  if(id!=='myelin'||article.classList.contains('guided'))return
  const panel=document.createElement('div')
  panel.className='node-study'
  panel.innerHTML='<div role="group" aria-label="Pause at a node of Ranvier"></div><span></span>'
  const [row,caption]=panel.children
  const choices=Array.from({length:4},(_,i)=>{
    const button=document.createElement('button')
    button.textContent='Gap '+(i+1)
    button.onclick=()=>refresh(true,2*i*interval)
    row.append(button)
    return button
  })
  article.querySelector('.latin').after(panel)
  let previous
  return (t,shown)=>{
    if(panel.hidden!==!shown)panel.hidden=!shown
    const index=stage(t)
    if(index===previous)return
    previous=index
    choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===2*i)))
    caption.textContent=index===8?'The signal reaches the branching tips beyond this view.':
      index===9?'A new signal starts near the cell body.':
      index===7?'Current spreads toward the branching tips.':
      index%2?'Current spreads inside the axon under the blue insulation.':
      'The axon regenerates the signal at the gap inside the yellow ring.'
  }
}
export function create(){
  const root=new T.Group(),targets={}
  const part=(id,p)=>{
    const g=targets[id]=new T.Group()
    g.userData.anchor=p
    g.name=id
    root.add(g)
    return g
  }
  const soma=part('soma',[-2.76,.38,.61])
  const dendrites=part('dendrites',[-3.83,1.16,.05])
  const axon=part('axon',[-1.61,.44,0])
  const myelin=part('myelin',[1.22,-.69,.11])
  const terminals=part('terminals',[4.37,-.38,.07])
  const coral=tint(0xf68554),amber=tint(0xffb557),pink=tint(0xe35a50),gold=tint(0xffd671)
  const center=V([-2.72,.48,0])
  const body=bead(soma,center,[.79,.75,.63],coral,38)
  const pos=body.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const f=1+.055*sin(6*x+2*y)*cos(6*y-2*z)+.033*sin(8*y+3*z)
    pos.setXYZ(i,x*f,y*f,z*f)
  }
  body.geometry.computeVertexNormals()
  // Expose the nuclear region through a small window on the near face.
  bead(soma,V([-2.77,.49,.50]),[.445,.424,.218],pink,26)
  bead(soma,V([-2.77,.49,.54]),[.37,.365,.233],tint(0x7130a7),24)
  bead(soma,V([-2.84,.54,.754]),.128,tint(0xe395ec),14)
  for(let i=0;i<14;i++){
    const a=i*2*PI/14
    bead(soma,V([-2.77+.413*cos(a),.49+.39*sin(a),.609]),.033,amber,7)
  }

  // Each branch forks into thinner branches. A seed keeps the same
  // morphology across devices and resets.
  let seed=1237
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296-.5
  function arbor(g,p,angle,l,r,depth,axonal=false){
    const end=p.clone().add(V([l*cos(angle),l*sin(angle),noise()*l*.78]))
    if((!axonal&&depth===3&&angle>2.3&&angle<3)||(axonal&&depth===2&&angle===.52))g.userData.anchor=end.toArray()
    const path=new T.CatmullRomCurve3([p,...[.34,.7].map(t=>p.clone().lerp(end,t).add(V([noise()*.22,noise()*.24,noise()*.18]))),end])
    const paint=axonal?coral:depth===0?amber:coral
    fiber(g,path,t=>r*(.30+.70*(1-t)**2),paint,depth>1?13:7)
    if(depth){
      for(const sign of [-1,1]){
        const a=angle+sign*(.44+.3*noise())
        arbor(g,end,a,l*(.69+.22*noise()),r*.53,depth-1,axonal)
      }
    }else if(axonal)bead(g,end,[.136,.114,.115],gold,12)
    else bead(g,end,.027,amber,6)
  }
  for(let i=0;i<8;i++){
    const a=.79+i*.65
    const p=center.clone().add(V([.51*cos(a),.51*sin(a),noise()*.5]))
    arbor(dendrites,p,a,.861+.16*noise(),.207,3)
  }
  const path=new T.CatmullRomCurve3([
    [-2.22,.47,0],[-1.58,.44,0],[-.79,.40,.08],[.19,.08,.15],[1.28,-.68,.11],[2.15,-.90,-.05],[3.27,-.71,0]
  ].map(V))
  fiber(axon,path,t=>.117+.29*Math.exp(-t*30),pink,80,16)
  const nodes=[],rings=tint(0xd1fcff)
  const point=t=>path.getPointAt(t)
  for(let i=0;i<5;i++){
    const start=first+i*pitch,stop=start+width
    const sub=new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>point(start+(stop-start)*j/8)))
    const paint=tint(0x5cbde4,.25)
    const radius=t=>.124+.115*(sin(PI*t)**.39)
    fiber(myelin,sub,radius,paint,22,16)
    for(const t of [.061,.13,.87,.939]){
      const rim=mesh(myelin,new T.TorusGeometry(radius(t),.014,5,16),rings)
      rim.position.copy(sub.getPointAt(t))
      rim.quaternion.setFromUnitVectors(V([0,0,1]),sub.getTangentAt(t))
    }
    if(!i)continue
    const node=gap(i-1)
    const color=tint(0xfd8d48)
    bead(axon,point(node),.139,color,10).name='node'
    nodes.push({paint:color,pos:node})
  }
  const branch=point(1)
  for(const angle of [-1.04,-.26,.52,1.26])arbor(terminals,branch,angle,.76,.122,2,true)
  // Symbols mark electrical activity. The insulating sheaths stay blue.
  const yellow=new T.MeshBasicMaterial({color:0xffdd48})
  const ring=mesh(axon,new T.TorusGeometry(.29,.038,8,36),yellow)
  ring.name='active node'
  const arrow=new T.Group()
  arrow.name='current direction'
  axon.add(arrow)
  mesh(arrow,new T.CylinderGeometry(.037,.037,.36,10),yellow).position.y=-.08
  mesh(arrow,new T.ConeGeometry(.118,.21,14),yellow).position.y=.19
  targets.myelin.userData.anchor=point(.69).toArray()
  function update(t=0,id='',aspect=1){
    const u=propagation(t),index=stage(t)
    const signal=s=>Math.exp(-((u-s)**2)/.002)
    ring.visible=index<=6&&index%2===0
    arrow.visible=index%2===1
    if(ring.visible){
      ring.position.copy(point(stops[index]))
      ring.position.z+=.28
      ring.scale.setScalar(.86+.14*signal(stops[index]))
    }
    if(arrow.visible){
      // Keep the arrow over the insulated stretch as current spreads.
      const at=stops[index]%1.35+(phase(t)-index)*.082
      const d=path.getTangentAt(at)
      arrow.position.copy(point(at))
      arrow.position.x-=.46*d.y
      arrow.position.y+=.46*d.x
      arrow.rotation.z=Math.atan2(d.y,d.x)-PI/2
    }
    for(const {paint,pos} of nodes){
      paint.emissive.setHex(0xffc76e)
      paint.emissiveIntensity=signal(pos)*1.95
    }
    gold.emissive.setHex(0xff952c)
    gold.emissiveIntensity=signal(1.064)*1.93
    for(const [key,g] of Object.entries(targets))g.visible=!id||key===id
    if(id==='myelin')axon.visible=true
    if(id==='dendrites')soma.visible=true
    root.rotation.y=.101*sin(t*.4)
    // Fit a portrait screen by turning the whole neuron instead of shrinking it.
    root.rotation.z=aspect<.87&&(!id||id==='myelin'||id==='axon')?-1.23:-.09
  }
  function view(id,aspect=1){
    const wide=Math.min(1.46,Math.max(1,aspect))
    const tall=Math.min(1.43,Math.max(1,1/aspect))
    const factor=aspect<.87?tall:wide
    const frames={dendrites:[-2.78,.54,0,7.34],soma:[-2.73,.47,.08,2.31],axon:[.48,-.24,0,7.35/factor],myelin:[.48,-.24,0,7.35/factor],terminals:[4.13,-.71,0,4.81]}
    const [x,y,z,span]=frames[id]||[-.14,.11,0,12.92/factor]
    return {center:V([x,y,z]).applyEuler(root.rotation).toArray(),span,yaw:.05,pitch:.11}
  }
  update()
  const stepInArticle=id=>id==='myelin'||id==='axon'
  function nextStep(t,id){
    const next=(Math.floor(phase(t)+1e-6)+1)%stops.length
    return (stepInArticle(id)&&next>6?0:next)*interval
  }
  return {root,targets,update,view,interval,nextStep,articleDiagram,statusInWhole:true,stepInArticle}
}
