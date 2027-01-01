import {model,metal,bead,bar,path,sky,coral,aqua,tau} from '../lib/forms.js'
// A short pendulum completes a round trip in two model seconds.
// Use the same period for the animation and the completed-trip counters.
const period=length=>2*Math.sqrt(length)
// Step visits every second of the first shared cycle. Later cycles have
// higher counts, so keep the first-trip prompts out of those pauses.
const checkpoints=[
  'Each bar fills in two parts. Out, then back.',
  'Short is halfway. Why is its count still zero?',
  'Short is back. Only a full round trip counts.',
  'Middle is back. Who is still on the first trip?',
  'Two short trips take as long as one long trip.',
  'Short is halfway again. Who returns with it next?',
  'Short and middle return. Long is on the other side.',
  'Long is heading back. Will short get there too?',
  'Short and long return together. What about middle?',
  'Middle finishes its third trip, one second later.',
  'Short has made 5 trips. Long has made 2½.',
  'One more second. Which ones will return together?',
  'All three return together after 6, 4 and 3 trips.'
]
export function create(){
  const {root,part,targets}=model()
  const steel=metal(0x93b8da)
  bar(root,steel,.081,[-3.55,2.22,0],[3.55,2.22,0])
  for(const x of [-3.52,3.52]){
    bar(root,steel,.09,[x,2.22,0],[x,-2.28,0])
    bar(root,steel,.14,[x,-2.28,-.95],[x,-2.28,.95])
  }
  const bobs=[['short',1,coral],['middle',2.25,sky],['long',4,aqua]].map(([id,l,c],i)=>{
    const x=(i-1)*2.2,g=part(id,[0,-l,0])
    g.position.set(x,2.22,0)
    bead(g,metal(c),.265,0,-l,0,24)
    bar(g,steel,.029,[0,0,0],[0,-l,0])
    bead(g,steel,.138,0,0,0)
    path(root,metal(c),t=>[x+l*Math.sin(.42*(t-.5)),2.22-l*Math.cos(.42*(t-.5)),-.17],.015,34)
    return {g,l,id,x,seconds:period(l)}
  })
  function update(t){
    for(const {g,seconds} of bobs)g.rotation.z=.21*Math.cos(tau*t/seconds)
  }
  function view(id,aspect=1){
    const b=bobs.find(q=>q.id===id)
    return {center:b?[b.x,2.22-b.l/2,0]:[0,0,0],span:b?Math.max(2.45,(b.l+1.1)*Math.min(1,aspect)):Math.min(1,aspect)*Math.max(5.7,8.5/aspect),yaw:-.11,pitch:.082}
  }
  function trips(t){
    return bobs.map(({seconds})=>Math.floor(t/seconds))
  }
  // A pause exactly at the starting side shows the trip just completed.
  // The next tenth of a second starts filling the bar again.
  function tripProgress(t){
    return bobs.map(({seconds})=>t===0?0:(t%seconds||seconds)/seconds)
  }
  function stepHint(t){
    if(!Number.isInteger(t)||t<0)return
    if(t<checkpoints.length)return checkpoints[t]
    const returned=bobs.filter(b=>t%b.seconds===0).map(b=>b.id)
    if(returned.length===bobs.length)return 'All three are back! They meet here every 12 s.'
    const names=returned.join(' and ')
    const who=names?names[0].toUpperCase()+names.slice(1):'None'
    return who+(returned.length===1?' is':' are')+' back. All three in '+(12-t%12)+' s.'
  }
  function articleDiagram(article,id,refresh){
    if(article.classList.contains('guided'))return
    const panel=document.createElement('section')
    panel.className='swing-trips'
    const stops=[0,4,6,12]
    panel.innerHTML=`<b>Round trips · <strong></strong></b>
      <div class="swing-counts">${['Short','Middle','Long'].map(name=>
        '<span>'+name+' <b></b><progress aria-label="'+name+' pendulum round trip" value="0"></progress></span>').join('')}</div>
      <div role="group" aria-label="Pause at a model time">
        ${stops.map(t=>'<button>'+t+' s</button>').join('')}
      </div><span aria-live="polite" aria-atomic="true"><span class="swing-summary"></span><span></span></span>`
    article.querySelector('.latin').after(panel)
    const clock=panel.querySelector('strong'),hint=panel.lastElementChild.lastElementChild
    const counts=panel.querySelectorAll('.swing-counts b')
    const bars=panel.querySelectorAll('progress')
    const buttons=panel.querySelectorAll('button')
    buttons.forEach((button,i)=>button.onclick=()=>refresh(true,stops[i]))
    const summary=panel.querySelector('.swing-summary')
    let last,previousStop,previousView,previousPause
    return (t,shown,playing)=>{
      const tenth=Math.floor(t*10)
      if(tenth!==last){
        last=tenth
        clock.textContent=(tenth/10).toFixed(1)+' s'
        const values=trips(t),fractions=tripProgress(tenth/10)
        bars.forEach((bar,i)=>{
          const value=fractions[i]
          bar.value=value
          const leg=value===0?'at the start':value===1?'round trip complete':
            value===.5?'at the far end':value<.5?'on the way out':'on the way back'
          bar.setAttribute('aria-valuetext',Math.round(value*100)+'%, '+leg)
        })
        counts.forEach((node,i)=>{
          const value=String(values[i])
          if(node.textContent!==value)node.textContent=value
        })
      }
      const stop=!playing&&Number.isInteger(t)?t:-1
      // Read the clock and all three counts together on pause or Step.
      // The live region stays quiet while the clock advances.
      const pause=playing?null:tenth
      if(stop===previousStop&&shown===previousView&&pause===previousPause)return
      previousPause=pause
      const [short,middle,long]=trips(t)
      summary.textContent=playing?'':(tenth/10).toFixed(1)+' seconds. Completed round trips. '+
        'Short '+short+', middle '+middle+', long '+long+'. '
      previousStop=stop
      if(previousView!==shown)panel.classList.toggle('compare-all',!shown)
      previousView=shown
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(stop===stops[i])))
      hint.textContent=stepHint(stop)??(shown?
        'Choose Whole model to watch all three together.':
        checkpoints[0])
    }
  }
  return {root,targets,update,view,trips,tripProgress,stepHint,interval:1,nextStep:t=>Math.floor(t)+1,articleDiagram}
}
