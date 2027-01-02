import {T,ink} from '../lib/forms.js'
import {stringMotion} from '../lib/string-motion.js'
import {scene} from '../lib/organics.js'
import {exhibit} from '../lib/exhibit.js'
import {mesh,group,bar,box,cyl,bead,plate,paint,light,steel} from '../gears/parts.js'

const black=paint(0x090b10,.16,.23),ebony=paint(0x191617,.08,.56)
const maple=paint(0xe5a452,.04,.46),cream=paint(0xfff6df,.04,.38)
const silver=paint(0xb9c6d4,.74,.28),wire=paint(0xec7939,.48,.29)
const blue=ink(0x00bce5)
const pearl=paint(0xd1d5d8,.13,.47),nickel=paint(0x78858e,.68,.38)
const nut=3.14,bridge=-3.34,scale=nut-bridge
const spacing=y=>.07+.035*(nut-y)/scale
const stringX=(i,y)=>(i-2.5)*spacing(y)

function outline(x,y,...curves){
  const shape=new T.Shape()
  shape.moveTo(x,y)
  for(const c of curves)shape.bezierCurveTo(...c)
  shape.closePath()
  return shape
}

function body(parent){
  const shape=outline(-.27,-1.23,
    [-.72,-1.55,-.95,-1.26,-.95,-.81],
    [-.96,-.53,-1.22,-.53,-1.34,-.92],
    [-1.57,-1.65,-1.02,-1.96,-1.06,-2.52],
    [-1.1,-2.99,-1.65,-3.24,-1.52,-4.02],
    [-1.41,-4.65,-.76,-4.85,0,-4.85],
    [.85,-4.85,1.44,-4.57,1.5,-3.98],
    [1.59,-3.18,1.05,-2.98,1.06,-2.43],
    [1.07,-2.07,1.42,-1.74,1.24,-1.23],
    [1.13,-.96,.92,-1,.88,-1.23],
    [.8,-1.66,.54,-1.82,.27,-1.57])
  const shell=new T.ExtrudeGeometry(shape,{depth:.31,curveSegments:16,bevelSegments:5,bevelSize:.064,bevelThickness:.064})
  mesh(parent,black,shell,0,0,-.155)
  const guard=outline(-.31,-1.45,
    [-.85,-1.75,-1.09,-1.36,-1.08,-.91],
    [-1.12,-1.7,-.54,-2.14,-.56,-2.72],
    [-.57,-3.07,-.48,-3.35,-.38,-3.36],
    [-.38,-3.36,-.38,-3.13,-.38,-3.13],
    [-.38,-3.13,.4,-3.13,.4,-3.13],
    [.41,-3.83,.55,-4.13,1.02,-4.09],
    [1.57,-4.04,1.11,-3.28,.97,-2.78],
    [.78,-2.19,1.17,-1.84,1.04,-1.44],
    [.89,-1.77,.51,-1.95,.28,-1.69])
  plate(parent,ebony,guard,.024,0,0,.232,.009)
  plate(parent,pearl,guard,.018,0,0,.251,.005)
  for(const [x,y] of [[-.99,-1.43],[-.51,-1.62],[-.63,-2.22],[-.49,-2.97],[.55,-1.86],[.98,-1.72],[.81,-2.3],[.93,-2.96],[1.23,-3.75],[.7,-3.96],[.49,-3.47]]){
    cyl(parent,silver,.023,.012,x,y,.265,10)
    box(parent,ebony,.03,.006,.003,x,y,.272).rotation.z=.65
  }
  box(parent,cream,1.29,1.57,.026,0,-3.12,-.228)
  for(let i=0;i<6;i++)box(parent,ebony,.06,.14,.012,(i-2.5)*.105,-3.66,-.245)
  box(parent,silver,.54,.66,.052,0,-1.94,-.24)
  for(const x of [-.2,.2])for(const y of [-1.7,-2.18])cyl(parent,ebony,.033,.018,x,y,-.27,10)
}

