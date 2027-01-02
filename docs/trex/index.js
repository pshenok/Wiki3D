import * as T from '../lib/three.module.min.js'
import {scene,TAU} from '../lib/organics.js'
import {tint,blend} from '../lib/animal-skin.js'
const {sin,cos,abs,pow}=Math
const soft=(x,e)=>Math.sign(x)*pow(abs(x),e)
const olive=new T.Color(0x776739),sand=new T.Color(0xcfa469),peat=new T.Color(0x332f22)
const hide=0x766139,shade=0x493829,claw=0x342b24,ivory=0xffe6b7

// A cross section specifies the center, two radii and lateral offset.
function section(rows,v){
  const f=v*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f)),t=f-i
  const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)]
  return b.map((x,k)=>x+.5*t*((c[k]-a[k])+t*((2*a[k]-5*x+4*c[k]-d[k])+t*(3*(x-c[k])+d[k]-a[k]))))
}

// Each intermediate gap occurs twice. Mirror the closing time about
// the narrow pose when the reader moves the slider toward Open.
// The displayed opening is relative to this reconstruction, not a fossil angle.
export function biteTime(percent,interval,opening=false){
  if(percent===0)return 0
  if(percent===100)return 2*interval
  const closing=1+Math.asin(2*percent/100-1)/Math.PI
  return interval*(opening?4-closing:closing)
}

// Reserve the endpoints for the two resting poses. If a moving jaw
// rounds to 0 or 100 the range ignores Home or End and stays mid-bite.
export function bitePercent(angle,phase){
  if(phase===0)return 0
  if(phase===2)return 100
  return Math.max(1,Math.min(99,Math.round(100*(.498-angle)/.288)))
}

export function toeKey(index,key){
  if(key==='ArrowRight')return (index+1)%3
  if(key==='ArrowLeft')return (index+2)%3
  if(key==='Home')return 0
  if(key==='End')return 2
}

// Draw inward from both side claws, then hold the completed comparison.
// Pausing, stepping and answering always show the full measuring line.
export function showReach(guide,elapsed,playing){
  const mesh=guide.children[0].geometry
  const pairs=playing?Math.min(4,1+Math.floor(Math.max(0,elapsed)/.18)):4
  const hidden=(4-pairs)*2*guide.userData.dashSize
  mesh.setDrawRange(0,mesh.index.count-hidden)
}

const toeSides=14,padSteps=30,clawSteps=8
const padFold=(top,v)=>Math.max(0,top)*sin(9*Math.PI*v)**4

// The batch retains the ring order of each pad and claw. Store relief
// as a neutral multiplier so the counting colors keep the same folds.
function shadeFoot(mesh,pad){
  const {geometry,material}=mesh
  const steps=pad?padSteps:clawSteps
  const color=new T.BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3)
  for(let i=0;i<color.count;i++){
    const v=(i%(steps+1))/steps
    const angle=TAU*(Math.floor(i/(steps+1))%toeSides)/toeSides
    const top=cos(angle)
    // Lift the tapered ends against the dark background while keeping
    // the shadow where each claw meets its pad.
    const value=pad
      ?(1-.35*padFold(top,v))*(.68+.32*Math.min(1,3*v))*(1-.38*v**12)
      :(.42+1.52*v**.7+3*v*v)*(1+.18*sin(5*angle)*(1-v))
    color.setXYZ(i,value,value,value)
  }
  geometry.setAttribute('color',color)
  material.vertexColors=true
  material.userData.literalRGB=true
}

// The near leg is built first. Matching pads and claws share batches,
// while each thigh and ankle is a separate mesh. Limit both drawing and
// ray hits to the same triangles without duplicating the foot geometry.
export function focusFoot(legs,close){
  for(const {geometry:g,name} of legs.children){
    const count=name==='hind limb'
      ?(g.attributes.position.getZ(0)<0?g.index.count:0)
      :g.index.count/2
    g.setDrawRange(0,close?count:Infinity)
  }
}

// Each batch stores the positive-Z arm second. Keep its matching
// finger materials while excluding the other arm from the close-up.
export function focusHand(arms,close){
  for(const {geometry:g} of arms.children){
    const half=g.index.count/2
    g.setDrawRange(close?half:0,close?half:Infinity)
  }
}

