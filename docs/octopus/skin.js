// Sample stable patches in the resting surface, including across the
// mantle seam. No texture fetch or per-frame random numbers.
function value(i){
  i=Math.imul(i^(i>>>16),0x45d9f3b)
  i=Math.imul(i^(i>>>16),0x45d9f3b)
  return ((i^(i>>>16))>>>0)/4294967296
}
const smooth=t=>t*t*(3-2*t)
function plane(i,x,y){
  const a=value(i),b=value(i+1),c=value(i+131),d=value(i+132)
  return (a+(b-a)*x)*(1-y)+(c+(d-c)*x)*y
}
export function patch(x,y,z,scale){
  x*=scale;y*=scale;z*=scale
  const u=Math.floor(x),v=Math.floor(y),w=Math.floor(z)
  const i=u+131*v+17161*w
  const a=smooth(x-u),b=smooth(y-v),c=smooth(z-w)
  return plane(i,a,b)*(1-c)+plane(i+17161,a,b)*c
}

// Papillae change the outline, not just the color. The size is exaggerated
// for the teaching view. Move along the original normal at every setting.
// https://ocean.si.edu/ocean-life/invertebrates/how-octopuses-and-squids-change-color
export function relief(geometry){
  const {position,normal}=geometry.attributes
  const rest=position.array.slice(),delta=new Float32Array(rest.length)
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const bumps=Math.max(0,patch(x,y,z,5.7)-.48)
    const grain=Math.max(0,patch(x,y,z,11)-.55)
    const height=Math.min(.125,.63*bumps*bumps+.19*grain*grain)
    // Keep the two poles closed where the surface rings meet.
    const taper=Math.max(0,Math.min(1,(y+.2)*4,(2.18-y)*4))
    for(let k=3*i;k<3*i+3;k++)delta[k]=normal.array[k]*height*taper
  }
  let last
  return amount=>{
    if(last===amount)return
    last=amount
    for(let i=0;i<rest.length;i++)position.array[i]=rest[i]+amount*delta[i]
    position.needsUpdate=true
    geometry.computeVertexNormals()
    geometry.boundingSphere=null
  }
}

// Approximate the collective effect of dark chromatophores on the mantle.
// Start each change from the original pattern so scrubbing is reversible.
export function pigmentControl(geometry){
  const {color}=geometry.attributes
  const rest=color.array.slice()
  const pale=[.82,.53,.32]
  let last=.5
  return amount=>{
    if(last===amount)return
    last=amount
    const light=Math.max(0,1-2*amount)
    const dark=Math.max(0,2*amount-1)
    for(let i=0;i<rest.length;i+=3){
      // Preserve the irregular lighter flecks even at full expansion.
      const coverage=.84*dark*(1-.55*rest[i])
      const exposed=light*Math.min(.85,.12+1.6*rest[i])
      for(let k=0;k<3;k++){
        const base=rest[i+k]
        color.array[i+k]=base*(1-coverage)+exposed*(pale[k]-base)
      }
    }
    color.needsUpdate=true
  }
}

export function skinControl(article,change){
  const panel=document.createElement('div')
  panel.className='mantle-skin'
  panel.innerHTML='<label>Smooth<input type="range" aria-label="Raise skin bumps" min="0" max="100" value="35">Raised</label>'+
    '<span>Raise the bumps called papillae to mimic rough rocks. The model enlarges them for clarity.</span>'+
    '<label>Pale<input type="range" aria-label="Spread dark pigment on the mantle" min="0" max="100" value="50">Dark</label>'+
    '<div><svg viewBox="-32 -32 64 64" aria-hidden="true"><circle r="31" fill="#ffd7ab"/>'+
    '<path d="M-28 0H28M0-28V28M-20-20L20 20M-20 20L20-20" stroke="#c57754" stroke-width="3" stroke-linecap="round"/>'+
    '<circle r="14" fill="#702633"/></svg>'+
    '<span>Slide toward Dark. Tiny muscles stretch a sac of color in a skin cell called a chromatophore. The pigment covers more skin.</span></div>'
  article.querySelector('.grip').after(panel)
  const [height,pigment]=panel.querySelectorAll('input')
  const sac=panel.querySelector('circle:last-child')
  height.oninput=pigment.oninput=()=>{
    const amount=pigment.valueAsNumber/100
    sac.setAttribute('r',4+20*amount)
    change(height.valueAsNumber/100,amount)
  }
  return panel
}