function neck(parent,batch){
  const board=new T.Shape()
  board.moveTo(-.21,nut)
  board.lineTo(.21,nut)
  board.lineTo(.28,-1.61)
  board.lineTo(-.28,-1.61)
  plate(parent,maple,board,.227,0,0,.223,.012)
  const head=outline(-.21,nut,
    [-.21,3.5,.09,4.36,.17,4.64],
    [.27,5.02,.76,4.98,.76,4.61],
    [.76,4.34,.48,4.36,.47,4.16],
    [.45,3.93,.73,3.85,.46,3.62],
    [.23,3.43,.21,3.36,.21,nut])
  plate(parent,maple,head,.16,0,0,.185,.016)
  box(parent,cream,.438,.045,.055,0,nut,.362)
  // Keep the tuners separate so close-ups can skip the entire headstock assembly.
  const frets=group(parent),tuners=group(parent)
  frets.name='frets'
  tuners.name='tuners'
  let last=nut
  for(let n=1;n<=22;n++){
    const y=bridge+scale*2**(-n/12)
    bar(frets,silver,.011,[-.21-.014*(nut-y),y,.344],[.21+.014*(nut-y),y,.344],8)
    if([3,5,7,9,12,15,17,19,21].includes(n))
      for(const x of n===12?[-.118,.118]:[0])cyl(frets,ebony,.033,.01,x,(last+y)/2,.338,12)
    last=y
  }
  for(let i=0;i<6;i++){
    const y=3.44+i*.226,x=-.066+i*.066
    cyl(tuners,silver,.076,.22,x,y,.202,12)
    cyl(tuners,steel,.042,.107,x,y,.35,12)
    box(tuners,silver,.162,.18,.083,x,y,.081)
    bar(tuners,steel,.023,[x,y,.09],[x-.205,y+.06,.09],8)
    cyl(tuners,silver,.072,.065,x-.207,y+.06,.09,12,'x').scale.z=.52
    bar(tuners,light,.007,[stringX(i,nut),nut,.396],[x-.036,y,.355],6)
  }
  batch(frets)
  batch(tuners)
}

// A single winding surrounds all six pole pieces.
function capsule(parent,material,half,r,z,depth,hole=0){
  const shape=new T.Shape()
  function loop(path,r){
    path.absarc(half,0,r,-Math.PI/2,Math.PI/2,false)
    path.absarc(-half,0,r,Math.PI/2,Math.PI*1.5,false)
    path.closePath()
  }
  loop(shape,r)
  if(hole){
    const path=new T.Path()
    loop(path,hole)
    shape.holes.push(path)
  }
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:5})
  return mesh(parent,material,geometry,0,0,z)
}

// One continuous wire spirals out over the darker winding below.
// Give each semicircle as many samples as a straight run.
const turns=3
class PickupWire extends T.Curve{
  constructor(half){
    super()
    this.half=half
  }
  getPoint(t,out=new T.Vector3()){
    const u=t*turns*4%4,r=.052+.045*t
    const side=u<2?1:-1
    const phase=u%2
    if(phase<1)return out.set(side*(2*phase-1)*this.half,-side*r,.069)
    const angle=(phase-1.5)*Math.PI
    return out.set(side*(this.half+r*Math.cos(angle)),side*r*Math.sin(angle),.069)
  }
  getPointAt(t,out){return this.getPoint(t,out)}
}
function pickupCoil(parent,half){
  const winding=group(parent)
  winding.name='winding'
  capsule(winding,paint(0x672b19,.2,.44),half,.101,.023,.039,.045)
  const path=new PickupWire(half)
  mesh(winding,wire,new T.TubeGeometry(path,turns*48,.0065,8),0,0,0).name='coil'
  for(const t of [0,1]){
    const {x,y,z}=path.getPoint(t)
    bar(winding,wire,.0065,[x,y,z],[x,y,.016],8)
    bead(winding,wire,.0065,x,y,z,8)
  }
  return winding
}

// The selector walks from bridge to neck and back through the two pairs.
const positions=[0,1,2,3,4,3,2,1]
const step=2,quarterPeriod=2/3
// Pause once each marker has reached its pickup, including both
// branches at positions 2 and 4.
const traceEnd=.85
export const selectorTime=index=>(index+traceEnd)*step
const bridgePickup=()=>0
const selected=t=>positions[Math.floor(t/step)%positions.length]
// A schematic overlay in the switch close-up, above the pickguard.
// The routes share a trunk so a two-pickup setting reads as a fork.
function guide(parent,name,points){
  const line=group(parent)
  line.name=name
  for(let i=1;i<points.length;i++){
    bar(line,blue,.015,points[i-1],points[i],8)
    bead(line,blue,.015,...points[i],8)
  }
  return {line,points}
}

