// Side view of the mantle cavity. Exaggerate its change in width for
// readability while keeping the funnel and the head fixed.
export function jetDiagram(article,pauseAt){
  const figure=document.createElement('figure')
  figure.className='grip'
  figure.innerHTML=`
    <figcaption>
      <div class="grip-stages" role="group" aria-label="Choose a water jet stage and pause">
        <button>Refill</button><button>Squeeze</button>
      </div>
      <span></span>
    </figcaption>
    <svg viewBox="0 0 300 116" aria-hidden="true">
      <defs>
        <linearGradient id="mantle-wall" x2="0" y2="1">
          <stop stop-color="#ae4a38"/><stop offset="1" stop-color="#ffc087"/>
        </linearGradient>
        <linearGradient id="mantle-water" x2="0" y2="1">
          <stop stop-color="#174d78"/><stop offset="1" stop-color="#299ebe"/>
        </linearGradient>
      </defs>
      <path fill="url(#mantle-water)"/>
      <path stroke="url(#mantle-wall)" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M119 108Q112 77 151 77Q188 77 183 108" fill="url(#mantle-wall)"/>
      <ellipse cx="154" cy="92" rx="10" ry="8" fill="#ffda8d"/>
      <path d="M147 92H161" stroke="#271e28" stroke-width="4" stroke-linecap="round"/>
      <path d="M141 66Q132 96 87 90" fill="none" stroke="#ffc087" stroke-width="22"/>
      <path d="M141 66Q132 96 87 90" fill="none" stroke="#2389ae" stroke-width="12"/>
      <g fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
        <path stroke="#8ff5ff" d="M136 75Q128 94 37 90L47 81M37 90L47 99"/>
        <path stroke="#ffcd85" d="M203 48H274L264 39M274 48L264 57"/>
      </g>
      <path stroke="#8ff5ff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" d="M257 88Q201 88 171 61L173 74M171 61L184 60"/>
      <g font-size="16" font-weight="600" text-anchor="middle">
        <text x="53" y="73" fill="#8ff5ff">Jet</text>
        <text x="238" y="29" fill="#ffcd85">Push</text>
      </g>
      <text x="247" y="65" font-size="16" font-weight="600" text-anchor="middle" fill="#8ff5ff">Water in</text>
      <g fill="none" stroke="#133355" stroke-linecap="round" stroke-width="9" stroke-dasharray=".1 29.9">
        <path id="flow-in" pathLength="90" d="M257 88Q201 88 171 61Q156 47 150 30"/>
        <path id="flow-out" pathLength="90" d="M150 30Q144 56 136 75Q129 92 54 90"/>
        <use href="#flow-in" stroke="white" stroke-width="6"/>
        <use href="#flow-out" stroke="white" stroke-width="6"/>
      </g>
    </svg>`
  article.querySelector('.latin').after(figure)
  const [header,svg]=figure.children
  const [controls,caption]=header.children
  const [refill,squeeze]=controls.children
  refill.onclick=()=>pauseAt(false)
  squeeze.onclick=()=>pauseAt(true)
  const [,water,wall]=svg.children
  const [jet,intake,outLabel,inLabel,flow]=Array.from(svg.children).slice(-5)
  const [incoming,outgoing]=flow.children
  let last
  return ({q,rate})=>{
    const out=rate>0
    if(out!==last){
      refill.setAttribute('aria-pressed',String(!out))
      squeeze.setAttribute('aria-pressed',String(out))
      caption.textContent=out?'Water jets out and pushes the octopus the other way.':'The mantle widens. Water enters around the head.'
      outLabel.setAttribute('opacity',out?1:0)
      inLabel.setAttribute('opacity',out?0:1)
      incoming.setAttribute('display',out?'none':'inline')
      outgoing.setAttribute('display',out?'inline':'none')
      last=out
    }
    // The same stroke clock drives the 3D mantle, the cavity and its
    // water. Reverse the phase on refill so both paths run downstream.
    flow.setAttribute('stroke-dashoffset',-90*(out?q:1-q))
    flow.setAttribute('opacity',Math.min(1,Math.abs(rate)*3))
    const width=65-27*q
    const opening=19*Math.min(1,Math.max(0,-rate)*3)
    const dome=`M119 77C${150-width} 66 ${150-width} 12 150 12S${150+width} 66 ${181+opening} ${83-opening}`
    wall.setAttribute('d',dome)
    water.setAttribute('d',dome+'L172 83H119Z')
    jet.setAttribute('opacity',Math.min(1,Math.max(0,rate)*3))
    intake.setAttribute('opacity',Math.min(1,Math.max(0,-rate)*3))
  }
}
