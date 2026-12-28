import {passage} from './passage.js'
import {redCell as cell} from '../lib/red-cell.js'
import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,sheet,batch,show,camera}=scene()
  // A longitudinal cut through a small vessel with an enlarged parcel of blood.
  const plasma=part('plasma',[-2.589,1.451,.048]),red=part('red',[-1.46,-.825,.866])
  const white=part('white',[.263,.187,.877]),platelets=part('platelets',[2.249,.805,.401])
  const butter=paint(0xffbb3c,{transparent:true,opacity:.22,depthWrite:false})
  const wall=group()
  const outline=(x,a,r=1.755)=>[x,r*cos(a),-r*sin(a)]
  sheet(wall,18,62,(t,u)=>outline(3.42*(2*t-1),PI*u,1.843),0x9b3135)
  sheet(wall,18,62,(t,u)=>outline(3.42*(2*t-1),PI*u,1.724),0xe5746b)
  for(const s of [-1,1]){
    sheet(wall,67,2,(u,v)=>outline(s*3.42,PI*u,1.722+.123*v),0xf98778)
    tube(wall,points(9,v=>[3.42*(2*v-1),s*1.779,0]),.069,0xf79878,8,10)
  }
  for(let i=0;i<9;i++){
    const a=PI*(i+.39)/9
    for(let j=0;j<7;j++){
      const p=outline(j-.5*(i%2)-2.808,a,1.721)
      const m=oval(wall,p,[.395,.038,.191],0xd25451,11)
      m.rotation.x=-a
    }
  }
  batch(wall)
  // Keep the cut surface transparent to clicks on the cells.
  const back=sheet(plasma,18,31,(t,u)=>outline(3.41*(2*t-1),PI*u,1.686),butter)
  const front=sheet(plasma,18,31,(t,u)=>outline(3.41*(2*t-1),PI*(1+u),1.686),butter)
  front.raycast=()=>{}
  for(const s of [-1,1])sheet(plasma,55,3,(u,v)=>outline(s*3.411,TAU*u,1.683*v),butter,true)
  const amber=paint(0xff9f3a,{transparent:true,opacity:.52,depthWrite:false,roughness:.58})
  const formed=[],suspended=[]
  for(let i=0;i<63;i++){
    const t=i*2.4,r=.78+.72*(.5+.5*cos(i*1.92))
    const shell=oval(plasma,[0,r*cos(t),r*sin(t)],.024+.01*sin(i),0xffdf79,6)
    suspended.push({shell,x:i*.618})
  }
  for(let i=0;i<18;i++){
    const g=group(red)
    const x=(i%6-2.5)*1.051,y=(Math.floor(i/6)-1)*.94+.106*cos(i*8.5)
    const z=(i%2===0?.49:-.611)+.127*sin(i*1.471)
    sheet(g,36,18,(u,v)=>cell(PI*v,TAU*u),i%3?0xd51923:0xf12e21,true)
    formed.push({g,x,y,z,i})
  }
  // Build the rotating disc and its section from the same radial profile.
  const study=group(red),disc=group(study,[-.57,0,0]),section=group(study,[.57,0,0])
  const quarter=1.8
  disc.name='disc'
  section.name='section'
  const membrane=paint(0xc30c23,{roughness:.48})
  const whole=sheet(disc,64,40,(u,v)=>cell(PI*v,TAU*u),membrane,true)
  sheet(section,32,40,(u,v)=>cell(PI*v,PI*u),membrane)
  sheet(section,80,1,(u,v)=>{
    const angle=PI*(u-.5)
    const [x,,h]=cell(angle,0)
    return [Math.sign(angle)*x,0,(2*v-1)*h]
  },0xff8c74).name='cut'
  section.rotation.x=-PI/2+.34

  const channel=passage(red,{group,sheet,batch,tube},membrane)
  let crossing=false
  function setPassage(value){crossing=value}
  function articleDiagram(article,id,refresh){
    setPassage(false)
    if(id!=='red'||article.classList.contains('guided'))return
    const panel=document.createElement('div')
    panel.className='cell-passage'
    panel.innerHTML='<div role="group" aria-label="Pause at a red cell shape"></div><span></span>'
    const [row,caption]=panel.children
    const stages=[
      ['Disc','Where is the disc thinnest? Compare it with the cut surface.'],
      ['Enter','The cell is wider than the narrow passage ahead. How can it fit?'],
      ['Bend','The cell bends into a cup and slips through the narrow capillary.'],
      ['Exit','With more room, the cell returns to its disc shape.']
    ]
    const buttons=stages.map(([label],i)=>{
      const button=document.createElement('button')
      button.textContent=label
      button.onclick=()=>{
        setPassage(i>0)
        refresh(true,Math.max(0,i-1)*quarter)
      }
      row.append(button)
      return button
    })
    article.querySelector('.latin').after(panel)
    let previous
    return (t,shown)=>{
      if(panel.hidden!==!shown)panel.hidden=!shown
      const index=crossing?1+Math.round(t/quarter)%3:0
      if(index===previous)return
      previous=index
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
      caption.textContent=stages[index][1]
    }
  }
  function nextStep(t,id){
    if(crossing&&id==='red'){
      return (Math.floor(t/quarter+1e-6)+1)%3*quarter
    }
  }

  const leukocyte=group(white),pale=0xc8b0ff
  const envelope=paint(0xc1b0f9,{opacity:.24,roughness:.26,transparent:true,depthWrite:false})
  sheet(leukocyte,64,38,(u,v)=>{
    const a=u*TAU,b=v*PI
    const ripple=sin(b)**2*(.015*sin(7*a+2*b)*sin(5*b)+.009*cos(13*a-4*b)*sin(9*b))
    return [(.681+ripple)*cos(a)*sin(b),(.676+ripple)*sin(a)*sin(b),(.639+ripple)*cos(b)]
  },envelope,true)
  // The three lobes belong to one nucleus. Keep the connecting strands
  // inside the membrane and visible between the lobes from the front.
  const purple=0x69259c
  const lobe=a=>[.316*cos(a),.316*sin(a),.025*cos(2*a)]
  for(let i=0;i<3;i++){
    const a=TAU*i/3
    oval(leukocyte,lobe(a),[.237,.253,.269],purple,26).rotation.z=a
    if(i<2)tube(leukocyte,[lobe(a),lobe(a+TAU/6),lobe(a+TAU/3)],.044,purple,24,10)
  }
  for(let i=0;i<134;i++){
    const a=i*2.4,b=Math.acos((i+.5)*2/134-1)
    oval(leukocyte,[.573*cos(a)*sin(b),.573*sin(a)*sin(b),.54*cos(b)],.03+.012*cos(i*3.68),i%3?pale:0xaf8fee,8)
  }
  batch(leukocyte)
  // Keep the comparison disc at the same scale as the cells in the vessel.
  const reference=add(platelets,whole.geometry,membrane,[-.91,0,0])
  reference.name='reference'
  const fragment=group(platelets)
  fragment.name='fragment'
  const shape=(u,v)=>{
    const a=u*TAU,b=v*PI,r=.203*sin(b)*(.887+.076*sin(a*6)*sin(b)**2)
    return [r*cos(a),r*sin(a),.076*cos(b)]
  }
  sheet(fragment,36,14,shape,paint(0xf3a327,{roughness:.58}),true)
  for(let j=0;j<6;j++)oval(fragment,shape(j*.163,.314),.027,0xff963e,7)
  batch(fragment)
  const fragments=[fragment]
  for(let i=1;i<10;i++){
    const copy=fragment.clone()
    platelets.add(copy)
    fragments.push(copy)
  }
  function update(t=0,id=''){
    const liquid=id==='plasma',compare=id==='platelets'
    show(id,liquid?['red']:[])
    wall.visible=!id
    back.material=liquid?amber:butter
    reference.visible=compare
    reference.rotation.x=.24+.18*sin(.6*t)
    channel.update(crossing&&id==='red',t/quarter)
    study.visible=id==='red'&&!crossing
    disc.rotation.x=t*PI/(2*quarter)
    const alone=id==='white'
    leukocyte.position.set(alone?0:.413*sin(.571*t),0,alone?0:.744)
    leukocyte.rotation.set(.391*t,.469*t,.276*t)
    for(const {shell,x} of suspended)shell.position.x=(x+t*.557)%6.536-3.268
    for(const {g,x,y,z,i} of formed){
      // Use just three separated discs in the plasma view to reveal the
      // liquid between them. Keep the full population in the vessel.
      g.visible=!id||(liquid&&i<3)
      if(!g.visible)continue
      if(liquid){
        const phase=i*TAU/3
        g.position.set((i-1)*2.04+.48*sin(t*.52),.53*cos(phase+.4*t),.27*sin(phase))
        g.rotation.set(.58*sin(t*.7+phase),.84*cos(phase+.47*t),phase)
        g.scale.setScalar(1)
        continue
      }
      const dx=(x+3.27+t*.572)%6.54-3.27
      g.position.set(dx,y-.096*sin(.5*t+i),z)
      // Leave room for the larger white cell in the center.
      if(z>0&&Math.abs(y)<.314)g.position.z-=1.09*Math.max(0,Math.min(1,(1.59-Math.abs(dx-leukocyte.position.x))*1.926))
      g.rotation.set(.377*sin(2.112*i+t),.427*t+2.291*i,.413*i)
      g.scale.setScalar(Math.min(1,(3.292-Math.abs(dx))*2.696))
    }
    fragments.forEach((g,i)=>{
      const a=i*2.37+1.21
      if(compare){
        // Stagger the rows so the fragments never cover the reference.
        const row=i<3?-1:i<7?0:1
        const col=i-(row<0?1:row>0?8:4.5)
        g.position.set(.53+col*.476,row*.445,.065*cos(a))
      }else{
        g.position.set((i%5-2)*.459+.129*cos(a)+.077*sin(.67*t)+1.71,(i<5?.27:-.27)+.104*sin(a)+.424,.213*cos(a*2.22)+1.136)
      }
      g.rotation.set(.753*i+.287*t,.754*t-.414*i,1.266*i)
    })
    if(!id){
      const local=formed.slice(0,6).sort((a,b)=>Math.abs(a.g.position.x+1.6)-Math.abs(b.g.position.x+1.6))
      red.userData.anchor=local[0].g.position.toArray()
    }else if(study.visible)red.userData.anchor=disc.position.toArray()
    white.userData.anchor=leukocyte.position.toArray()
    platelets.userData.anchor=fragments[3].position.toArray()
  }
  function view(id,aspect=1){
    if(id==='platelets')return camera([0,0,0,Math.max(1.65,3.37/Math.max(1,aspect)),.035,.055])
    if(id==='plasma')return camera([0,0,0,Math.max(4.59,8.55/Math.max(1,aspect)),.33,.15])
    if(id==='red'&&crossing)return camera([0,0,0,Math.max(2.1,4.9/Math.max(1,aspect)),-.39,.055])
    if(id==='red')return camera([0,0,0,Math.max(1.28,2.46/Math.max(1,aspect)),0,0])
    if(id==='white')return camera([0,0,0,1.835,.176,.064])
    return camera([0,0,0,8.219/Math.min(1.494,Math.max(1,aspect)),.409,.374])
  }
  update()
  return {root,targets,update,view,interval:quarter,articleDiagram,nextStep,setPassage}
}