// Read the diagram from the switch toward the selected pickups.
// A pair shares one travelling marker until the path forks.
function selectorTrace(controls,coils){
  const ring=ink(0x102033),gold=ink(0xffcf37)
  const paths=coils.map(({branch},i)=>{
    const curve=new T.CurvePath()
    for(const {points} of [...coils.slice(0,i+1).map(c=>c.trunk),branch]){
      for(let j=points.length-1;j>0;j--){
        curve.add(new T.LineCurve3(new T.Vector3(...points[j]),new T.Vector3(...points[j-1])))
      }
    }
    const dot=group(controls)
    dot.name='selectorTrace'
    cyl(dot,ring,.044,.013,0,0,.023,18)
    cyl(dot,gold,.030,.014,0,0,.032,18)
    return {curve,dot,length:curve.getLength()}
  })
  return (position,progress,show)=>{
    if(!show){
      for(const {dot} of paths)dot.visible=false
      return
    }
    const first=Math.floor(position/2),last=Math.ceil(position/2)
    const reach=paths[last].length-.065
    const distance=.13+(reach-.13)*Math.min(1,progress/traceEnd)
    paths.forEach(({curve,dot,length},i)=>{
      dot.visible=i>=first&&i<=last
      if(!dot.visible)return
      curve.getPoint(Math.min(length-.065,distance)/length,dot.position)
      if(i>first&&dot.position.distanceTo(paths[first].dot.position)<.05)dot.visible=false
    })
  }
}
function electronics(pickups,controls){
  const coils=[]
  for(const [i,y] of [-2.92,-2.4,-1.88].entries()){
    const p=group(pickups,null,0,y,.262)
    const slope=i===0?-.29:0
    p.rotation.z=Math.atan(slope)
    const half=spacing(y)*2.5/Math.cos(p.rotation.z)
    const rim=capsule(p,blue,half,.137,0,.009)
    rim.name='active'
    capsule(p,ebony,half,.102,.01,.012)
    const cover=capsule(p,cream,half,.087,.022,.057)
    const winding=pickupCoil(p,half)
    for(const s of [-1,1])cyl(p,nickel,.022,.013,s*(half+.166),0,.014,12)
    for(let j=0;j<6;j++){
      const x=stringX(j,y)/(1+(j-2.5)*.035*slope/scale)
      cyl(p,silver,.031,.085,x/Math.cos(p.rotation.z),0,.052,12).name='pole'
    }
    const start=new T.Vector3(half,.12,.009).applyEuler(p.rotation).add(p.position)
    const top=y+(i===0?.232:.17)
    const join=[.75,top-.095,.294]
    const branch=guide(controls,'pickupRoute',[start.toArray(),[.44,top,.294],[.655,top,.294],join])
    const trunk=guide(controls,'selectorPath',i===0
      ?[join,[.75,-2.828,.294],[1.014,-3.084,.294],[.915,-3.18,.294]]
      :[join,coils[i-1].join])
    coils.push({rim,cover,winding,branch,trunk,join})
  }
  for(const [x,y] of [[.55,-2.91],[.721,-3.34],[.902,-3.77]]){
    cyl(controls,ebony,.128,.022,x,y,.273,24)
    cyl(controls,cream,.121,.11,x,y,.334,24,'z',.088)
    cyl(controls,pearl,.081,.008,x,y,.393,20)
    box(controls,ebony,.014,.055,.009,x,y+.064,.398)
  }
  const slot=group(controls,null,.915,-3.18,.27)
  slot.rotation.z=.51
  box(slot,ebony,.037,.43,.013,0,0,0)
  const lever=group(slot)
  lever.name='selector'
  bar(lever,steel,.016,[0,0,0],[0,0,.215],8)
  cyl(lever,ebony,.051,.11,0,0,.227,12,'z',.04)
  cyl(lever,cream,.045,.103,0,0,.25,12,'z',.035)
  const jack=group(controls,null,.53,-4.208,.22)
  jack.rotation.z=.6
  cyl(jack,silver,.141,.038,0,0,0,32).scale.z=2.09
  cyl(jack,ebony,.095,.04,0,0,.008,24).scale.z=2.13
  cyl(jack,steel,.078,.041,0,-.073,.024,6)
  cyl(jack,black,.045,.025,0,-.073,.044,12)
  const trace=selectorTrace(controls,coils)
  return (t,id)=>{
    const position=id==='strings'?0:selected(t)
    lever.rotation.x=(2-position)*.37
    coils.forEach(({rim,cover,winding,branch,trunk},i)=>{
      rim.visible=id!=='strings'&&Math.abs(i*2-position)<=1
      branch.line.visible=id==='controls'&&rim.visible
      trunk.line.visible=id==='controls'&&position>=i*2-1
      winding.visible=id==='pickups'
      cover.visible=!winding.visible
    })
    trace(position,(t/step)%1,id==='controls')
  }
}

