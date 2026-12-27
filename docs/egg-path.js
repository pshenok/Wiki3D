// Illustrative centreline sampled from the left fallopian tube, in model mm.
// The dot marks a route, not the size or travel speed of an egg.
// https://www.cancer.gov/publications/dictionaries/cancer-terms/def/fallopian-tube
const samples=[
  [42,951.6,-7],[41,954,-7.3],[41.3,956,-6.6],[41.8,958,-6.1],
  [42.5,960,-6],[44.5,961.8,-4.6],[46.55,961.58,-3.42],[47.7,960,-2.5],
  [48.7,958,-2.1],[49.3,956,-1.9],[49.9,954,-1.8],[50.2,952,-1.6],
  [50.5,949,-.9],[50.5,947,-.4],[50.2,945,0],[49.8,943,.4],
  [49.1,941,.6],[48.3,939,.6],[47.2,937,.5],[45.6,935,.1],
  [43.7,933,-.5],[40.4,931,-1.7],[36.1,928.6,-3.5],[33,926.8,-4.9],
  [30,925.7,-5.8],[27,925.1,-6.5],[24,925,-6.8],[21,924.2,-7],[17.6,924.1,-7.5]
]
// Interpolate through the measured points before measuring travel distance.
// A shared tangent at each sample keeps the close-up camera from changing
// direction abruptly. Reuse the same curve for the marker and its trail.
const chord=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]))
const tangents=samples.map((point,i)=>{
  const a=samples[i-1]??point,b=samples[i+1]??point
  const span=chord(a,point)+chord(point,b)
  return b.map((v,k)=>(v-a[k])/span)
})
const path=[samples[0]]
for(let i=1;i<samples.length;i++){
  const a=samples[i-1],b=samples[i],span=chord(a,b)
  for(let j=1;j<8;j++){
    const t=j/8,u=1-t
    path.push(a.map((v,k)=>v+(b[k]-v)*t*t*(3-2*t)
      +span*t*u*(u*tangents[i-1][k]-t*tangents[i][k])))
  }
  path.push(b)
}
const route=path.map(p=>p.map(v=>v/1000))
const lengths=[0]
for(let i=1;i<path.length;i++){
  lengths.push(lengths[i-1]+chord(path[i-1],path[i]))
}
function segment(progress){
  const distance=lengths.at(-1)*Math.max(0,Math.min(1,(progress-.1)/.8))
  let i=1
  while(i<path.length-1&&lengths[i]<distance)i++
  const t=(distance-lengths[i-1])/(lengths[i]-lengths[i-1])
  return {i,t}
}
export function eggPoint(progress){
  const {i,t}=segment(progress)
  return path[i-1].map((x,k)=>(x+t*(path[i][k]-x))/1000)
}
// Project a short section on both sides of the marker. Hide the
// direction cue during the two holds and in an end-on view.
export function eggDirection(progress,project){
  if(progress<=.1||progress>=.9)return null
  const [x,y]=project(eggPoint(progress-.025))
  const [u,v]=project(eggPoint(progress+.025))
  if(Math.hypot(u-x,v-y)<1)return null
  return Math.atan2(v-y,u-x)*180/Math.PI
}

// Rebuild from the centreline so scrubbing backwards and shared steps
// show exactly the same route as continuous playback.
export function eggTrail(progress){
  if(progress<=.1)return []
  const {i}=segment(progress)
  const points=route.slice(0,i)
  points.push(eggPoint(progress))
  return points
}
export const eggMotion={
  guide:eggGuide,name:'egg transport',label:'Follow an egg',keywords:'ovary ovaries fallopian tube uterus',
  mid:[.012,.931,-.009],yaw:.42,
  // At close range move the camera along the tube. The marker's
  // screen offset from the centre shrinks in proportion to 1 / zoom.
  target(point,zoom){
    if(!point||zoom<=1)return this.mid
    return point.map((v,i)=>v+(this.mid[i]-v)/(zoom*zoom))
  },
  // The top of the bend is 31 mm above the camera target. Leave room
  // for the marker above it, even with a short portrait viewport.
  scale:(w,h)=>Math.min(w/.148,h/.108,Math.max(h*.24,h*.437-41)/.031),
  steps:[
    {from:0,at:0,text:'The enlarged dot marks an egg released by the left ovary.'},
    {from:.1,at:.22,text:'The egg can enter the wide end of the nearby tube.'},
    {from:.32,at:.6,text:'Tiny hairs (cilia) and muscles help move the egg along the tube.'},
    {from:.9,at:1,text:'The tube opens into the uterus.'}
  ]
}

// Use one caption at a time so the narrow tube stays visible on phones.
// The leader follows a landmark on the model as the camera turns.
const landmarks={
  ovary:{label:'Left ovary',point:[.04453,.94028,-.00547],color:'#ffe194'},
  tube:{label:'Fallopian tube',point:[.0361,.9286,-.0035],color:'#99f6f1'},
  uterus:{label:'Uterus',point:[-.0055,.92756,.00044],color:'#ffafa2'}
}
export function eggLabel(project,scale,{progress,w,h,mobile,compactLandscape,rot}){
  // A side view can put the tube in front of the ovary.
  if(rot[8]<.74||rot[2]<-.15||Math.abs(rot[7])>.45)return null
  const key=progress<eggMotion.steps[1].from?'ovary':progress<eggMotion.steps[3].from?'tube':'uterus'
  const {label,point,color}=landmarks[key]
  const [x,y]=project(point)
  // The zoom controls move to the left in the split landscape layout.
  const left=mobile?(compactLandscape?54:12):Math.max(70,w*.035+54)
  const right=w-(mobile&&!compactLandscape?54:12)
  // In a close-up of the opening the lower bend can be below the
  // viewport. Point to the opening from the empty side of the view.
  if(key==='tube'&&progress<eggMotion.steps[2].from&&y+40>h-77){
    const [u,v]=project(eggPoint(.1))
    if(u>=left+130&&u<=right&&v>=68&&v<=h-77){
      return {label,color,x:u,y:v,tx:u-77,ty:v,horizontal:true}
    }
  }
  if(x<left||x>right||y<56||y>h-64)return null
  const tx=key==='ovary'?x-Math.max(74,.032*scale):x
  const offset=Math.max(40,.022*scale)
  const ty=key==='tube'?Math.min(h-77,y+offset):Math.max(68,y-offset)
  if(key==='tube'&&ty-y<24)return null
  if(Math.hypot(tx-x,ty-y)<22)return null
  const half=key==='tube'?53:40
  if(tx-half<left||tx+half>right||ty<67||ty>h-77)return null
  return {label,color,x,y,tx,ty}
}

