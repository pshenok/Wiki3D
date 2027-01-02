// A schematic pressure comparison, following Kier and Smith's proposed
// sucker mechanism. Water resists expansion inside the sealed chamber.
// https://pubmed.ncbi.nlm.nih.gov/29314931/
const stages=[
  ['Approach','Water can move freely under the rim.'],
  ['Seal','The soft rim closes against the surface.'],
  ['Hold','Muscles thin the wall. Pressure inside drops.'],
  ['Release','The rim lifts and water flows back in.']
]
function ease(value){
  const t=Math.max(0,Math.min(1,value))
  return t*t*(3-2*t)
}
export function grip(phase){
  const t=phase%4
  const lift=1-ease((t-.25)/.7)+ease((t-2.75)/.25)
  const pressure=ease((t-1.25)/.7)*(1-ease((t-2.55)/.20))
  return {index:Math.floor(t+.35)%4,lift,pressure}
}

// Keep the sealed water boundary fixed. The outer dome moves toward
// it as radial muscle fibers shorten. Exaggerate thinning for phones.
export function cupWall(pressure){
  const x=75+10*pressure,y=10+12*pressure
  const dome=`C${x} ${y} ${300-x} ${y} 187 73`
  let fibers=''
  for(let i=1;i<10;i++){
    const t=i/10,u=1-t
    const point=(a,b,c,d)=>u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d
    const outerX=point(113,x,300-x,187),outerY=point(73,y,y,73)
    const innerX=point(131,95,205,169),innerY=point(72,38,38,72)
    fibers+=`M${outerX} ${outerY}L${innerX} ${innerY}`
  }
  return {dome,fibers}
}

export function gripDiagram(article,pauseAt){
  const figure=document.createElement('figure')
  figure.className='grip'
  figure.innerHTML=`
    <figcaption>
      <div class="grip-stages" role="group" aria-label="Choose a sucker stage and pause"></div>
      <span></span>
    </figcaption>
    <svg viewBox="0 0 300 116" aria-hidden="true">
      <defs>
        <linearGradient id="cup-wall" x2="0" y2="1">
          <stop stop-color="#a34437"/><stop offset=".65" stop-color="#ed9369"/><stop offset="1" stop-color="#ffe2af"/>
        </linearGradient>
      </defs>
      <rect x="15" y="98" width="270" height="9" rx="4" fill="#718ba3"/>
      <path d="M18 98H282" stroke="#c4d7e6" stroke-width="2"/>
      <g>
        <path d="M95 98Q101 87 131 83L131 72C95 38 205 38 169 72L169 83Q199 87 205 98" fill="#16517a"/>
        <path fill="url(#cup-wall)" stroke="#ffd8ab"/>
        <path fill="none" stroke="#ffdb96" stroke-width="2.5"/>
        <path d="M88 89Q99 83 122 79M212 89Q201 83 178 79" fill="none" stroke="#a85037" stroke-width="2"/>
      </g>
      <g stroke="#78f1ff" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M35 87H105L98 81M105 87L98 93M265 87H195L202 81M195 87L202 93"/>
        <g>
          <path d="M91 37V70L84 63M91 70L98 63M209 37V70L202 63M209 70L216 63"/>
          <text x="150" y="22" text-anchor="middle" fill="#78f1ff" stroke="none" font-size="17">Water pushes</text>
        </g>
      </g>
    </svg>`
  article.querySelector('.latin').after(figure)
  const [header,svg]=figure.children
  const [controls,caption]=header.children
  const buttons=stages.map(([name],i)=>{
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>pauseAt(i)
    controls.append(button)
    return button
  })
  const [,,,cup,arrows]=svg.children
  const [water,wall,muscles]=cup.children
  const force=document.createElement('span')
  force.className='grip-force'
  force.textContent=' Water outside pushes down.'
  let previous=-1,lastPressure
  return phase=>{
    const {index,lift,pressure}=grip(phase)
    if(index!==previous){
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
      caption.textContent=(index+1)+'/4 · '+stages[index][1]
      if(index===2)caption.append(force)
      previous=index
    }
    cup.setAttribute('transform',`translate(0 ${-25*lift})`)
    if(pressure!==lastPressure){
      const {dome,fibers}=cupWall(pressure)
      wall.setAttribute('d',`M79 98Q68 97 78 86Q84 79 113 73${dome}Q216 79 222 86Q232 97 221 98H205Q199 87 169 83V72C205 38 95 38 131 72V83Q101 87 95 98Z`)
      muscles.setAttribute('d',fibers)
      water.setAttribute('opacity',pressure)
      arrows.lastElementChild.setAttribute('opacity',pressure)
      lastPressure=pressure
    }
    arrows.firstElementChild.setAttribute('opacity',index===3?lift:0)
  }
}
