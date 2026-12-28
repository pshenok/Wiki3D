import {ink} from '../lib/forms.js'
import {scene,curve,points,TAU} from '../lib/organics.js'
const {PI,sin,cos,exp}=Math

const frequency=.56
const interval=1/(8*frequency)
const coilPosition=t=>Math.min(16,(t/interval+1e-9)%17)
export const pitchStops=[
  ['High pitch',2,'Near the broad base'],
  ['Low pitch',15,'Near the narrow tip']
]

// Each stop after the opening view looks along a different canal plane.
// Hold still before turning so the outline can be compared at each stop.
const canalViews=[
  [1.07,.91,'Find all three openings'],
  [1.738,.848,'Watch the teal loop'],
  [.833,.18,'Watch the violet loop'],
  [-.140,.94,'Watch the orange loop']
]
const viewDuration=3.2
function canalView(time){
  const phase=time/viewDuration+1e-9
  const index=Math.floor(phase)%canalViews.length
  const [yaw,pitch,label]=canalViews[index]
  const [nextYaw,nextPitch]=canalViews[(index+1)%canalViews.length]
  const u=Math.max(0,(phase%1-.45)/.55)
  const f=u*u*(3-2*u)
  return {yaw:yaw+f*(nextYaw-yaw),pitch:pitch+f*(nextPitch-pitch),
    label:u>0?'Compare the openings':label}
}

function pitchDiagram(article,id,refresh){
  if(id!=='cochlea'||article.classList.contains('guided'))return
  const panel=document.createElement('div')
  panel.className='coil-pitch'
  panel.innerHTML='<div role="group" aria-label="Pause at an example pitch region"></div><span></span>'
  const [row,caption]=panel.children
  const buttons=pitchStops.map(([label,step])=>{
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>refresh(true,step*interval)
    row.append(button)
    return button
  })
  article.querySelector('.latin').after(panel)
  let previous
  return (t,shown,playing)=>{
    const hidden=!shown
    if(panel.hidden!==hidden)panel.hidden=hidden
    const step=playing?-1:Math.floor(coilPosition(t))
    if(step===previous)return
    previous=step
    const match=pitchStops.findIndex(([,stop])=>stop===step)
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===match)))
    if(playing)caption.textContent='Tracing from base to tip'
    else if(match>=0)caption.textContent=pitchStops[match][2]
    else if(step===0)caption.textContent='Start at the broad base'
    else if(step===16)caption.textContent='End at the narrow tip'
    else caption.textContent='Base to tip · '+step+' of 16'
  }
}

