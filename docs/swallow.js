// Approximate centreline in model coordinates, sampled from the esophagus
// and continued through the stomach entrance for the teaching view.
const path=[
  [0,1.468,-.007],[0,1.435,-.012],[.001,1.405,-.018],
  [.001,1.375,-.026],[.001,1.34,-.029],[.001,1.30,-.027],
  [.002,1.27,-.020],[.006,1.24,-.007],[.009,1.225,.001],
  [.013,1.21,.011],[.017,1.2,.016],[.029,1.193,.022],[.055,1.18,.035]
]
export function centre(y){
  const i=path.findIndex(p=>p[1]<=y)
  if(i<=0)return path[i===0?0:path.length-1]
  const a=path[i-1],b=path[i],t=(a[1]-y)/(a[1]-b[1])
  return [a[0]+t*(b[0]-a[0]),y,a[2]+t*(b[2]-a[2])]
}
export function wave(y,food){
  // The tube opens around the bite and narrows just behind it.
  const offset=y-food
  return 1+.65*Math.exp(-((offset/.017)**2))-.55*Math.exp(-(((offset-.029)/.012)**2))
}

function bite(){
  const vertices=[],indices=[]
  for(let j=0;j<=12;j++){
    const a=Math.PI*j/12
    for(let k=0;k<20;k++){
      const b=Math.PI*k/10,x=Math.sin(a)*Math.cos(b),y=Math.cos(a),z=Math.sin(a)*Math.sin(b)
      const n=Math.hypot(x,y*.7,z)
      vertices.push(.009*x,.013*y,.009*z,x/n,.7*y/n,z/n,1)
      const i=j*20+k,h=j*20+(k+1)%20
      if(j<12)indices.push(i,h,i+20,h,h+20,i+20)
    }
  }
  return {name:'bite',style:[1,'ffdc56',1,0],vertices:new Float32Array(vertices),indices:new Uint16Array(indices),dynamic:true,
    min:[-.02,1.15,-.05],max:[.08,1.48,.06]}
}

export function swallowScene(tube,stomach){
  const food=bite(),offsets=food.vertices.slice()
  const source=tube.vertices
  const wall={...tube,vertices:source.slice(),dynamic:true,style:[1,'ffac92',.59,1],
    min:[-.02,1.19,-.05],max:[.04,1.47,.04]}
  const axis=[]
  for(let i=0;i<source.length;i+=7)axis.push(centre(source[i+1]))
  return {
    items:[food,{...stomach,style:[1,'ffa389',.51,1]},wall],
    move(progress){
      const y=1.454-.274*progress,position=centre(y)
      for(let i=0;i<offsets.length;i+=7){
        for(let k=0;k<3;k++)food.vertices[i+k]=offsets[i+k]+position[k]
      }
      const v=wall.vertices,strength=Math.min(1,(1-progress)*24)
      for(let i=0;i<v.length;i+=7){
        const [cx,,cz]=axis[i/7],py=source[i+1]
        const scale=1+(wave(py,y)-1)*strength,dx=source[i]-cx,dz=source[i+2]-cz
        v[i]=cx+dx*scale
        v[i+2]=cz+dz*scale
        const slope=strength*(wave(py+.0005,y)-wave(py-.0005,y))/.001
        const nx=source[i+3],nz=source[i+5],ny=source[i+4]*scale-slope*(nx*dx+nz*dz)
        const length=Math.hypot(nx,ny,nz)||1
        v[i+3]=nx/length;v[i+4]=ny/length;v[i+5]=nz/length
      }
    }
  }
}

export function nextSwallowStep(progress){
  return [.4,.8,.93,1].find(p=>p>progress)??0
}

export function swallowControls(article,icon,change){
  const box=document.createElement('section')
  box.className='swallow'
  box.innerHTML='<div><button></button><button aria-label="Next swallowing step">'+icon('Step')+'Step</button><button aria-label="End swallowing demonstration">'+icon('X')+'</button></div><input type="range" min="0" max="100" step="1" aria-label="Swallowing progress"><p></p>'
  article.querySelector('.latin').after(box)
  const [play,step,exit]=box.querySelectorAll('button'),note=box.lastElementChild
  const slider=box.querySelector('input')
  let active=false,playing=false,progress=0,previous
  function paint(){
    const percent=Math.round(progress*100)
    if(slider.valueAsNumber!==percent)slider.valueAsNumber=percent
    const text=progress<.12?'The yellow bite enters the esophagus.':
      progress<.72?'Muscle squeezes behind the bite, pushing it toward the stomach.':
      progress<.97?'A ring of muscle relaxes to let the bite enter the stomach.':
      'The bite is in the stomach. The ring closes again.'
    if(note.textContent!==text)note.textContent=text
  }
  function set(on,run){
    const reframe=on!==active
    active=on;playing=run;previous=undefined
    play.innerHTML=icon(run?'Pause':'Play')+(!on?'Swallow':run?'Pause':progress===1?'Replay':'Resume')
    exit.hidden=slider.hidden=note.hidden=!active
    note.setAttribute('aria-live',run?'off':'polite')
    paint()
    change(reframe)
  }
  play.onclick=()=>{if(progress===1)progress=0;set(true,!playing)}
  slider.onpointerdown=()=>{if(playing)set(true,false)}
  slider.oninput=()=>{
    progress=slider.valueAsNumber/100
    set(true,false)
  }
  step.onclick=()=>{
    progress=active?nextSwallowStep(progress):0
    set(true,false)
  }
  exit.onclick=()=>{progress=0;set(false,false);play.focus()}
  set(false,false)
  return {
    get active(){return active},
    tick(time,running){
      if(previous!==undefined&&running&&playing){
        progress=Math.min(1,progress+Math.min(160,time-previous)/6000)
        if(progress===1)set(true,false)
        else paint()
      }
      previous=running&&playing?time:undefined
      return progress
    },
    get playing(){return playing}
  }
}
