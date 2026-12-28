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

export function skinControl(article,change){
  const panel=document.createElement('div')
  panel.className='mantle-skin'
  panel.innerHTML='<label>Smooth<input type="range" aria-label="Raise skin bumps" min="0" max="100" value="35">Raised</label>'+
    '<span>Slide to raise the bumps called papillae. They help an octopus blend in with rough rocks. The model enlarges them so you can see the change.</span>'
  article.querySelector('.grip').after(panel)
  const slider=panel.querySelector('input')
  slider.oninput=()=>change(slider.valueAsNumber/100)
  return panel
}
