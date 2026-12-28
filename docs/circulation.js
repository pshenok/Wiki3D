// One schematic circuit through the right hand and one lung. Coordinates
// are in the reference body's frame. Timing is for reading, not blood speed.
// https://www.nhlbi.nih.gov/health/heart/blood-flow
const hand=[-.267,.819,.053],lung=[.092,1.348,.012]
const path=[
 [0,hand],[.03,[-.247,.91,.02]],[.08,[-.205,1.119,.01]],
 [.14,[-.151,1.364,.012]],[.16,[-.097,1.397,.016]],
 [.18,[-.016,1.378,.015]],[.20,[-.018,1.32,.024]],
 [.24,[.005,1.285,.053]],[.29,[.018,1.359,.043]],
 [.33,[.064,1.36,.009]],[.38,lung],[.44,lung],
 [.49,[.067,1.321,.008]],[.55,[.035,1.321,.005]],
 [.60,[.047,1.275,.046]],[.65,[.013,1.342,.03]],
 [.70,[.004,1.391,.014]],[.74,[-.083,1.413,.002]],
 [.78,[-.164,1.388,-.004]],[.86,[-.22,1.112,-.009]],
 [.94,[-.262,.908,.015]],[.98,hand],[1,hand]
]
export function bloodPoint(t){
 const i=path.findIndex(([end])=>end>=t)
 if(i<=0)return hand
 const [start,a]=path[i-1],[end,b]=path[i]
 return a.map((v,k)=>v+(b[k]-v)*(t-start)/(end-start))
}
export const oxygenated=t=>t>=.40&&t<.99
// Trace one oxygen molecule, not the total oxygen content of the cell.
// Drive the transfer from the lesson clock so seeking and pausing work too.
export function oxygenOffset(t){
 if(t<.38)return null
 if(t<.40)return 36*(.40-t)/.02
 if(t<=.98)return 0
 return 36*(t-.98)/.02
}
const mid=[0,1.14,0]
export const circulation={
 name:'circulation',label:'Follow blood',keywords:'blood circulation red cell oxygen heart veins pulmonary lungs arteries hand',
 yaw:0,mid,scale:(w,h,mobile)=>Math.min(w/.86,h*(mobile?.98:1.16)),
 target:(point,zoom)=>!point||zoom<=1?mid:point.map((v,i)=>v+(mid[i]-v)/(zoom*zoom)),
 guide:routeGuide,
 steps:[
  {entry:'veins',link:'Follow blood from the hand',from:0,at:0,text:'Follow a red blood cell on a simplified route from hand veins to the heart.'},
  {entry:'heart',link:'Follow blood through the heart',from:.20,at:.20,text:'Blood enters the right atrium. The right ventricle pumps it to the lungs.'},
  {entry:'lungs',link:'See where blood picks up oxygen',from:.38,at:.40,text:'In the lung, blood releases carbon dioxide, gains oxygen\u00a0(O₂) and turns brighter red.'},
  {from:.53,at:.55,text:'Blood flows through pulmonary veins to the left atrium, then into the left ventricle.'},
  {entry:'arteries',link:'Follow blood down the arm',from:.64,at:.70,text:'The left ventricle pumps blood into the aorta. A branch leads down the arm.'},
  {from:.98,at:1,text:'The red cell releases some oxygen\u00a0(O₂) to cells in the hand. Blood turns darker red.'}
 ]
}

export function circulationScene(viewer,sceneParts){
 const items=sceneParts('vessels').filter(d=>d.group!=='skeleton').map(d=>{
   if(d.group!=='vessels'||d.key==='heart')return d
   return {...d,style:[3,'83aabe',.43,1]}
 })
 for(const d of sceneParts('organs','lungs')){
   if(d.name.startsWith('lobe'))items.push({...d,cutaway:true,style:[1,'ed9a91',.43,2]})
 }
 items.sort((a,b)=>a.style[3]-b.style[3])
 const marker=document.createElement('i')
 marker.className='blood-cell'
 marker.setAttribute('aria-hidden','true')
 viewer.append(marker)
 return {items,marker,move(t){
   marker.classList.toggle('oxygenated',oxygenated(t))
   return bloodPoint(t)
 }}
}