// Each string bends over a rounded contact and descends through its own slot.
function mountStrings(saddles,strings,batch){
  const block=new T.Shape()
  block.moveTo(-.041,.072)
  block.lineTo(.041,.072)
  block.lineTo(.041,-.157)
  block.lineTo(-.041,-.157)
  block.closePath()
  const slot=new T.Path()
  slot.moveTo(-.025,-.012)
  slot.lineTo(-.025,-.116)
  slot.lineTo(.025,-.116)
  slot.lineTo(.025,-.012)
  slot.closePath()
  block.holes.push(slot)
  const screws=group(saddles,null,0,bridge,0)
  screws.name='screws'
  box(saddles,steel,.72,.031,.082,0,bridge-.282,.317)
  for(let i=0;i<6;i++){
    const x=stringX(i,bridge)
    const gauge=i===2?.012:.010-i*.00072
    const contact=.392-gauge
    const saddle=group(saddles,null,x,bridge,0)
    saddle.name='saddle'
    plate(saddle,steel,block,.072,0,0,.323,.007)
    box(saddle,ebony,.049,.103,.005,0,-.064,.282)
    cyl(saddle,light,.021,.09,0,0,contact-.021,16,'x').name='contact'
    for(const side of [-.027,.027]){
      cyl(screws,nickel,.014,.008,x+side,.044,.362,10)
      cyl(screws,ebony,.008,.004,x+side,.044,.366,6)
    }
    bar(screws,silver,.014,[x,-.16,.318],[x,-.298,.318],8)
    cyl(screws,silver,.026,.014,x,-.302,.318,12,'y')
    const bend=new T.QuadraticBezierCurve3(
      new T.Vector3(0,0,.392),new T.Vector3(0,-.046,.392),new T.Vector3(0,-.088,.278))
    mesh(saddle,nickel,new T.TubeGeometry(bend,8,gauge,8),0,0,0).name='tail'
    if(i!==2)bar(strings,nickel,gauge,[x,bridge,.392],[stringX(i,nut),nut,.396],6)
  }
  batch(screws)
}

