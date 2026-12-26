// Illustrative paths sampled from the two ureter meshes, in model mm.
// The dots show direction only. The two sides share a teaching clock.
const paths=[
  [[40,1112,-13],[32,1090,-6],[32,1065,2],[30,1035,10],[30,1005,16],
   [32,975,6],[35,955,-14],[39,935,-34],[41,920,-37],[36,907,-33],[28,898,-28]],
  [[-36,1096,-8],[-27,1076,-3],[-30,1055,2],[-31,1035,6],[-32,1005,13],
   [-32,975,4],[-35,955,-25],[-37,935,-37],[-37,920,-36],[-32,906,-31],[-19,895,-27]]
]
export function urinePoint(side,progress){
  const path=paths[side]
  const y=path[0][1]*(1-progress)+path.at(-1)[1]*progress
  let i=1
  while(i<path.length-1&&path[i][1]>y)i++
  const a=path[i-1],b=path[i],t=(y-a[1])/(b[1]-a[1])
  return a.map((x,k)=>(x+t*(b[k]-x))/1000)
}

const stops=[0,5500,8000]
export function urineFrame(ms){
  const stage=ms<3000?0:ms<8000?1:2
  return {stage,progress:Math.max(0,Math.min(1,(ms-3000)/5000))}
}

export function urinaryFlow(group,viewer,ui,icon,request){
  const box=document.createElement('section')
  box.className='urine-flow'
  box.innerHTML='<div><button></button><button>'+icon('Step')+ui.discover.step+'</button>'+
    '<button aria-label="'+ui.close+'">'+icon('X')+'</button></div><p></p>'
  group.after(box)
  const [play,step,end]=box.querySelectorAll('button'),note=box.lastElementChild
  const dots=paths.map(()=>{
    const dot=document.createElement('i')
    dot.className='urine-dot'
    dot.hidden=true
    dot.setAttribute('aria-hidden','true')
    viewer.append(dot)
    return dot
  })
  let elapsed=0,playing=false,active=false,last
  function controls(){
    last=undefined
    const label=!active?ui.traceUrine:playing?ui.pause:elapsed===8000?ui.replayUrine:ui.resumeUrine
    play.innerHTML=icon(playing?'Pause':'Play')+label
    note.hidden=end.hidden=!active
    note.setAttribute('aria-live',playing?'off':'polite')
    request()
  }
  play.onclick=()=>{
    if(elapsed===8000)elapsed=0
    active=true
    playing=!playing
    controls()
  }
  step.onclick=()=>{
    elapsed=active?stops[(urineFrame(elapsed).stage+1)%3]:0
    active=true
    playing=false
    controls()
  }
  end.onclick=()=>{
    elapsed=0
    active=playing=false
    controls()
    play.focus()
  }
  controls()
  return {
    remove(){box.remove();dots.forEach(dot=>dot.remove())},
    pause(){if(playing){playing=false;controls()}},
    draw(time,running,project){
      if(playing&&running&&last!==undefined)elapsed=Math.min(8000,elapsed+Math.min(180,time-last))
      if(playing&&elapsed===8000){playing=false;controls()}
      last=playing&&running?time:undefined
      if(playing&&running)request()
      const {stage,progress}=urineFrame(elapsed)
      const text=ui.urineStages[stage]
      if(note.textContent!==text)note.textContent=text
      dots.forEach((dot,i)=>{
        dot.hidden=!active
        if(!active)return
        const [x,y]=project(urinePoint(i,progress))
        dot.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)'
      })
    }
  }
}