// Keep the orbit centered on the claws during a close-up.
export const handView={center:[-1.56,1.69,.736],yaw:-.56,pitch:-.52,zoom:2.12}
export const footView={center:[-.31,.115,-.626],yaw:-Math.PI/2,pitch:.76,zoom:3.84}

// Keep the camera still between answers whenever all three rings fit.
// On a tighter axis move only enough to show the selected claw.
export function frameClaw(center,tips,selected,yaw,pitch,span,aspect,leftInset=0){
  const right=new T.Vector3(cos(yaw),0,-sin(yaw))
  const up=new T.Vector3(-sin(yaw)*sin(pitch),cos(pitch),-cos(yaw)*sin(pitch))
  const delta=new T.Vector3()
  function fit(axis,size,inset=0){
    const room=size/2-.096 // outer ring radius plus a small margin
    // On landscape phones the zoom toolbar covers part of the left edge.
    const leftRoom=room-size*inset
    let low=-Infinity,high=Infinity
    for(const tip of tips){
      const distance=delta.fromArray(tip).sub(center).dot(axis)
      low=Math.max(low,distance-room)
      high=Math.min(high,distance+leftRoom)
    }
    if(low>high){
      if(!selected)return
      const distance=delta.subVectors(selected,center).dot(axis)
      low=distance-room
      high=distance+leftRoom
    }
    center.addScaledVector(axis,Math.max(low,Math.min(0,high)))
  }
  fit(right,span*Math.max(1,aspect),leftInset)
  fit(up,span*Math.max(1,1/aspect))
}

export const jawViews={
  side:{yaw:0,pitch:0,zoom:1.08},
  front:{yaw:-Math.PI/2,pitch:0,zoom:1.28}
}