export function create(){
  const overview=[0,0,0,3.4,10,.15,.08]
  const w=exhibit(overview)
  const stringView=[-.52,0,.38,4.55,9.3,0,0]
  const update=w.update
  w.update=(t=0,id='',aspect=1)=>{
    // Compare successive extremes and crossings without cycling pickups.
    w.interval=id==='strings'?quarterPeriod:step
    w.status=id==='strings'?bridgePickup:selected
    // Keep both endpoints in frame on narrow article panels.
    const wide=aspect>1
    stringView[0]=wide?0:-.52
    stringView[1]=wide?.52:0
    stringView[3]=wide?9.3:4.55
    stringView[4]=wide?4.55:9.3
    const angle=Math.max(0,Math.min(1.29,aspect-.32))
    w.root.rotation.z=!id?-angle:id==='strings'&&wide?-Math.PI/2:0
    overview[3]=10*Math.sin(angle)+2.1*Math.cos(angle)
    overview[4]=10*Math.cos(angle)+2.1*Math.sin(angle)
    update(t,id)
  }
  const strings=w.detail('strings',[0,.32,.39],stringView)
  const pickups=w.detail('pickups',[-.25,-2.4,.34],[0,-2.4,.32,1.47,1.68,-.08,.32])
  const controls=w.detail('controls',[.91,-3.18,.41],[.48,-3,.31,1.96,2.92,.05,.08])
  const saddles=w.detail('bridge',[0,bridge,.32],[0,bridge,.32,1.38,.98,-.35,.35])
  body(w.root)
  const {batch}=scene()
  neck(strings,batch)
  box(saddles,nickel,.737,.492,.055,0,-3.422,.252)
  for(const x of [-.327,.327])cyl(saddles,steel,.036,.027,x,-3.2,.286,12)
  // The removable tremolo arm rests below the saddles.
  cyl(saddles,steel,.038,.031,.318,-3.548,.293,16)
  bar(saddles,silver,.021,[.318,-3.548,.305],[.318,-3.548,.41])
  bar(saddles,silver,.021,[.318,-3.548,.41],[.414,-3.76,.486])
  bar(saddles,silver,.021,[.414,-3.76,.486],[.102,-4.15,.542])
  bead(saddles,silver,.021,.318,-3.548,.41,12)
  bead(saddles,silver,.021,.414,-3.76,.486,12)
  bar(saddles,cream,.041,[.102,-4.15,.542],[-.062,-4.36,.566])
  mountStrings(saddles,strings,batch)
  w.interval=step
  w.status=selected
  w.statusArticle='controls'
  const start=[stringX(2,bridge),bridge,.392],end=[stringX(2,nut),nut,.396]
  const open=group(strings),short=group(strings)
  open.name='openString'
  short.name='twelfthFret'
  short.visible=false
  // The fret crown is at .344 + .011. Rest the string radius above it.
  const halfway=bridge+scale/2
  const contact=[stringX(2,halfway),halfway,.367]
  const traceX=-2.18
  const fullMotion=stringMotion(open,start,end,quarterPeriod,traceX)
  const halfMotion=stringMotion(short,start,contact,quarterPeriod/2,traceX)
  bar(short,nickel,.012,contact,end,8)
  bead(short,blue,.072,...contact,16)
  let stopped=false
  w.setFretted=pressed=>{stopped=pressed}
  w.motion.push(electronics(pickups,controls),(t,id)=>{
    short.visible=stopped&&id==='strings'
    open.visible=!short.visible
    if(short.visible)halfMotion(t,id)
    else fullMotion(t,id)
  })
  // One common time step resolves both peaks of the faster vibration.
  const tick=quarterPeriod/2
  let replayAt
  function inspectRoute(index){
    replayAt=selectorTime(index)
    return replayAt
  }
  w.nextStep=(t,id)=>{
    if(id==='controls')return inspectRoute(Math.floor(t/step)+1)
    if(id==='strings')return (Math.floor(t/tick+1e-6)+1)*tick
  }
  w.articleDiagram=(article,id,refresh)=>{
    stopped=false
    replayAt=undefined
    if(article.classList.contains('guided'))return
    if(id==='controls'){
      const panel=document.createElement('div')
      panel.className='fret-compare'
      panel.innerHTML='<div role="group" aria-label="Choose a pickup switch position and pause"></div>'
      const group=panel.firstChild
      const buttons=Array.from({length:5},(_,index)=>{
        const button=document.createElement('button')
        button.textContent=String(index+1)
        button.setAttribute('aria-label','Position '+(index+1))
        button.onclick=()=>refresh(true,inspectRoute(index))
        group.append(button)
        return button
      })
      group.onkeydown=event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return
        const i=buttons.indexOf(event.target)
        if(i<0)return
        const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}[event.key]
        if(next===undefined)return
        event.preventDefault()
        if(!buttons[next])return
        buttons[next].focus()
        buttons[next].click()
      }
      article.querySelector('.latin').after(panel)
      let previous
      const draw=(time,shown)=>{
        panel.hidden=shown!=='controls'
        if(panel.hidden||time!==replayAt)replayAt=undefined
        const active=selected(time)
        if(active===previous)return
        previous=active
        buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(index===active)))
      }
      // Play traces the route just chosen before cycling to the next
      // setting. Preserve the return direction and ordinary mid-route pauses.
      draw.advance=(time,elapsed)=>{
        if(time===replayAt)time=Math.floor(time/step)*step
        replayAt=undefined
        return time+elapsed
      }
      return draw
    }
    if(id!=='strings')return
    const panel=document.createElement('div')
    panel.className='fret-compare'
    panel.innerHTML=`<div role="group" aria-label="Choose a vibrating length and pause">
      <button>Open string</button><button>12th fret</button>
    </div><span role="status"></span>`
    article.querySelector('.latin').after(panel)
    const buttons=panel.querySelectorAll('button')
    const hint=panel.querySelector('span')
    function choose(pressed){
      w.setFretted(pressed)
      buttons[0].setAttribute('aria-pressed',String(!pressed))
      buttons[1].setAttribute('aria-pressed',String(pressed))
    }
    choose(false)
    buttons.forEach((button,i)=>button.onclick=()=>{
      choose(i===1)
      refresh(true,0)
    })
    return (t,shown,playing)=>{
      const result=stopped?'Half length · Two vibrations in eight steps.':
        'Full length · One vibration in eight steps.'
      const elapsed=Math.round(t/tick)
      const index=elapsed%8
      let text=result
      if(!playing&&Math.abs(t/tick-elapsed)<1e-5){
        if(!elapsed)text='Press Step eight times. How many full vibrations do you see?'
        else if(index)text='Step '+index+' of 8 · Follow the yellow dot.'
        else text='Step 8 of 8 · '+(stopped?'Two full vibrations.':'One full vibration.')
      }
      if(hint.textContent!==text)hint.textContent=text
    }
  }
  return w
}