// Schematic of the tube lining. The longer sweep points toward the
// uterus. Derive every stroke from playback so pause and seek also work.
// https://my.clevelandclinic.org/health/body/23184-fallopian-tubes
export function ciliaView(project,scale,{progress,w,h,mobile,compactLandscape,rot}){
  if(progress<eggMotion.steps[2].from||progress>=eggMotion.steps[3].from)return null
  if(rot[8]<.84||rot[2]<0||Math.abs(rot[7])>.25||scale>eggMotion.scale(w,h)*1.2)return null
  const [x,y]=project(eggPoint(.1))
  if(y<45||x>w-(mobile&&!compactLandscape?55:10))return null
  const size=Math.max(.92,Math.min(1.5,w/365,h/325))
  const left=x-150*size,top=Math.max(mobile?54:82,y-18*size)
  if(left<(compactLandscape?52:mobile?12:w*.035+55)||top+46*size>h*.40)return null
  // Keep the panel above the highest projected corner of the uterus.
  const [,edge]=project([rot[3]>0?.0179:-.0296,.9339,rot[5]>0?.0035:-.0525])
  if(top+46*size+5>edge)return null
  return {x,y,left,top,size}
}

export function ciliaPath(progress){
  let path=''
  for(let i=0;i<10;i++){
    const phase=(progress-.32)*32+i*.35
    const x=56+i*6,dx=8*Math.cos(phase),lift=Math.sin(phase)
    path+='M'+x+' 37q'+(dx*.2-3*(1-lift))+' -9 '+dx+' '+(-13-5*lift)
  }
  return path
}

function eggGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.classList.add('egg-guide')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML='<line stroke="currentColor" stroke-width="1.5"/><text text-anchor="middle" fill="currentColor" dy="5"/>'
  const [line,text]=svg.children
  const inset=document.createElementNS(svg.namespaceURI,'g')
  inset.innerHTML=`
    <line stroke="#99f6f1" stroke-dasharray="2 3"/>
    <g>
      <rect width="124" height="46" rx="12" fill="#102a3d" stroke="#67bcbf"/>
      <text x="8" y="28" fill="#99f6f1">Cilia</text>
      <path d="M49 39H115" stroke="#449eaa" stroke-width="5" stroke-linecap="round"/>
      <path d="M105 10H62l5 -4M62 10l5 4" stroke="white" fill="none" stroke-width="2" stroke-linecap="round"/>
      <path stroke="#99f6f1" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>`
  svg.append(inset)
  const [leader,detail]=inset.children
  // Put the line behind the mesh so it ends cleanly at the silhouette.
  viewer.prepend(svg)
  // Draw the travelled route over the tube, under the moving marker.
  const trail=svg.cloneNode(false)
  trail.classList.replace('egg-guide','egg-trail')
  trail.innerHTML='<polyline fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 6"/>'
  const marker=viewer.querySelector('.egg-marker')
  marker.before(trail)
  // Keep the cue inside the dot so it never obscures more of the tube.
  const direction=document.createElementNS(svg.namespaceURI,'svg')
  direction.setAttribute('viewBox','0 0 14 14')
  direction.innerHTML='<path d="M5 3.5L9 7L5 10.5" fill="none" stroke="#102030" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
  marker.append(direction)
  return {
    remove(){svg.remove();trail.remove();direction.remove()},
    draw(project,scale,view){
      const angle=eggDirection(view.progress,project)
      direction.setAttribute('display',angle===null?'none':'inline')
      if(angle!==null)direction.firstElementChild.setAttribute('transform','rotate('+angle+' 7 7)')
      const points=eggTrail(view.progress).map(project)
      trail.firstElementChild.setAttribute('points',points.join(' '))
      const tag=eggLabel(project,scale,view)
      const panel=tag&&ciliaView(project,scale,view)
      inset.setAttribute('display',panel?'inline':'none')
      if(panel){
        const {x,y,left,top,size}=panel
        leader.setAttribute('x1',left+124*size)
        leader.setAttribute('y1',top+23*size)
        leader.setAttribute('x2',x)
        leader.setAttribute('y2',y)
        detail.setAttribute('transform',`translate(${left} ${top}) scale(${size})`)
        detail.lastElementChild.setAttribute('d',ciliaPath(view.progress))
      }
      svg.setAttribute('display',tag?'inline':'none')
      if(!tag)return
      const {label,color,x,y,tx,ty}=tag
      svg.style.color=color
      if(text.textContent!==label)text.textContent=label
      text.setAttribute('x',tx)
      text.setAttribute('y',ty)
      line.setAttribute('x1',tag.horizontal?tx+53:tx)
      line.setAttribute('y1',ty+Math.sign(y-ty)*13)
      line.setAttribute('x2',x)
      line.setAttribute('y2',y)
    }
  }
}