// Sound enters on the left. The anterior side of the canal is cut away.
// The middle and inner ear are enlarged relative to the pinna.
export function create(){
  const {root,targets,part,group,paint,oval,tube,rim,sheet,batch,show,camera}=scene()
  const pinna=part('pinna',[-4.81,1.74,.34])
  const canal=part('canal',[-2.28,-.90,.02])
  const drum=part('eardrum',[-.58,-.84,.22])
  const bones=part('ossicles',[.12,.62,.06])
  const balance=part('balance',[1.78,1.89,-.27])
  const cochlea=part('cochlea',[2.79,-1.15,.53])
  const nerve=part('nerve',[4.68,-.22,-.40])
  // Outer rim, conchal bowl and the two limbs of the antihelix.
  const skin=0xf79a77,light=0xffb689,fold=0xc25347
  const outline=[
    [-3.33,.23,-.06],[-3.07,1.28,-.02],[-3.40,2.09,.09],[-4.27,2.41,.09],
    [-5.23,2.09,.24],[-5.59,1.36,.27],[-5.44,.32,.12],[-5.09,-.56,.02],
    [-4.70,-1.37,.01],[-4.42,-2.11,.10],[-3.82,-2.25,.15],[-3.44,-1.89,.12],
    [-3.49,-1.07,.01],[-3.29,-.85,-.10],[-3.38,-.23,-.08]
  ]
  const edge=curve(outline,true)
  const bowl=(u,v)=>{
    const q=edge.getPoint(u)
    const z=-.42+.49*v*v+.12*exp(-((v-.74)**2)*60)
    return [-3.92+(q.x+3.92)*v,-.30+(q.y+.3)*v,z+q.z*v]
  }
  sheet(pinna,92,17,(u,v)=>bowl(u,v*.55),fold,true)
  sheet(pinna,92,12,(u,v)=>bowl(u,.55+.45*v),skin,true)
  sheet(pinna,92,9,(u,v)=>{const [x,y,z]=bowl(u,v);return [x,y,z-.13-.31*(1-v)]},skin,true)
  sheet(pinna,92,1,(u,v)=>{const [x,y,z]=bowl(u,1);return [x,y,z-.13*v]},skin,true)
  const helix=[[-3.82,.15,.16],[-3.49,.49,.29],[-3.31,1.28,.30],[-3.58,1.97,.29],
    [-4.36,2.19,.37],[-5.12,1.89,.47],[-5.38,1.22,.49],[-5.22,.35,.36],
    [-4.90,-.49,.23],[-4.51,-1.27,.23],[-4.28,-1.94,.23]]
  tube(pinna,helix,u=>.024+.184*sin(PI*u)**.54,light,83,14)
  tube(pinna,[[-4.24,-1.30,.22],[-4.58,-.66,.24],[-4.71,.12,.28],[-4.52,.64,.29],[-4.54,1.32,.22],[-4.37,1.84,.16]],u=>.03+.137*sin(PI*u)**.53,skin,44,11)
  tube(pinna,[[-4.56,.45,.27],[-4.07,.73,.13],[-3.58,.81,.14]],u=>.14*(1-u)+.02,skin)
  oval(pinna,[-4.01,-1.79,.06],[.535,.53,.33],skin,22)
  oval(pinna,[-3.80,-.29,-.12],[.57,.65,.29],0x933934,19)
  oval(pinna,[-4.24,-.87,.21],[.26,.29,.20],light)
  oval(pinna,[-3.45,.20,.13],[.22,.35,.21],light)
  batch(pinna)

  // A pressure wave is represented by moving cross sections of air.
  const y=t=>-.32-.12*sin(TAU*t)-.06*t
  const radius=t=>.49+.067*cos(t*TAU)+.047*sin(t*PI)
  const along=(t,a,pad=0)=>{
    const r=radius(t)+pad
    return [-3.86+3.29*t+t**4*.21*cos(a),y(t)+r*cos(a),.13-.13*t-r*sin(a)]
  }
  sheet(canal,49,20,(t,v)=>along(t,PI*v),0xa74739)
  sheet(canal,49,20,(t,v)=>along(t,PI*v,.224),skin)
  for(const a of [0,PI]){
    sheet(canal,48,2,(t,v)=>along(t,a,.224*v),light)
    tube(canal,points(36,t=>along(t,a)),.035,0xffd3ab,44)
    tube(canal,points(36,t=>along(t,a,.218)),.036,0xffa481,44)
  }
  for(const t of [0,1])sheet(canal,22,1,(u,v)=>along(t,PI*u,.224*v),skin)
  batch(canal)
  const air=paint(0xa9fbff,{emissive:0x35e6fc,emissiveIntensity:.66})
  const waves=Array.from({length:4},()=>rim(canal,a=>[0,cos(a),sin(a)],.067,air,26,5))
  const gold=ink(0xffd441)
  waves[0].name='pressureGuide'
  // Dome with a fixed rim. The middle moves farther than the edges.
  const tympanum=group(drum,[-.57,-.38,0])
  tympanum.rotation.z=-.36
  const disc=group(tympanum)
  disc.name='membrane'
  const radial=(a,r=1)=>[.155*(1-r*r),.594*r*cos(a),.568*r*sin(a)]
  sheet(disc,48,12,(u,v)=>radial(u*TAU,v),paint(0x97cdd9,{roughness:.24}),true)
  rim(tympanum,a=>radial(a),.055,0xdbe4dd)
  for(let j=0;j<18;j++)tube(disc,points(9,v=>radial(TAU*j/18,.157+.79*v)),.009,0xd1e8e2,9,5)

  batch(disc)

  // Hammer, anvil, stirrup, joined near the top of the middle ear.
  const ivory=paint(0xffe4ad),bone=paint(0xffc571),foot=paint(0xffe4ad)
  const parts=[
    {name:'malleus',normal:ivory,detail:paint(0xe69779,{roughness:.72})},
    {name:'incus',normal:bone,detail:paint(0xf0ba53,{roughness:.72})},
    {name:'stapes',normal:foot,detail:paint(0xa699ee,{roughness:.72})}
  ]
  const subdued=paint(0x697f91,{roughness:.88})
  let selected=-1
  function articleDiagram(article,id,refresh){
    selected=-1
    if(id==='balance'){
      const caption=article.querySelector('.latin')
      const subtitle=caption.textContent
      return (time,shown,playing)=>{
        const label=shown?balanceView.label:subtitle
        const live=playing?'off':'polite'
        if(caption.getAttribute('aria-live')!==live)caption.setAttribute('aria-live',live)
        if(caption.textContent!==label)caption.textContent=label
      }
    }
    if(id!=='ossicles')return pitchDiagram(article,id,refresh)
    if(article.classList.contains('guided'))return
    const panel=document.createElement('div')
    panel.className='bone-guide'
    panel.innerHTML='<div role="group" aria-label="Highlight a middle ear bone"></div><span aria-live="polite"></span>'
    const [row,note]=panel.children
    const labels=[
      ['Hammer','The malleus touches the eardrum.'],
      ['Anvil','The incus links the other two bones.'],
      ['Stirrup','The stapes pushes on the oval window.']
    ]
    function describe(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
      note.textContent=selected<0?'Choose a bone to follow its motion.':labels[selected][1]
    }
    const buttons=labels.map(([name],i)=>{
      const button=document.createElement('button')
      button.textContent=name
      button.onclick=()=>{
        selected=selected===i?-1:i
        describe()
        refresh(false)
      }
      row.append(button)
      return button
    })
    describe()
    article.querySelector('.latin').after(panel)
    return (t,shown)=>{
      const hidden=!shown
      if(panel.hidden!==hidden)panel.hidden=hidden
    }
  }
  const chain=group(bones,[0,.49,0])
  const oss=group(chain,[0,-.49,0])
  oss.name='boneChain'
  // Each section gives the center and two radii. Sweep the handle,
  // neck and head as one surface so their junctions have no seams.
  function profile(material,sections){
    const center=curve(sections.map(([x,y,z])=>[x,y,z]))
    const widths=curve(sections.map(([,,,rx,rz])=>[rx,rz,0]))
    sheet(oss,24,48,(u,v)=>{
      const p=center.getPoint(v),r=widths.getPoint(v)
      return [p.x+r.x*cos(TAU*u),p.y,p.z-r.y*sin(TAU*u)]
    },material,true)
  }
  profile(ivory,[
    [-.42,-.499,.04,0,0],[-.42,-.489,.04,.039,.037],
    [-.42,-.465,.04,.064,.062],
    [-.42,-.42,.04,.083,.081],[-.402,-.34,.042,.061,.052],
    [-.345,-.08,.064,.069,.085],[-.33,.16,.081,.104,.105],
    [-.353,.252,.068,.118,.114],[-.342,.366,.052,.092,.103],
    [-.303,.49,.04,.17,.166],[-.29,.608,.04,.205,.193],
    [-.303,.746,.05,.156,.147],[-.312,.812,.056,.075,.069],
    [-.312,.825,.056,0,0]
  ])
  tube(oss,[[-.37,.23,.09],[-.49,.25,.16]],u=>.072-.056*u,ivory,6,10)
  oval(oss,[-.49,.25,.16],.016,ivory,8)
  profile(bone,[
    [.49,-.18,.104,0,0],[.49,-.122,.101,.071,.065],
    [.458,-.035,.098,.065,.06],[.398,.164,.09,.078,.072],
    [.309,.284,.08,.112,.104],[.184,.393,.043,.171,.147],
    [.091,.514,.022,.218,.181],[.092,.635,.019,.211,.179],
    [.087,.723,.012,.141,.119],[.063,.757,.009,0,0]
  ])
  tube(oss,[[.12,.609,0],[.316,.657,-.066],[.54,.69,-.13]],u=>.128-.10*u,bone,18,12)
  oval(oss,[.54,.69,-.13],.028,bone,10)
  tube(oss,[[.47,-.098,.10],[.526,-.132,.105],[.615,-.13,.107]],u=>.061-.027*u,bone,12,10)
  oval(oss,[.60,-.13,.107],[.03,.066,.061],bone,14)
  oval(oss,[.666,-.13,.105],[.073,.088,.076],foot,16)
  for(const sign of [-1,1]){
    const rise=sign>0?.14:-.16
    tube(oss,[[.67,-.13,.105],[.838,-.13+rise,.105],[1.089,-.13+sign*.171,.105]],
      u=>.053-.018*sin(PI*u),foot,18,12)
  }
  oval(oss,[1.096,-.13,.1],[.049,.245,.113],foot,24)
  batch(oss)
  for(const part of parts){
    part.mesh=oss.children.find(m=>m.material===part.normal)
    part.mesh.name=part.name
  }

  // Each end enters the vestibule. The three curved loops lie in
  // approximately perpendicular planes, with some depth along each arc.
  oval(balance,[1.64,.131,-.12],[.49,.49,.49],0x269caa,22).name='vestibule'
  const loops=[
    [[1.338,0.372,-0.287],[1.133,0.899,-0.503],[1.281,1.576,-0.683],[1.893,1.902,-0.664],[2.393,1.429,-0.451],[2.243,0.668,-0.299],[1.802,0.275,-0.272]],
    [[1.693,0.484,-0.342],[1.791,1.219,-0.833],[1.876,1.446,-1.492],[1.921,1.038,-1.881],[1.879,0.354,-1.489],[1.731,0.146,-0.478]],
    [[1.495,0.383,0.096],[1.817,0.623,0.797],[2.605,0.653,1.06],[2.971,0.468,0.438],[2.669,0.295,-0.346],[2.106,0.244,-0.415],[1.819,0.282,-0.267]]
  ]
  // Keep a single color family in the overview. In the close-up each
  // canal gets its own color so the paths stay distinct when rotated.
  const canals=loops.map((path,i)=>{
    const normal=paint([0x57d7d0,0x1aa8b9,0x91eee1][i])
    const detail=paint([0x57d7d0,0xffa036,0x9884ee][i])
    const loop=tube(balance,path,t=>.098+.078*exp(-220*(t-.10)**2),normal,64,16)
    loop.name='canalLoop'
    return {loop,normal,detail}
  })
  // A tapering spiral toward the apex. The spotlight is illustrative.
  const spiral=t=>{
    const a=PI*1.032+t*TAU*2.46
    const r=1.18*(1-t)**1.18+.023
    return [2.62+r*cos(a),-.97+.98*r*sin(a),-.13+.95*t]
  }
  const thick=t=>.277-.171*t
  const duct=curve([[1.18,-.13,.09],[1.31,-.40,.08],[1.38,-.78,-.04],...points(99,spiral)])
  tube(cochlea,duct,thick,0x378bd4,194,15)
  const ridge=curve(points(99,t=>{
    const [x,y,z]=spiral(t)
    return [x,y,z+.93*thick(t)]
  }))
  tube(cochlea,ridge,t=>.021-.011*t,0x90e2fb,145,5)
  oval(cochlea,[2.62,-.97,-.211],[.969,.938,.474],0x206a9a,30)
  oval(cochlea,[1.18,-.16,.09],[.262,.23,.270],0x367abe,22)
  oval(cochlea,spiral(1),.114,0x77bddd)
  oval(cochlea,[1.186,-.13,.095],[.10,.286,.24],0x91cbed)
  batch(cochlea)
  const cable=t=>[2.62+2.84*t,-.95+.66*t-.083*sin(t*TAU),-.94+.55*t]
  const bundleRadius=t=>.227+.35*(1-t)**4
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    tube(nerve,points(22,t=>{
      const [x,y,z]=cable(t),r=bundleRadius(t)
      return [x,y+r*cos(a+.37*t),z+r*sin(a+.37*t)]
    }),t=>.076+.021*(1-t)**4,i%2?0xffd353:0xf39e21,28,7)
  }
  tube(nerve,points(18,cable),.217,0xffc34a)
  oval(nerve,cable(1),[.054,.27,.268],0xffdc67)
  batch(nerve)

  const glow=paint(0xffffbf,{emissive:0xffc649,emissiveIntensity:1.49})
  const pulse=oval(cochlea,[0,0,0],.091,glow)
  // In the close-up, follow the pale ridge at a steady speed from base to tip.
  const tracer=group(cochlea)
  tracer.name='coilGuide'
  oval(tracer,[0,0,0],.111,ink(0x092748))
  oval(tracer,[-.025,.025,.078],.079,ink(0xffd54a))
  // Keep the signal marker outside the fibers, even at the wide end.
  const impulse=group(nerve)
  impulse.name='nerveSignal'
  const border=ink(0x073356)
  for(const x of [-.063,.063])rim(impulse,a=>[x,cos(a),sin(a)],.044,border,36)
  rim(impulse,a=>[0,cos(a),sin(a)],.068,ink(0x4dfbff),36)
  const frames={
    pinna:[-4.29,.08,0,6.05,-.23],canal:[-2.16,-.39,.07,4.45,-.38,.24],
    eardrum:[.03,-.06,0,2.22,.56,.10],ossicles:[.14,-.06,.05,2.35,.08,.24],
    cochlea:[2.411,-.92,.23,3.47,-.31,.32],
    nerve:[3.25,-.87,-.28,4.95,.77,.22]
  }
  const trail=tube(cochlea,ridge,.031,ink(0xffd54a),192,6)
  trail.name='coilTrail'
  // Each transverse ring joins the next with two triangles per side.
  const {tubularSegments,radialSegments}=trail.geometry.parameters
  let balanceView=canalView(0)
  function update(t=0,id='',aspect=1){
    parts.forEach((part,i)=>{
      const detail=selected<0||selected===i?part.detail:subdued
      part.mesh.material=id==='ossicles'?detail:part.normal
    })
    const comparing=id==='balance'
    if(comparing)balanceView=canalView(t)
    for(const {loop,normal,detail} of canals)loop.material=comparing?detail:normal
    const passage=id==='canal'
    const middle=id==='eardrum'||id==='ossicles'
    const signal=id==='nerve'
    const tracing=id==='cochlea'
    show(id,middle?['eardrum','ossicles']:signal?['cochlea']:passage?['eardrum']:[])
    const phase=t*frequency
    const motion=cos(TAU*phase)
    disc.scale.x=1+.42*motion
    chain.rotation.z=.071*motion
    // Offset the close-up by half a step so no step lands on the wrap.
    const offset=passage?4.5/8:0
    waves.forEach((o,i)=>{
      const u=(phase+i+offset)%4/4
      o.material=passage&&i===0?gold:air
      o.rotation.z=passage?tympanum.rotation.z*u**4:0
      o.position.set(-3.86+3.29*u,y(u),.13-.13*u)
      const envelope=sin(PI*u)**.37
      o.scale.setScalar(passage?.21+.16*envelope:.040+.33*envelope)
    })
    const q=(.24+t*.286)%1.68
    tracer.visible=trail.visible=tracing
    if(tracing){
      // Leave one step at the tip before returning to the entrance.
      const step=coilPosition(t)
      const rings=Math.floor(tubularSegments*step/16)
      trail.geometry.setDrawRange(0,rings*radialSegments*6)
      ridge.getPointAt(step/16,tracer.position)
    }
    pulse.visible=!signal&&!tracing&&q<=1
    pulse.position.set(...spiral(Math.min(1,q)))
    pulse.position.z+=thick(Math.min(q,1))
    impulse.visible=signal||q>1
    // In close-up, start where the bundle emerges from behind the spiral.
    const u=signal ? .43+.57*((phase+1e-10)%1) : Math.max(0,(q-1)/.68)
    impulse.position.set(...cable(u))
    const radius=bundleRadius(u)+.15
    impulse.scale.set(1,radius,radius)
    // Hold the camera still to compare the membrane and signal across steps.
    root.rotation.y=middle||signal||tracing||passage||comparing?0:.072*sin(t*.41)
    root.rotation.z=!id&&aspect<.83?-1.19:0
  }
  function view(id,aspect=1){
    if(id==='balance')return camera([2.05,.97,-.39,3.38,balanceView.yaw,balanceView.pitch])
    const span=13.21/Math.min(1.69,Math.max(1,aspect))
    return camera(frames[id]||[-.05,.06,.06,aspect<.83?10.86:span,-.17,.15])
  }
  update()
  function nextStep(t,id){
    if(id==='balance')return (Math.floor(t/viewDuration+1e-9)+1)*viewDuration
  }
  return {root,targets,update,view,interval,articleDiagram,nextStep}
}