// Space the arrowheads in screen pixels so rotation and zoom preserve their
// direction and size. Skip folded projections and keep the cell unobstructed.
export function flowArrows(points,cell){
 const lengths=[0]
 for(let i=1;i<points.length;i++){
   const [x,y]=points[i],[a,b]=points[i-1]
   lengths.push(lengths[i-1]+Math.hypot(x-a,y-b))
 }
 const length=lengths.at(-1)
 if(length<28)return []
 const at=d=>{
   const i=lengths.findIndex(n=>n>=d)
   const u=(d-lengths[i-1])/(lengths[i]-lengths[i-1])
   return points[i].map((v,k)=>points[i-1][k]+u*(v-points[i-1][k]))
 }
 const arrows=[],count=Math.max(1,Math.round(length/96))
 for(let i=0;i<count;i++){
   // On the short heart and lung paths the cell starts near the middle
   // of the projected bend. Leave room for it by marking the last third.
   const d=count===1?length*.74:length*(i+.5)/count
   const [x,y]=at(d),[x0,y0]=at(d-6),[x1,y1]=at(d+6)
   const span=Math.hypot(x1-x0,y1-y0)
   if(span<10||Math.hypot(x-cell[0],y-cell[1])<20)continue
   const dx=(x1-x0)/span,dy=(y1-y0)/span
   arrows.push([[x+7*dx,y+7*dy],[x-5*dx+6*dy,y-5*dy-6*dx],[x-5*dx-6*dy,y-5*dy+6*dx]])
 }
 return arrows
}

function routeGuide(viewer){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true')
 svg.classList.add('blood-route')
 svg.innerHTML='<path stroke="#071524" stroke-width="5"/><path stroke="#ffd581" stroke-width="2" stroke-dasharray="4 4"/><path stroke="#fff" stroke-width="3"/><path fill="#ffdf83" stroke="#071524" stroke-width="1.8"/>'
 const cell=viewer.querySelector('.blood-cell')
 const oxygen=document.createElement('span')
 oxygen.textContent='O₂'
 oxygen.hidden=true
 cell.append(oxygen)
 viewer.insertBefore(svg,cell)
 const [outline,route,trail,heads]=svg.children
 return {remove(){svg.remove();oxygen.remove()},draw(project,scale,{progress,w}){
   const xy=p=>project(p).slice(0,2)
   // Only show the current leg of the journey. At phone scale the two
   // arm vessels would otherwise overlap and hide the direction.
   const [from,to]=progress<.2?[0,.2]:progress<.4?[.2,.4]:progress<.55?[.4,.55]:progress<.7?[.55,.7]:[.7,1]
   const leg=path.filter(([t])=>t>=from&&t<=to).map(([,p])=>xy(p))
   const line='M'+leg.join('L')
   const point=xy(bloodPoint(progress))
   const arrows=flowArrows(leg,point)
   const offset=oxygenOffset(progress)
   oxygen.hidden=offset===null
   if(offset!==null){
     const direction=point[0]>w-60?-1:1
     oxygen.style.transform='translateX('+direction*offset+'px)'
   }
   heads.setAttribute('d',arrows.map(triangle=>'M'+triangle.join('L')+'Z').join(''))
   outline.setAttribute('d',line)
   route.setAttribute('d',line)
   const start=Math.max(from,progress-.055)
   const points=[bloodPoint(start),...path.filter(([t])=>t>start&&t<progress).map(([,p])=>p),bloodPoint(progress)]
   trail.setAttribute('d','M'+points.map(xy).join('L'))
 }}
}
