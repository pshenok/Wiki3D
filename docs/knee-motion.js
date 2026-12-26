import {bendDegrees,hingeScene,tipArc} from './hinge.js'

// Simplified side view. Approximate the knee with one hinge and let the
// patella slide through a shorter arc along the front of the femur.
// https://www.orthoinfo.org/bodypart/kneelower-leg/unstable-kneecap/
// https://my.clevelandclinic.org/health/body/21936-thigh-muscles
export const knee=[.081,.476,-.023]
const front=[.082,.46,.012]
const glide=t=>flex(t)*.45
export const flex=t=>-Math.PI/6*(1-Math.cos(2*Math.PI*t))

// Highlight the muscle group driving each half of the demonstration.
const pullColors=Array.from({length:17},(_,i)=>
  [138+7*i,91,100-2*i].map(v=>v.toString(16)).join(''))

// Blend the original thigh attachments into the rotating shin. Near the
// kneecap the front tendon follows a shorter arc than the shin. These
// illustrative weights are based on the landmarks in the left leg meshes.
function muscleLayer(part){
  const front=part.name==='quadriceps_l'
  const source=part.vertices,vertices=source.slice()
  const low=front ? .4 : .41,span=front ? .115 : .17
  const weights=[]
  for(let i=0;i<source.length;i+=7){
    const u=Math.min(1,(source[i+1]-low)/span)
    if(u>=1)continue
    const weight=u<=0?1:1-u*u*(3-2*u)
    const slope=u<=0?0:-6*u*(1-u)/span
    weights.push({i,weight,slope})
  }
  const item={...part,vertices,dynamic:true,style:part.style.slice(),
    min:[.01,.33,-.19],max:[.17,1,.06]}
  return {
    item,
    move(t){
      const pull=(front?-1:1)*Math.sin(t*2*Math.PI)
      item.style[1]=pullColors[Math.round(16*Math.min(1,Math.max(0,pull)*2))]
      const bend=flex(t)
      if(!bend){vertices.set(source);return}
      for(const {i,weight,slope} of weights){
        const a=bend*weight,c=Math.cos(a),s=Math.sin(a)
        const y=source[i+1]-knee[1],z=source[i+2]-knee[2]
        vertices[i+1]=knee[1]+c*y+s*z
        vertices[i+2]=knee[2]-s*y+c*z
        // Apply the inverse transpose of the varying rotation to normals.
        const derivative=bend*slope,nx=source[i+3],nz=source[i+5]
        const ny=(source[i+4]+y*derivative*nz)/(1+z*derivative)
        const length=Math.hypot(nx,ny,nz)||1
        vertices[i+3]=nx/length
        vertices[i+4]=(c*ny+s*nz)/length
        vertices[i+5]=(c*nz-s*ny)/length
      }
    }
  }
}

export function kneeScene(parts,thigh=[]){
  const muscles=thigh.filter(d=>['quadriceps_l','hamstrings_l'].includes(d.name)).map(muscleLayer)
  const leg=hingeScene(parts.filter(d=>d.key!=='patella'),'femur',knee,flex,
    [.03,-.02,-.50],[.18,.58,.14])
  const cap=hingeScene(parts.filter(d=>d.key==='patella'),'femur',knee,glide,
    [.06,.41,-.03],[.11,.49,.03])
  for(const part of cap.items)part.style[1]='ffb34d'
  const bones=[...leg.items,...cap.items]
  return {
    bones,items:[...bones,...muscles.map(m=>m.item)],
    move(t){
      leg.move(t)
      cap.move(t)
      for(const muscle of muscles)muscle.move(t)
    }
  }
}

export const kneeMotion={
  name:'knee',label:'Bend knee',keywords:'thigh hamstrings quadriceps kneecap patella flexion extension shin',
  mid:[.08,.46,-.024],yaw:-1.45,
  scale:(w,h)=>Math.min(w/.53,h*1.9),
  measure:t=>bendDegrees(flex(t)),guide:kneeGuide,
  steps:[
    {from:0,at:0,plain:'Watch the small bone at the front of the knee.',text:'Find the gold kneecap in front of the straight leg.'},
    {from:.10,at:.25,text:'Hamstrings at the back of the thigh bend the knee.'},
    {from:.43,at:.50,text:'The kneecap has slid down a groove in the thighbone.'},
    {from:.56,at:.75,text:'Quadriceps at the front pull the kneecap up to straighten the leg.'},
    {from:1,at:1,text:'The shin is back in line with the thighbone.'}
  ]
}

function kneeGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('width','100%')
  svg.setAttribute('height','100%')
  svg.innerHTML='<g stroke="#ffda87" stroke-width="1.6" fill="none">'+
    '<path stroke-dasharray="3 4"/><path fill="#ffda87" fill-opacity=".14"/><path/></g>'+
    '<g stroke="#a5fffa" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    '<path/><path d="M-6 -5L0 0L-6 5"/></g>'+
    '<g fill="#ffda87" font-size="14" font-weight="600"><text>Kneecap</text><text/></g>'
  const [line,arc,leader]=svg.firstElementChild.children
  const trail=svg.children[1]
  const [curve,arrow]=trail.children
  const [label,angle]=svg.lastElementChild.children
  viewer.prepend(svg)
  return {
    remove:()=>svg.remove(),
    draw(project,scale,{progress:t,rot,w,h}){
      const side=-Math.sign(rot[6])
      const [x,y]=project(tipArc(knee,front,glide(t)).at(-1))
      const [jx,jy]=project(knee)
      const tx=x+side*(.038*scale+12)
      const visible=Math.abs(rot[6])>.77&&y>50&&y<h-50
      svg.setAttribute('display',visible?'inline':'none')
      if(!visible)return
      const tip=[knee[0],knee[1]-.14,knee[2]]
      const radians=flex(t)
      line.setAttribute('d','M'+[jx,jy]+'L'+project(tip))
      arc.setAttribute('d','M'+[jx,jy]+'L'+tipArc(knee,tip,radians).map(project).join('L')+'Z')
      const fits=side>0?tx+68<w:tx-68>0
      label.setAttribute('display',fits?'inline':'none')
      leader.setAttribute('display',fits?'inline':'none')
      leader.setAttribute('d','M'+[x,y]+'L'+[tx-side*4,y-12])
      label.setAttribute('x',tx)
      label.setAttribute('y',y-8)
      label.setAttribute('text-anchor',side>0?'start':'end')
      angle.setAttribute('x',jx-side*(.07*scale+12))
      angle.setAttribute('y',jy-10)
      angle.setAttribute('text-anchor',side>0?'end':'start')
      const degrees=bendDegrees(radians)
      if(degrees!==angle.textContent)angle.textContent=degrees
      // The same bend occurs twice. Show the direction of the next movement.
      const speed=Math.sin(2*Math.PI*t)
      trail.setAttribute('opacity',Math.min(1,Math.abs(speed)*2))
      if(Math.abs(speed)<.01)return
      const sign=Math.sign(speed)
      const begin=radians-sign*.21
      const points=tipArc(knee,tip,begin-sign*.35,-sign*.35,.018).map(project)
      const [a,b]=points[11],[c,d]=points[12]
      curve.setAttribute('d','M'+points.join('L'))
      arrow.setAttribute('transform','translate('+c+' '+d+') rotate('+Math.atan2(d-b,c-a)*180/Math.PI+')')
    }
  }
}