export function create(){
  const {root,targets,part,camera,batch,paint,oval,tube,sheet,group}=scene()
  const jaws=part('jaws',[-3.04,3.39,.33])
  const arms=part('arms',[-1.45,1.87,.79])
  const legs=part('legs',[.38,1.06,.73])
  // Pair matching digits across the two limbs so each step counts once.
  const footClaw=paint(claw)
  const digits={arms:[],legs:[]}
  for(const id of Object.keys(digits)){
    for(let i=0;i<(id==='arms'?2:3);i++){
      const material=paint(hide,{roughness:.62})
      material.name=id+' digit '+(i+1)
      digits[id].push(material)
    }
  }
  const natural=new T.Color(hide),lit=new T.Color(0x299d99),counted=new T.Color(0x23595e)
  const decorated=new Set()
  function loft(parent,rows,name,vertical=false,e=.88){
    const sides=name==='skull'?76:32,steps=(name==='skull'?14:6)*(rows.length-1)
    const rings=Array.from({length:steps+1},(_,i)=>section(rows,i/steps))
    const mesh=sheet(parent,sides,steps,(u,v)=>{
      const [x,y,r,w,z=0]=rings[Math.round(v*steps)]
      const h=soft(cos(TAU*u),e)*r
      let width=w
      if(name==='skull'){
        const ridge=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y+h-cy)/ry)**2))
        width+=.091*ridge(-2.4,3.56,.24,.095)-.047*ridge(-2.46,3.4,.19,.105)
          +.048*ridge(-2.37,3.16,.27,.09)-.049*ridge(-2.88,3.27,.2,.14)
          +.023*ridge(-3.42,3.28,.18,.07)-.031*ridge(-3.49,3.25,.075,.042)
          +.004*sin(x*48+sin(h*32))*sin(h*51+x*15)
      }
      return [vertical?x+h:x,vertical?y:y+h,z+soft(sin(TAU*u),e)*width]
    },hide,true)
    mesh.name=name
    decorated.add(mesh)
    tint(mesh,(x,y,z,i)=>{
      const h=cos(TAU*Math.floor(i/(steps+1))/sides)
      const mottling=sin(x*27+y*19+sin(42*z))*sin(y*29-z*24)
      const stripe=sin(9*x+2*sin(y*3)+1.2*sin(x*4)+.5*mottling)
      const base=blend(olive,sand,vertical?.13:1.35*(-h-.19))
      if(name==='skull'){
        const socket=Math.exp(-(((x+2.45)/.235)**2+((y-3.41)/.142)**2))
        base.lerp(peat,.94*socket)
        const grain=sin(98*x+41*z+1.8*sin(42*y))*cos(93*y-14*x+sin(31*z))
        base.multiplyScalar(1+.14*grain+.095*cos(66*z+31*y)*sin(86*x))
      }
      return blend(base,peat,(vertical?.22:.09)+.13*mottling+Math.max(0,stripe-.22)*.78*(vertical?.63:Math.max(0,h+.3)))
    })
    return mesh
  }
  // One continuous surface from the nape through the ribs, hips and tail.
  const trunk=loft(root,[[-2.23,3.04,.04,.04,0],[-1.98,3.04,.49,.41,0],[-1.68,2.99,.55,.48,0],
    [-1.36,2.8,.64,.54,0],[-1.06,2.53,.79,.62,0],[-.58,2.37,.94,.75,0],
    [.03,2.37,.97,.82,0],[.59,2.43,.8,.75,0],[1.18,2.41,.58,.57,0],
    [1.93,2.32,.43,.4,.02],[2.82,2.2,.29,.27,.12],[3.68,2.03,.19,.17,.34],
    [4.48,1.97,.105,.091,.59],[5.28,2.03,.013,.013,.72]],'trunk')
  loft(jaws,[[-3.75,3.13,0,0],[-3.71,3.17,.18,.22],[-3.56,3.19,.273,.342],
    [-3.27,3.23,.315,.366],[-2.94,3.235,.356,.385],[-2.63,3.28,.39,.432],
    [-2.4,3.31,.463,.533],[-2.16,3.245,.53,.57],[-1.94,3.15,.49,.523],
    [-1.77,3.1,.264,.361],[-1.72,3.09,.02,.02]],'skull',false,.63)
  const lower=group(jaws,[-2.015,2.833,0])
  lower.name='mandible'
  loft(lower,[[-1.68,-.024,0,0],[-1.61,-.016,.103,.227],[-1.38,-.016,.13,.318],
    [-1.06,-.02,.129,.34],[-.69,-.012,.136,.365],[-.38,.014,.18,.405],
    [-.1,.058,.225,.436],[.125,.085,.172,.286],[.21,.087,.01,.01]],'chin',false,.72)
  oval(lower,[-.922,.098,0],[.647,.074,.249],0x973e39,24)
  oval(jaws,[-2.974,2.936,0],[.674,.077,.304],0x773431,24)
  // Keep the tooth rows in separate batches so the lower crowns move
  // with the jaw. The broad bases taper gently before the curved tips.
  const top=group(jaws),bottom=group(lower)
  function tooth(parent,x,y,z,r,length,front=false){
    sheet(parent,14,10,(u,v)=>{
      const a=TAU*u
      const w=r*pow(1-v*v,.64)*(1-.14*v)*(.82+.18*Math.min(1,v*4))
      // The small front crowns have a round outward face and flatter back.
      const back=cos(a)
      const profile=front&&back>0?.34*back:back
      const curve=front?.024:.055
      return [x+curve*v*v-.016*sin(Math.PI*v)+w*profile,y+v*length,z+.88*w*sin(a)]
    },ivory,true)
  }
  function hook(parent,at,tip,r,color){
    const mid=at.map((x,i)=>(x+tip[i])*.5)
    mid[0]-=r*.4
    tube(parent,[at,mid,tip],t=>r*pow(1-.994*t,.69),color,7,9)
  }
  // Four premaxillary positions per side. Tooth counts farther back vary.
  // Smith (2005), Heterodonty in Tyrannosaurus rex, JVP 25, 865–887.
  const frontUpper=[],frontLower=[]
  // Line up the side claws on the ground plane. The middle claw
  // extends past the dashed line, even when the foot is turned.
  const reach=group(root)
  reach.name='toe reach'
  // Mark the current claw on both feet even when several pads are lit.
  const pointers=[]
  const ring=new T.TorusGeometry(.066,.016,6,24)
  const ivoryRing=new T.MeshBasicMaterial({color:0xfff7d1})
  const gold=new T.MeshBasicMaterial({color:0xffd36b})
  for(const s of [-1,1]){
    const append=(row,p)=>s<0?row.unshift(p):row.push(p)
    for(let i=0;i<4;i++){
      const x=[-3.699,-3.689,-3.663,-3.616][i],z=s*(.03+i*.059)
      const y=2.999-.013*i
      const jawX=[-1.614,-1.604,-1.585,-1.552][i]
      const jawZ=s*(.026+.051*i)
      append(frontUpper,[x,y,z])
      append(frontLower,[jawX,.077,jawZ])
      tooth(top,x,y+.013,z,.032+.002*i,-.17-.012*i,true)
      tooth(bottom,jawX,.058,jawZ,.027+.001*i,.13+.009*i)
    }
    oval(jaws,[-3.488,3.249,s*.337],[.068,.031,.024],0x2f251e,14).rotation.z=.27
    oval(jaws,[-2.437,3.408,s*.457],[.118,.098,.057],shade,18)
    oval(jaws,[-2.45,3.408,s*.501],[.071,.066,.036],0xd68d29,16)
    oval(jaws,[-2.46,3.41,s*.532],[.043,.046,.018],0x171414,16)
    oval(jaws,[-2.476,3.434,s*.545],.01,0xfff9da,8)
    tube(jaws,[[-2.57,3.419,s*.455],[-2.45,3.475,s*.504],[-2.32,3.43,s*.528]],u=>.012+.025*sin(Math.PI*u),shade,14,9)
    const upperGum=[],lowerGum=[]
    for(let i=0;i<12;i++){
      const x=-3.532+i*.097,z=s*(.245+.082*sin(i*.216))
      const y=2.959+.022*sin(i*.32)-.083*(i/11)**4
      upperGum.push([x,y,z])
      if(i===0){
        append(frontUpper,[x,y,z])
        append(frontLower,[x+2.073,.096,z*.78])
      }
      tooth(top,x,y+.018,z,.043+.007*sin(i*.32),2.761-.064*sin(i*.327)+.011*cos(4*i)-y)
      if(i<10){
        lowerGum.push([x+2.073,.096,z*.78])
        tooth(bottom,x+2.073,.077,z*.78,.039,.145+.032*sin(i*.42))
      }
    }
    tube(jaws,upperGum,.049,0x803c34,36,10)
    tube(lower,lowerGum,.046,0x9a4940,32,10)
    const k=.626*s,dx=s*.39
    loft(legs,[[.451,2.855,.05,.044,k*.72],[.408,2.54,.473,.349,k*.82],
      [.314,2.14,.602,.44,k],[.167+dx*.4,1.69,.501,.373,k],
      [.026+dx*.6,1.368,.355,.266,k],[.294+dx*.61,1.128,.336,.236,k],
      [.773+dx*.66,.82,.223,.174,k],[.835+dx*.76,.682,.161,.151,k],
      [.676+dx,.317,.137,.135,k],[.586+dx,.156,.199,.173,k],[.55+dx,.072,.066,.091,k]],'hind limb',true)
    const tips=[]
    for(let i=-1;i<=1;i++){
      const x=dx-.066+.136*i*i,z=k+i*.284
      const skin=digits.legs[1+i*s]
      // A continuous pad fans out from the foot. Keep the underside
      // smooth and shape the folds on the upper surface only.
      sheet(legs,toeSides,padSteps,(u,v)=>{
        const top=cos(TAU*u),spread=1-(1-v)**1.55
        const radius=.122-.041*v+.008*sin(5*Math.PI*v)
        const fold=.011*padFold(top,v)
        const taper=(1-.34*Math.max(0,(v-.86)/.14)**2)*Math.min(1,v*10)
        return [.626+dx+(x-.036-.626-dx)*v,
          .096+.062*(1-v)**2+top*(radius*taper-fold),
          k+(z-k)*spread-sin(TAU*u)*radius*taper]
      },skin,true)
      // Match the last pad ring exactly, then curve down to the claw tip.
      const clawPoint=(u,v)=>{
        const r=.081*.66*(1-v)**.72
        return [x-.036-.138*v,.096-.074*v*v+r*cos(TAU*u),z+i*.036*v-r*sin(TAU*u)]
      }
      sheet(legs,toeSides,clawSteps,clawPoint,footClaw,true)
      tips.push(clawPoint(0,1))
    }
    const guide=group(reach)
    for(const tip of tips)oval(guide,tip,.017,gold,8)
    const pointer=new T.Mesh(ring,ivoryRing)
    pointer.name='current toe'
    pointer.rotation.x=Math.PI/2
    root.add(pointer)
    pointers.push({pointer,guide,side:s,order:s<0?tips.slice().reverse():tips})
    const [first,,last]=tips
    const at=t=>first.map((v,i)=>v+(last[i]-v)*t)
    // Batch in reveal order so both renderers can use the same index range.
    for(const j of [0,7,1,6,2,5,3,4]){
      const dash=tube(guide,[at((j+.18)/8),at((j+.82)/8)],.0065,gold,1,6)
      guide.userData.dashSize=dash.geometry.index.count
    }
    batch(guide)
    const z=.736*s
    tube(arms,[[-.965,2.394,z*.68],[-1.024,2.148,z*.91],[-1.031,1.88,z],[-1.346,1.754,z]],u=>.19-.11*u,hide,22,14)
    oval(arms,[-1.367,1.753,z],[.124,.088,.086],hide,14)
    for(const d of [-1,1]){
      const pad=[-1.566,1.69+d*.084,z+s*d*.059]
      const skin=digits.arms[(1-d)/2]
      tube(arms,[[-1.375,1.744,z],[-1.495,1.741+d*.066,z+s*d*.043],pad],u=>.056-.014*u-.009*u**9,skin,12,12)
      oval(arms,pad,[.056,.047,.047],skin)
      hook(arms,pad,[pad[0]-.091,pad[1]-.141,pad[2]-s*.024],.045,claw)
    }
  }
  tube(jaws,frontUpper,.041,0x803c34,36,10)
  tube(lower,frontLower,.038,0x9a4940,36,10)
  for(const node of [jaws,lower,arms,legs]){
    const surfaces=node.children.filter(o=>decorated.has(o))
    for(const surface of surfaces)node.remove(surface)
    batch(node)
    for(const surface of surfaces)node.add(surface)
  }
  for(const mesh of legs.children){
    if(digits.legs.includes(mesh.material))shadeFoot(mesh,true)
    else if(mesh.material===footClaw)shadeFoot(mesh,false)
  }
  const rootShade=new T.Color(0xa66b3b),enamel=new T.Color(ivory)
  for(const row of [top,bottom]){
    batch(row)
    const crowns=row.children[0]
    crowns.name='crowns'
    tint(crowns,(x,y,z,i)=>blend(rootShade,enamel,.12+.87*sin((i%11)*.15)),.36)
  }
  // Illustrative soft tissue at the mouth corners. Both margins follow
  // their respective jaws as the folds stretch across the opening.
  const folds=[]
  for(const side of [-1,1]){
    const fold=sheet(jaws,14,12,(u,v)=>[u,v,0],0x5e2b2b)
    fold.name='jaw fold'
    fold.position.copy(lower.position)
    const deep=new T.Color(0x411c23),edge=new T.Color(0xb66547)
    tint(fold,u=>blend(deep,edge,u*u))
    folds.push({side,mesh:fold})
  }
  const frames={
    jaws:[-2.764,2.943,0,2.72,-.404,.12],
    arms:[-1.49,1.685,.06,1.26,-.42,-.22],
    legs:[.25,1.27,0,3.78,-Math.PI/2,.55]
  }
  // The overview shows the bite. Counting fingers or toes should neither
  // advance the jaw nor skip the first digit when the article opens.
  const times={arms:0,legs:0,jaws:0}
  function timeForView(t,from,to){
    if(from==='arms')focusHand(arms,false)
    if(from==='legs')focusFoot(legs,false)
    const track=id=>digits[id]?id:'jaws'
    times[track(from)]=t
    return times[track(to)]
  }
  // Slow the swing for comparison. Keep a gap so both tooth rows are visible.
  const interval=1.8
  // Center each Step pose in its caption. Hold the open and narrow
  // poses while the reader compares the gap between the tooth rows.
  const digitStep=t=>Math.floor(t/interval+1e-6)
  const stage=t=>Math.floor(t/interval+.5)
  const status=t=>stage(t)%4
  function nextStep(t,id){
    return ((digits[id]?digitStep(t):stage(t))+1)*interval
  }
  // Test the nearest surface, so a toe behind the ankle cannot win.
  // Pairs share pad materials. The claws share one mesh, so match
  // their lateral position to the three tips in anatomical order.
  const tipPoint=new T.Vector3()
  function pickToe(ray,tolerance=0){
    const hit=ray.intersectObjects(legs.children,false)[0]
    const foot=pointers.find(p=>p.side===Math.sign(footView.center[2]))
    if(!hit){
      // A claw ends at a single vertex. Accept a near miss only on
      // empty space and only when it points to one unambiguous tip.
      if(!tolerance)return 0
      const radius=Math.min(.08,tolerance)
      let choice=0
      for(const [i,tip] of foot.order.entries()){
        tipPoint.fromArray(tip).applyMatrix4(legs.matrixWorld)
        if(ray.ray.distanceSqToPoint(tipPoint)>radius*radius)continue
        // A rotated foot can hide a tip just inside the silhouette.
        // Check the orthographic sightline before accepting a nearby tap.
        const {origin,direction}=ray.ray
        const depth=tipPoint.clone().sub(origin).dot(direction)
        if(depth<ray.near||depth>ray.far)continue
        const sight=new T.Raycaster(tipPoint.addScaledVector(direction,-depth),direction,ray.near,depth)
        const front=sight.intersectObjects(legs.children,false)[0]
        if(front&&toeAt(front,foot)!==i+1)continue
        if(choice)return 0
        choice=i+1
      }
      return choice
    }
    return toeAt(hit,foot)
  }
  function toeAt(hit,foot){
    const point=legs.worldToLocal(hit.point)
    if(Math.sign(point.z)!==foot.side)return 0
    const {material}=hit.object
    if(material!==footClaw)return digits.legs.indexOf(material)+1
    return 1+foot.order.reduce((best,tip,i)=>
      abs(tip[2]-point.z)<abs(foot.order[best][2]-point.z)?i:best,0)
  }
  function articleDiagram(article,id,refresh,lookAt,orbitCenter){
    if(id==='arms'){
      const views=document.createElement('div')
      views.className='bite-views'
      views.innerHTML='<button>Both arms</button><button>Hand close-up</button>'
      views.firstChild.onclick=()=>lookAt(view('arms'))
      views.lastChild.onclick=()=>lookAt(handView)
      const note=document.createElement('div')
      note.className='bite-stage'
      article.querySelector('.latin').after(views,note)
      const captions=['How many claws on one hand? Press Step to count.',
        '1 of 2 · Follow the bright finger to its curved claw.',
        '2 of 2 · The second finger lights up. Find its claw.']
      let close
      return (t,shown,playing)=>{
        views.hidden=note.hidden=shown!=='arms'
        if(views.hidden)return
        const focused=orbitCenter()===handView.center
        trunk.visible=legs.visible=jaws.visible=!focused
        focusHand(arms,focused)
        if(close!==focused){
          close=focused
          views.firstChild.setAttribute('aria-pressed',String(!close))
          views.lastChild.setAttribute('aria-pressed',String(close))
        }
        const live=playing?'off':'polite'
        if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
        const text=captions[digitStep(t)%captions.length]
        if(note.textContent!==text)note.textContent=text
      }
    }
    if(id==='legs'){
      const views=document.createElement('div')
      views.className='bite-views'
      views.innerHTML='<button>Both legs</button><button>Foot close-up</button>'
      views.firstChild.onclick=()=>lookAt(view('legs'))
      views.lastChild.onclick=()=>lookAt(footView)
      const note=document.createElement('div')
      note.className='bite-stage'
      note.setAttribute('aria-live','polite')
      const captions=['Which toe reaches farthest? Press Step to compare.',
        '1 of 3 · The ring marks the inner toe.',
        '2 of 3 · The middle toe reaches past the gold line.',
        '3 of 3 · The ring now marks the outer toe.']
      // Match the claw order in the initial foot view. Keep anatomical
      // names on the buttons so the choices survive a change of angle.
      const choices=document.createElement('div')
      choices.className='toe-choices'
      choices.setAttribute('role','group')
      choices.setAttribute('aria-label','Which toe reaches farthest?')
      let guess=0
      for(const [label,index] of [['Outer',3],['Middle',2],['Inner',1]]){
        const button=document.createElement('button')
        button.textContent=label
        button.onclick=()=>{
          guess=index
          refresh(true,index*interval)
        }
        choices.append(button)
      }
      choices.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End')
      choices.onkeydown=e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
        const index=[...choices.children].indexOf(e.target)
        if(index<0)return
        const next=toeKey(index,e.key)
        if(next===undefined)return
        e.preventDefault()
        const target=choices.children[next]
        target.focus()
        target.click()
      }
      article.querySelector('.latin').after(views,note,choices)
      const lead=article.querySelector('.lead'),overview=lead.textContent
      const question='Imagine sliding this foot straight toward a wall. Which claw would touch it first?'
      const compare='The gold line joins the two side claws. Look for the tip beyond that line.'
      const answer='The middle claw sticks out past both side claws, so it would touch the wall first.'
      let close,lastGuess
      const draw=(t,shown,playing)=>{
        // Whole model runs the jaw clock. Keep the paused answer and
        // its caption until the foot view and its own clock return.
        views.hidden=note.hidden=shown!=='legs'
        const focused=orbitCenter()===footView.center
        choices.hidden=views.hidden||!focused
        if(views.hidden){
          if(close)lead.textContent=overview
          close=undefined
          return
        }
        if(close!==focused){
          focusFoot(legs,focused)
          close=focused
          // The full legs shrink each toe to a few pixels on a phone.
          // Enlarge only the markers, keeping them clear of adjacent toes.
          for(const {pointer} of pointers)pointer.scale.setScalar(focused?1:1.5)
          views.firstChild.setAttribute('aria-pressed',String(!close))
          views.lastChild.setAttribute('aria-pressed',String(close))
        }
        // Hide the far foot’s markers along with its geometry.
        if(focused)for(const {pointer,guide,side} of pointers){
          if(side!==Math.sign(footView.center[2]))pointer.visible=guide.visible=false
        }
        const step=digitStep(t)%captions.length
        if(choices.hidden||playing||step!==guess)guess=0
        if(lastGuess!==guess){
          lastGuess=guess
          for(const [i,button] of Array.from(choices.children).entries()){
            button.setAttribute('aria-pressed',String(guess===3-i))
          }
        }
        let text=captions[step]
        if(step===2&&!focused)text='2 of 3 · Try Foot close-up to compare the claw tips.'
        if(focused&&!step)text='Which toe reaches farthest? Tap a toe.'
        if(guess){
          // An answer marks one toe. Leave the cumulative shading for
          // the counting sequence, which resumes on Step or Play.
          for(let i=0;i<guess-1;i++)digits.legs[i].color.copy(natural)
          reach.visible=true
          text=guess===2?'Yes! The middle claw passes the gold line.':
            (guess===1?'Inner':'Outer')+' claw on the line. Which passes it?'
        }
        // Keep the question steady during playback. Explain a paused
        // comparison only while the measuring line is actually visible.
        const hint=!focused?overview:playing||!reach.visible?question:step===2?answer:compare
        if(lead.textContent!==hint)lead.textContent=hint
        if(reach.visible){
          const elapsed=t-digitStep(t)*interval
          for(const {guide} of pointers)showReach(guide,elapsed,playing)
        }
        const live=playing?'off':'polite'
        if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
        if(note.textContent!==text)note.textContent=text
      }
      const near=pointers.find(p=>p.side===Math.sign(footView.center[2]))
      draw.frameCenter=(center,yaw,pitch,span,aspect)=>{
        if(close)frameClaw(center,near.order,near.pointer.visible?near.pointer.position:null,yaw,pitch,span,aspect,draw.leftInset)
      }
      draw.pickButton=ray=>{
        if(choices.hidden)return
        const toe=pickToe(ray,ray.params.Points.threshold)
        if(toe)return choices.children[3-toe]
      }
      return draw
    }
    if(id!=='jaws')return
    const note=document.createElement('div')
    note.className='bite-stage'
    const control=document.createElement('label')
    control.className='bite-control'
    control.innerHTML='Open<input type="range" min="0" max="100" value="0" aria-label="Move the lower jaw from open to a narrow gap">Narrow'
    const slider=control.querySelector('input')
    // A range input emits no input event at an already selected endpoint.
    let time=0,previous=0
    slider.onpointerdown=()=>refresh(true,time)
    slider.onkeydown=e=>{
      if(['Home','End','PageUp','PageDown'].includes(e.key)||e.key.startsWith('Arrow'))refresh(true,time)
    }
    slider.oninput=()=>{
      const percent=slider.valueAsNumber
      if(percent!==previous)time=biteTime(percent,interval,percent<previous)
      previous=percent
      refresh(true,time)
    }
    const views=document.createElement('div')
    views.className='bite-views'
    views.innerHTML='<button>Side view</button><button>Front view</button>'
    views.firstChild.onclick=()=>lookAt(jawViews.side)
    views.lastChild.onclick=()=>lookAt(jawViews.front)
    article.querySelector('.latin').after(views,control,note)
    const captions=['Open · Look for the smaller teeth across the front of the snout.','Closing · Watch the tip travel farther than the hinge.',
      'Narrow gap · The teeth stay apart in this model.','Opening · The lower jaw drops.']
    const phases=captions.map(text=>text.split(' · ')[0])
    // Step changes the caption while focus stays on the toolbar. During
    // scrubbing the slider already announces the phase and gap itself.
    let announce=false
    function syncLive(){
      const live=announce&&document.activeElement!==slider?'polite':'off'
      if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
    }
    slider.onfocus=slider.onblur=syncLive
    return (t,shown,playing)=>{
      time=t
      views.hidden=note.hidden=control.hidden=!shown
      announce=!!shown&&!playing
      syncLive()
      const phase=status(t),text=captions[phase]
      const percent=bitePercent(lower.rotation.z,phase)
      previous=percent
      if(slider.valueAsNumber!==percent)slider.value=percent
      const value=phases[phase]+', '+percent+'% toward the narrow gap'
      if(slider.getAttribute('aria-valuetext')!==value)slider.setAttribute('aria-valuetext',value)
      if(note.textContent!==text)note.textContent=text
    }
  }
  function update(t=0,id=''){
    const toe=id==='legs'?digitStep(t)%4:0
    reach.visible=toe===2
    for(const {pointer,guide,order} of pointers){
      guide.visible=true
      pointer.visible=toe>0
      if(toe)pointer.position.fromArray(order[toe-1])
    }
    legs.visible=true
    jaws.visible=id!=='legs'
    trunk.visible=id!=='legs'
    arms.visible=id!=='legs'

    // Change the bright pad on the same frame as the ring and caption.
    // The darker pads show how many toes have already been counted.
    digits.legs.forEach((material,i)=>{
      material.color.copy(i===toe-1?lit:i<toe?counted:natural)
    })
    digits.arms.forEach((material,i)=>{
      const cycle=digits.arms.length+1,step=id==='arms'?t/interval%cycle:0
      // Crossfade the previous finger to the same darker teal used
      // for counted toes. Both pads fade back to skin at the loop.
      const rise=T.MathUtils.smoothstep(step,i+.72,i+1)
      const fade=T.MathUtils.smoothstep(step,cycle-.28,cycle)
      material.color.copy(lit)
      if(i+1<digits.arms.length)material.color.lerp(counted,T.MathUtils.smoothstep(step,i+1.72,i+2))
      material.color.lerp(natural,1-rise+fade)
    })
    if(id==='arms'||id==='legs')t=0
    const phase=status(t)
    const swing=phase===0?1:phase===2?-1:
      (phase===1?-1:1)*sin(Math.PI*(t/interval-stage(t)))
    const angle=.354+.144*swing
    if(lower.rotation.z===angle)return
    lower.rotation.z=angle
    for(const {side,mesh} of folds){
      const g=mesh.geometry,p=g.attributes.position
      for(let i=0;i<p.count;i++){
        const u=Math.floor(i/13)/14,v=(i%13)/12
        const x=-.74+.5*u+.066*sin(v*Math.PI),a=v*angle
        const z=.27+.1*u+.014*sin(17*u)*sin(v*Math.PI)
        p.setXYZ(i,x*cos(a)-.105*sin(a),x*sin(a)+.105*cos(a),side*z)
      }
      p.needsUpdate=true
      g.computeVertexNormals()
      g.boundingSphere=null
    }
  }
  function view(id,aspect=1){
    return camera(frames[id]||[.58,1.92,0,Math.max(9.91/aspect,5.97)*Math.min(aspect,1),-.35,.148])
  }
  update()
  return {root,targets,view,update,interval,status,nextStep,articleDiagram,timeForView,pickToe}
}
