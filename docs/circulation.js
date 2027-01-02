// One schematic circuit through the right hand and one lung. Coordinates
// are in the reference body's frame. Timing is for reading, not blood speed.
// https://www.nhlbi.nih.gov/health/heart/blood-flow
const hand=[-.267,.819,.053],lung=[.092,1.348,.012]
const landmarks=[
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
// Round only the travelling bends. Equal time on either side of a
// quadratic control point matches both incoming and outgoing velocities.
// Keep the cell, camera, arrows and dashed guide on the same sampled path.
const bends=new Set([.03,.08,.14,.16,.18,.29,.33,.49,.65,.74,.78,.86,.94])
const path=landmarks.flatMap(([time,p],i)=>{
 if(!bends.has(time))return [[time,p]]
 const [before,a]=landmarks[i-1],[after,b]=landmarks[i+1]
 const span=Math.min(.012,(time-before)*.4,(after-time)*.4)
 return Array.from({length:13},(_,j)=>{
   const u=j/12
   const left=span*(1-u)**2/(time-before),right=span*u*u/(after-time)
   return [time+span*(2*u-1),p.map((v,k)=>v+left*(a[k]-v)+right*(b[k]-v))]
 })
})
export function bloodPoint(t){
 let i=0,hi=path.length
 while(i<hi){
   const mid=(i+hi)>>1
   if(path[mid][0]<t)i=mid+1
   else hi=mid
 }
 if(i===0||i===path.length)return hand
 if(path[i][0]===t)return path[i][1]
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
// Show CO₂ exchange with blood only while the marker rests at a capillary.
// Keep the arrow visible at the two reading stops, including after seeking.
export function carbonExchange(t){
 // Finish both transfers by the lung pause. Keep the arrow in place
 // until the cell leaves, even when playback resumes after that pause.
 if(t>=.38&&t<=.44)return {outward:true,phase:Math.min(1,(t-.38)/(.40-.38))}
 if(t>=.98&&t<=1)return {outward:false,phase:(t-.98)/(1-.98)}
 return null
}
// Leave a white arrow behind the O₂ label so the direction is still
// clear when paused. Reserve 12 pixels for the moving label and 15 for
// the outlined cell. A shorter segment cannot fit the arrowhead.
export function oxygenArrow(t){
 const exchange=carbonExchange(t)
 if(!exchange)return null
 const offset=oxygenOffset(t)
 if(exchange.outward){
   const tip=Math.max(15,offset+12)
   return tip<=30?[36,tip]:null
 }
 return offset>=33?[15,offset-12]:null
}
const mid=[0,1.14,0]
export const circulation={
 name:'circulation',label:'Follow blood',keywords:'blood circulation red cell oxygen heart veins pulmonary lungs arteries hand',
 yaw:0,mid,
 scale(w,h,mobile,controlTop=h-56,leftTools=0){
   // Shifting the camera up to clear Guides can push the lung label
   // under Overview. Fit both gas exchanges on short upright screens.
   const span=lung[1]-hand[1]
   const fit=Math.max(.6*h,(controlTop-18-54)/span)
   // On short landscape screens the hand can pass behind Reset. Allow
   // for the cell's halo and the widest projection as the body turns.
   const reach=Math.hypot(hand[0]-mid[0],hand[2]-mid[2])
   const across=leftTools?Math.max(.6*w,(w/2-leftTools-18)/reach):Infinity
   return Math.min(w/.86,across,mobile?Math.min(.98*h,fit):1.16*h)
 },
 target(point,zoom,rot,room=Infinity){
   // Tilting the body can project the hand behind the playback controls.
   // Shift the whole route together so the view stays still between stops.
   let center=mid
   if(rot){
     const down=(mid[0]-hand[0])*rot[3]+(mid[1]-hand[1])*rot[4]+(mid[2]-hand[2])*rot[5]
     const excess=down-room/Math.min(1,zoom)
     if(excess>0)center=mid.map((v,i)=>v-excess*rot[i+3])
   }
   return !point||zoom<=1?center:point.map((v,i)=>v+(center[i]-v)/(zoom*zoom))
 },
 guide:routeGuide,
 steps:[
  {entry:'veins',link:'Follow blood from the hand',from:0,at:0,text:'Follow a red blood cell on a simplified route from hand veins to the heart.'},
  {entry:'heart',link:'Follow blood through the heart',from:.20,at:.20,chamber:'Right atrium',partner:.24,text:'Blood fills the right atrium. The tricuspid valve opens to let blood into the right ventricle.'},
  {from:.23,at:.24,approachMs:1000,chamber:'Right ventricle',partner:.20,text:'Next, the tricuspid valve shuts to stop backflow. The right ventricle pumps blood through the pulmonary artery to the lungs.'},
  {entry:'lungs',link:'See where blood picks up oxygen',from:.38,at:.40,approachMs:1500,text:'In the lung, blood releases carbon dioxide\u00a0(CO₂), gains oxygen\u00a0(O₂) and turns brighter red.'},
  {from:.53,at:.55,chamber:'Left atrium',partner:.60,text:'Oxygen-rich blood returns through the pulmonary veins to the left atrium. The mitral valve opens.'},
  {from:.58,at:.60,approachMs:1200,chamber:'Left ventricle',partner:.55,text:'Next, the mitral valve shuts. Both ventricles squeeze together. The left one pumps blood into the aorta.'},
  {entry:'arteries',link:'Follow blood down the arm',from:.64,at:.70,text:'The aorta carries blood to the body. Follow a branch down the arm to the hand.'},
  {from:.98,at:1,text:'Hand cells take in oxygen\u00a0(O₂) and release CO₂ into the blood. Blood turns darker red.'}
 ]
}

// Fade only the layers crossing the heart during a guided close-up.
// Work from the original opacities on every seek, including reverse playback.
export function chamberFocus(items){
 const layers=[]
 for(const item of items){
   let fade
   if(item.key==='lungs')fade=.82
   else if(item.group==='skin')fade=.67
   else if(item.name==='arteries_thorax'||item.name==='veins_thorax')fade=.91
   else continue
   layers.push({item,fade,original:item.style,muted:item.style.slice()})
 }
 let previous=0
 const ramp=t=>Math.max(0,Math.min(1,t))
 return (t,guided,zoom=1)=>{
   const weight=t<.4?Math.min((t-.16)/.04,(.34-t)/.08):
     Math.min((t-.46)/.07,(.70-t)/.08)
   const strength=guided?ramp((zoom-1.5)/2)*ramp(weight):0
   if(previous===strength)return false
   previous=strength
   for(const {item,fade,original,muted} of layers){
     muted[2]=original[2]*(1-strength*fade)
     item.style=strength?muted:original
   }
   return true
 }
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
 return {items,marker,updateFocus:chamberFocus(items),move(t){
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

// Below Reset on short screens the diagonal arrow can disappear under
// the button. Use the gap beside Guides for oxygen and point CO₂ right.
function belowReset(x,y,w,h,dock,overlays){
 return dock&&dock.left<w/2&&x>=12&&x<dock.right&&x+67<=w&&
   y>=dock.bottom&&y<dock.bottom+26&&y+48<=h&&
   overlays.some(box=>box.top>y+14&&box.top<y+49&&x+12<=box.left)
}
// Flip the whole exchange below the cell when panning a lung under Overview.
export function carbonLabelOffset([x,y],{w,h,mobile,compactLandscape,overview,controlTop=h},dock,overlays=[]){
 if(belowReset(x,y,w,h,dock,overlays))return [56,6]
 // A cell panned just below the zoom toolbar can send the arrow back
 // through Reset. Flip it only if the lower controls leave room.
 if(dock&&y>=dock.bottom&&y<dock.bottom+49&&y+49<=controlTop){
   if(dock.left<w/2&&x>=dock.left-67&&x<dock.right)return [46,35]
   if(dock.left>=w/2&&x<=dock.right+67&&x>dock.left)return [-46,35]
 }
 // In the narrow gutter left of the desktop tools, place CO₂ above
 // the cell and leave the downward path free for oxygen.
 if(dock&&dock.left>=36&&dock.left<w/2&&x>=0&&x<dock.left&&x+67>dock.left&&
    y-49<dock.bottom&&y+7>dock.top){
   return [dock.left/2-x,-52]
 }
 // When the hand is panned beside Guides the diagonal arrow can
 // disappear behind the bar even while its CO₂ label is still visible.
 if(mobile&&!compactLandscape&&y>=70&&y<=h-12){
   for(const box of overlays){
     if(y<=box.top+14||y>=box.bottom+11)continue
     if(x>=51&&box.left>x&&box.left<x+47)return [-Math.min(40,x-21),-42]
     // On the right, use the space below Reset if the label fits.
     // Otherwise steepen the arrow so it clears the corner of Guides.
     const gap=x-box.right
     if(gap>0&&gap<47&&dock&&y>=dock.bottom+11){
       if(y>=dock.bottom+49&&x+67<=w)return [46,-35]
       return [-Math.min(28,gap),-54]
     }
   }
 }
 const tools=mobile&&!compactLandscape&&y<210?56:0
 const dx=x+67>w-tools?-1:1
 const underHome=overview&&x+dx*46-21<overview.right&&y-49<overview.bottom
 return [dx*46,y<49||underHome?35:-35]
}

// Test the full 36 px transfer so the molecule never changes direction
// halfway through the animation. A narrow strip beside the desktop tools
// can leave room only for a near-vertical transfer.
export function oxygenDirection([x,y],{w,h},dock,overlays=[]){
 if(belowReset(x,y,w,h,dock,overlays))return [0,1]
 // A visible cell can still send oxygen underneath Overview or Guides.
 // Check the whole horizontal sweep, including the space between endpoints.
 const blocked=dx=>{
   const left=dx<0?x-47:x,right=dx>0?x+47:x
   const crosses=box=>box&&y+11>box.top&&y-11<box.bottom&&left<box.right&&right>box.left
   return crosses(dock)||overlays.some(crosses)
 }
 // When panned against a horizontal edge, bring the oxygen label
 // into the viewer. Keep the vertical path clear of the control bars.
 const edge=(y<12||y>h-12)&&x>=12&&x<=w-12
 if(edge){
   const dir=y<12?1:-1
   const top=dir>0?y:y-48,bottom=dir>0?y+48:y
   const crosses=box=>box&&top<box.bottom&&bottom>box.top&&x-12<box.right&&x+12>box.left
   if(!crosses(dock)&&!overlays.some(crosses))return [0,dir]
 }
 const side=x>w-60?-1:1
 if(!blocked(side))return [side,0]
 if(x-side*36>=11&&x-side*36<=w-11&&!blocked(-side))return [-side,0]
 // In the gap outside a bar, keep the label beside the cell rather
 // than sending it completely behind the bar.
 if(edge)return [side,0]
 return [Math.max(0,Math.min(.4,(15-x)/36)),y<h-48?1:-1]
}

// The arrows can cross pale vessels as the body turns. Draw a narrow
// dark edge under each stroke without a blur filter on the moving SVG.
function exchangeArrow(group,color){
 for(const [stroke,width] of [['#091830',4],[color,2]]){
   const line=document.createElementNS(group.namespaceURI,'path')
   line.setAttribute('stroke',stroke)
   line.setAttribute('stroke-width',width)
   group.append(line)
 }
 return (transform,path)=>{
   group.setAttribute('display',path?'inline':'none')
   if(!path)return
   group.setAttribute('transform',transform)
   for(const line of group.children)line.setAttribute('d',path)
 }
}

// A pan can leave the gas arrows on screen after the cell has gone
// behind the viewer controls or beyond the edge of the viewer.
export function cellVisible([x,y],{w,h},dock,overlays=[]){
 return x>=0&&x<=w&&y>=0&&y<=h&&
   !(dock&&x>=dock.left&&x<=dock.right&&y>=dock.top&&y<=dock.bottom)&&
   !overlays.some(box=>x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom)
}

// The cell can cover the hand or much of a lung at phone scale. Put
// the location beside the exchange, leaving both gas paths unobstructed.
export function exchangeSite([x,y],{w,h},dock,overlays,lung,[cx,cy],[ox,oy]){
 const side=Math.sign(cx)||1
 const beside=[-side*46,0],diagonal=[side*46,cy<0?35:-35]
 // Below the landscape zoom rail, drop the name below Reset as well.
 const candidates=lung?[diagonal,beside]:[beside,[-side*46,26],diagonal]
 // In a rear view on narrow phones, CO₂ can flip to the left while
 // oxygen still travels right. Use the gap above oxygen if Guides
 // blocks the lower diagonal and the zoom rail leaves enough room.
 if(!lung&&side*ox<0&&cy<0)candidates.push([-side*35,-32])
 // On short landscape screens the name can fit under Reset while the
 // leader passes to its right. Check these two shapes independently.
 if(!lung&&side>0&&cy<0&&dock&&x>dock.right&&y<dock.bottom+12)candidates.push([-46,32])
 for(const [dx,dy] of candidates){
   // Keep the entire leader away from the 36 px oxygen sweep.
   if(dx*ox+dy*oy>.84*Math.hypot(dx,dy))continue
   const left=x+dx-21,right=x+dx+21,top=y+dy-12,bottom=y+dy+12
   if(left<2||top<2||right>w-2||bottom>h-2)continue
   const startX=x+dx*.31,startY=y+dy*.31,endX=x+dx*.54,endY=y+dy*.54
   const hits=b=>b&&(
     left<b.right&&right>b.left&&top<b.bottom&&bottom>b.top||
     Math.min(startX,endX)-2<b.right&&Math.max(startX,endX)+2>b.left&&
     Math.min(startY,endY)-2<b.bottom&&Math.max(startY,endY)+2>b.top)
   if(!hits(dock)&&!overlays.some(hits))return [dx,dy]
 }
 return null
}

function carbonGuide(svg){
 const group=document.createElementNS(svg.namespaceURI,'g')
 group.setAttribute('class','carbon-exchange')
 group.setAttribute('display','none')
 group.innerHTML='<g/><circle r="3" fill="#94f7ee" stroke="#092133"/><text text-anchor="middle">CO<tspan font-size="10" dy="3">2</tspan></text>'
 svg.append(group)
 const [shaft,dot,label]=group.children
 const site=document.createElementNS(svg.namespaceURI,'g')
 site.setAttribute('class','exchange-site')
 site.innerHTML='<path stroke="#091830" stroke-width="3"/><path stroke="#ffe0a0" stroke-width="1.5"/><text text-anchor="middle"/>'
 group.append(site)
 const [edge,leader,name]=site.children
 const arrow=exchangeArrow(shaft,'#94f7ee')
 return (exchange,[x,y],layout,dock,overlays,direction)=>{
   group.setAttribute('display',exchange?'inline':'none')
   if(!exchange)return
   // Keep the two gas paths separate and clear of the zoom buttons.
   const [dx,dy]=carbonLabelOffset([x,y],layout,dock,overlays)
   const {outward,phase}=exchange
   const pos=exchangeSite([x,y],layout,dock,overlays,outward,[dx,dy],direction)
   site.setAttribute('display',pos?'inline':'none')
   if(pos){
     const [tx,ty]=pos
     const path='M'+tx*.31+' '+ty*.31+'L'+tx*.54+' '+ty*.54
     edge.setAttribute('d',path)
     leader.setAttribute('d',path)
     name.setAttribute('x',tx)
     name.setAttribute('y',ty+5)
     const title=outward?'Lung':'Hand'
     if(name.textContent!==title)name.textContent=title
   }
   group.setAttribute('transform','translate('+x+' '+y+')')
   label.setAttribute('x',dx)
   label.setAttribute('y',dy+5)
   // Rotate the entire arrow and its dot together to preserve the tip.
   const angle=Math.atan2(dy,dx)-Math.atan2(24,31)
   const turn='rotate('+angle*180/Math.PI+')'
   arrow(turn,outward?'M13 10L31 24M23 24L31 24L29 16':'M31 24L13 10M21 10L13 10L15 18')
   // Fade the moving dot at the tip so a paused arrow stays readable.
   dot.setAttribute('opacity',Math.min(1,5*(1-phase)))
   const u=outward?phase:1-phase
   dot.setAttribute('transform',turn+' translate('+(13+18*u)+' '+(10+14*u)+')')
 }
}

// Keep the label anchored to the chamber as the cell leaves for the
// next stop. Body right appears on screen left from the front.
export function chamberLabel(step,[x,y],{w,h,rot,mobile,compactLandscape,overview,controlTop=h,toolEdge=0},[cellX,cellY]=[x,y],partner){
 if(!step.chamber||x<0||x>w||y<0||y>h)return null
 const preferred=(step.chamber.startsWith('Right')?-1:1)*(rot[0]<0?-1:1)
 // A zoomed chamber can move behind the controls as the camera follows
 // the cell. Allow room for both lines and their outline above Guides.
 const top=Math.max(71,(overview?.bottom??0)+20)
 // On short phones a centered label can leave neither row enough room
 // for the key. Reserve the lower row throughout the valve crossing.
 const below=controlTop-54
 const above=(overview?.bottom??0)+4+54
 // Use spare height for the valve diagram on short portrait screens.
 // Leave 18 px for the caption and up to 48 px for the two rows.
 const compactBottom=Math.max(top,controlTop-66)
 const bottom=Math.min(h-(compactLandscape?69:84),below>=top&&below<above?compactBottom:controlTop-22)
 if(bottom<top)return null
 // Place the key once for both rows so the dot crosses the valve
 // without the diagram jumping underneath it. At high zoom keep
 // distant chambers independent and follow the visible one.
 const anchorX=x
 const distance=partner?Math.hypot(partner[0]-x,partner[1]-y):0
 if(partner){
   const weight=Math.min(.5,Math.max(0,(112-distance)/112))
   x=x*(1-weight)+partner[0]*weight
   y=y*(1-weight)+partner[1]*weight
 }
 const ty=Math.max(top,Math.min(y+16,bottom))
 const left=compactLandscape?57:Math.max(10,toolEdge+4)
 const right=w-(mobile&&!compactLandscape&&ty<157?56:10)
 // In a very narrow split view neither side has room beside the heart.
 // Drop the two lines below both chambers so the key stays in place
 // while the cell crosses the valve, even when the body is mirrored.
 const clearance=88+Math.min(16,distance/2)
 if(compactLandscape&&right-x<clearance&&x-left<clearance&&right-left>=61){
   // Follow the lower of the chamber pair and the moving cell. At high
   // zoom the ventricle can move below the midpoint as the camera pans.
   const row=Math.max(top,y+42,cellY+34)
   // Once the chamber spacing exceeds the marker radius, reserve a
   // stable 48 px diagram. Limit the leader as the camera moves away.
   const fixed=Math.min(bottom,controlTop-66,row+32)
   const caption=distance>10?Math.max(row,fixed):row
   if(caption<=bottom)return {side:1,tx:right-61,ty:caption}
 }
 for(const side of [preferred,-preferred]){
   const space=side===1?right-x:x-left
   const offset=Math.min(space-61,Math.max(52,w*.18))
   const tx=x+side*offset
   if(offset<23||side*(tx-anchorX)<23)continue
   // A tilted view can put the departing cell over the chamber name.
   // Keep the leader anchored while moving the two lines clear of the cell.
   const along=side*(cellX-tx)
   if(along>=-17&&along<=78&&Math.abs(ty-cellY)<34){
     const dy=ty>=cellY?34:-34
     for(const row of [cellY+dy,cellY-dy]){
       if(row<top||row>bottom)continue
       if(side===1&&mobile&&!compactLandscape&&row<157&&tx+61>w-56)continue
       return {side,tx,ty:row}
     }
     continue
   }
   return {side,tx,ty}
 }
 return null
}
// A small four-chamber key keeps the upper and lower stops distinct
// when the cell covers the whole heart. Mirror it with the body.
export function chamberKey(step,{tx,ty,side},{rot,w,h,controlTop=h,overview,dock,bar,mobile,compactLandscape},cell){
 const x=tx+side*26
 const column=step.chamber.startsWith('Right')!==(rot[0]<0)?0:1
 const active=column+(step.chamber.endsWith('ventricle')?2:0)
 // Try the space beside Guides before shrinking the valve diagram.
 // Keep the key centered under its caption whenever it fits there.
 for(const direction of [1,-1]){
   for(const radius of [36,28,24,18]){
     const y=ty+direction*(18+radius)
     if(y-radius<(overview?.bottom??0)+4)continue
     let cx=x
     const gap=y+radius>controlTop?2:0
     if(gap){
       if(direction<0||!mobile||compactLandscape||!bar||!dock||y+radius>h-3)continue
       cx=side>0?Math.max(x,bar.right+radius+gap):Math.min(x,bar.left-radius-gap)
       if(Math.abs(cx-x)>24)continue
     }
     if(cx-radius<3||cx+radius>w-3)continue
     if(dock&&cx+radius>dock.left-gap&&cx-radius<dock.right+gap&&y+radius>dock.top&&y-radius<dock.bottom)continue
     if(Math.abs(cell[0]-cx)<radius+16&&Math.abs(cell[1]-y)<radius+15)continue
     return {x:cx,y,active,scale:radius/18}
   }
 }
 return null
}
// The two rows squeeze in sequence. Gold tracks one cell, while both
// sides pump together. Use the lesson clock so paused frames stay still.
// https://www.nhlbi.nih.gov/health/heart/heart-beats
export function chamberPulse(t){
 const squeeze=(start,end)=>t<=start||t>=end?1:
   1-.35*Math.sin(Math.PI*(t-start)/(end-start))**2
 return t<.4?[squeeze(.20,.24),squeeze(.24,.32)]:
             [squeeze(.55,.60),squeeze(.60,.64)]
}
// Trace the same cell in the key when the projected distance between
// chambers is smaller than the marker. Fade as the cell leaves the heart.
const chamberWidth=size=>1-.55*(1-size)
export function chamberCell(t,active,ventricle=chamberPulse(t)[1]){
 const [start,end,exit]=oxygenated(t)?[.55,.60,.62]:[.20,.24,.27]
 const fraction=Math.max(0,Math.min(1,(t-start)/(end-start)))
 // The left atrium caption appears during the return from the lung.
 // Fade in as the main marker reaches it, including on reverse seeks.
 const arrival=oxygenated(t)?(t-.53)/(start-.53):1
 const opacity=Math.max(0,Math.min(1,arrival,(exit-t)/(exit-end)))
 // Open the passage before the dot reaches the dividing line and
 // close it behind the dot before the ventricles begin to squeeze.
 const opening=Math.min(1,fraction*5,(1-fraction)*5)
 // Ease into each chamber so the closing leaflets clear the cell.
 // Narrow the dot in transit to keep its white rim off both leaflets.
 const travel=fraction*fraction*(3-2*fraction)
 const radius=3.1-.7*Math.min(1,4*fraction,4*(1-fraction))
 // Keep the fading dot inside the shrinking ventricle. Scale its
 // white rim as part of the circle while keeping the marker round.
 const x=(active%2?8:-8)*chamberWidth(ventricle)
 // Hand the gold highlight to the lower chamber as the cell crosses
 // the valve. Derive it from the pose so reverse seeks match playback.
 const lower=Math.max(0,Math.min(1,(travel-.25)*2))
 return {x,y:(-8+16*travel)*ventricle,radius:radius*ventricle,opacity,opening,lower}
}
// Swing each leaflet around its hinge without shortening it mid-turn.
export function valveTip(opening){
 const angle=Math.PI/2*opening*opening*(3-2*opening)
 return {gap:4*(1-Math.cos(angle)),drop:4*Math.sin(angle)}
}
function chamberGuide(svg){
 const group=document.createElementNS(svg.namespaceURI,'g')
 group.setAttribute('class','chamber')
 group.innerHTML='<path stroke="#ffe0a0" stroke-width="1.5"/><text><tspan x="0" y="-2"/><tspan x="0" y="13"/></text>'
 svg.append(group)
 const [leader,label]=group.children
 const key=document.createElementNS(svg.namespaceURI,'g')
 key.setAttribute('stroke-width','1.5')
 key.innerHTML='<path d="M-2 -2H-15Q-17 -18 -2 -13Z"/><path d="M2 -2H15Q17 -18 2 -13Z"/>'+
   '<path d="M-2 2H-15Q-14.5 14.5 -2 15Z"/><path d="M2 2H15Q14.5 14.5 2 15Z"/>'
 const parts=Array.from(key.children)
 // Show both atrioventricular valves as simple moving gates.
 const valves=document.createElementNS(svg.namespaceURI,'g')
 valves.innerHTML='<path fill="#142538" d="M-12 -3h8v6h-8Z M4 -3h8v6h-8Z"/>'+
   '<path fill="none" stroke="#091830" stroke-width="2" stroke-linecap="round"/>'+
   '<path fill="none" stroke="#f3f8ff" stroke-width="1.25" stroke-linecap="round"/>'
 const [,rim,leaflets]=valves.children
 key.append(valves)
 const dot=document.createElementNS(svg.namespaceURI,'circle')
 dot.setAttribute('stroke-width','1')
 dot.setAttribute('stroke','white')
 key.append(dot)
 group.append(key)
 let active,last,lower,lastProgress
 return (point,layout,xy)=>{
   const step=circulation.steps.findLast(s=>layout.progress>=s.from)
   const anchor=step.chamber?xy(bloodPoint(step.at)):point
   const partner=step.chamber?xy(bloodPoint(step.partner)):null
   const pos=chamberLabel(step,anchor,layout,point,partner)
   group.setAttribute('display',pos?'inline':'none')
   if(!pos)return
   const {tx,ty,side}=pos
   const icon=chamberKey(step,pos,layout,point)
   key.setAttribute('display',icon?'inline':'none')
   if(icon)key.setAttribute('transform','translate('+icon.x+' '+icon.y+') scale('+icon.scale+')')
   // Panning a paused lesson moves the key without changing its contents.
   // Turning past the side view mirrors the chambers even at the same time.
   if(icon&&(active!==icon.active||lastProgress!==layout.progress)){
     lastProgress=layout.progress
     const pulse=chamberPulse(layout.progress)
     const cell=chamberCell(layout.progress,icon.active,pulse[1])
     const {gap,drop}=valveTip(cell.opening)
     const gate=x=>'M'+(x-4)+' 0L'+(x-gap)+' '+drop+'M'+(x+4)+' 0L'+(x+gap)+' '+drop
     // Keep the open tips visible against the gold ventricle wall.
     const gates=gate(-8)+gate(8)
     rim.setAttribute('d',gates)
     leaflets.setAttribute('d',gates)
     dot.setAttribute('r',cell.radius)
     dot.setAttribute('cx',cell.x)
     dot.setAttribute('cy',cell.y)
     dot.setAttribute('opacity',cell.opacity)
     dot.setAttribute('fill',oxygenated(layout.progress)?'#e62a22':'#841032')
     dot.setAttribute('stroke-width',pulse[1])
     for(const [i,part] of parts.entries()){
       const size=pulse[i<2?0:1]
       part.setAttribute('transform','scale('+chamberWidth(size)+' '+size+')')
       if(active===icon.active&&lower===cell.lower)continue
       const gold=i%2!==icon.active%2?0:i<2?1-cell.lower:cell.lower
       part.setAttribute('fill',gold===0?'#142538':gold===1?'#ffbd49':
         'rgb('+(20+235*gold)+','+(37+152*gold)+','+(56+17*gold)+')')
       part.setAttribute('stroke',i===icon.active?'#fff4ce':'#90a6bc')
     }
     lower=cell.lower
     active=icon.active
   }
   if(last!==step){
     const [half,name]=step.chamber.split(' ')
     label.firstChild.textContent=half
     label.lastChild.textContent=name
     last=step
   }
   label.setAttribute('text-anchor',side===1?'start':'end')
   label.setAttribute('transform','translate('+tx+' '+ty+')')
   leader.setAttribute('d','M'+anchor+'L'+(tx-side*6)+' '+ty)
 }
}

// Only show the current leg. At phone scale the two arm vessels
// would otherwise overlap. Share projected bends with the white trail.
const stops=[0,.2,.4,.55,.7,1]
const legs=stops.slice(1).map((to,i)=>{
 const from=stops[i]
 return {from,samples:path.filter(([t])=>t>=from&&t<=to)}
})
export function bloodRoute(progress,xy){
 const {from,samples}=legs.findLast(leg=>progress>=leg.from)
 const start=Math.max(from,progress-.055)
 const point=xy(bloodPoint(progress))
 const tail=[xy(bloodPoint(start))]
 const leg=samples.map(([t,p])=>{
   const bend=xy(p)
   if(t>start&&t<progress)tail.push(bend)
   return bend
 })
 tail.push(point)
 return {leg,point,tail}
}

function routeGuide(viewer){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true')
 svg.classList.add('blood-route')
 svg.innerHTML='<path stroke="#071524" stroke-width="5"/><path stroke="#ffd581" stroke-width="2" stroke-dasharray="4 4"/><path stroke="#fff" stroke-width="3"/><path fill="#ffdf83" stroke="#071524" stroke-width="1.8"/>'
 const cell=viewer.querySelector('.blood-cell')
 const oxygen=document.createElement('span')
 oxygen.innerHTML='O<sub>2</sub>'
 oxygen.hidden=true
 cell.append(oxygen)
 viewer.insertBefore(svg,cell)
 const [outline,route,trail,heads]=svg.children
 const oxygenGroup=document.createElementNS(svg.namespaceURI,'g')
 svg.append(oxygenGroup)
 const arrow=exchangeArrow(oxygenGroup,'white')
 const exchange=carbonGuide(svg)
 const chamber=chamberGuide(svg)
 let dock,controls,overlays
 return {resize(area,tools,limits){
   controls=limits
   // Cache the actual button bounds so panning still works beside them.
   overlays=['#home','#bar'].map(selector=>{
     const box=document.querySelector(selector).getBoundingClientRect()
     return {left:box.left-area.left,right:box.right-area.left,
             top:box.top-area.top,bottom:box.bottom-area.top}
   })
   dock={left:tools.left-area.left,right:tools.right-area.left,
         top:tools.top-area.top,bottom:tools.bottom-area.top}
 },remove(){svg.remove();oxygen.remove()},draw(project,scale,layout){
   const {progress}=layout
   const xy=p=>project(p).slice(0,2)
   const {leg,point,tail}=bloodRoute(progress,xy)
   const line='M'+leg.join('L')
   const arrows=flowArrows(leg,point)
   const visible=cellVisible(point,layout,dock,overlays)
   const bounds={...layout,...controls,dock,bar:overlays[1]}
   const offset=visible?oxygenOffset(progress):null
   const direction=offset===null?null:oxygenDirection(point,layout,dock,overlays)
   exchange(visible&&carbonExchange(progress),point,bounds,dock,overlays,direction)
   chamber(point,bounds,xy)
   oxygen.hidden=offset===null
   const transfer=visible&&oxygenArrow(progress)
   if(!transfer)arrow()
   if(offset!==null){
     const [dx,dy]=direction
     if(transfer){
       const [from,tip]=transfer
       const wing=tip+4*Math.sign(from-tip)
       arrow('translate('+point+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')',
         'M'+from+' 0H'+tip+'M'+wing+' -4L'+tip+' 0L'+wing+' 4')
     }
     oxygen.style.transform='translate('+dx*offset+'px,'+dy*offset+'px)'
   }
   heads.setAttribute('d',arrows.map(triangle=>'M'+triangle.join('L')+'Z').join(''))
   outline.setAttribute('d',line)
   route.setAttribute('d',line)
   trail.setAttribute('d','M'+tail.join('L'))
 }}
}
