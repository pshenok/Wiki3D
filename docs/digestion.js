import {centre,squeezeAtHeight,squeezeOffset,wave} from './swallow.js'

// https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works
// Model metres. Show the order of organs, not transit times or every bowel loop.
const chewEnd=.08
const stages=[
  {organ:'Mouth',focusKey:'mouth',from:0,at:0,text:'Follow a simplified route. Teeth crush food and saliva softens it for swallowing.',
    // Keep the bite in the mouth for both chews before it enters the throat.
    times:[0,chewEnd,.097],
    points:[[0,1.541,.084],[0,1.536,.035],[0,1.519,.002],centre(1.468)]},
  {organ:'Esophagus',key:'esophagus',entry:'esophagus',link:'Follow food to the stomach',from:.12,at:.18,text:'A wave of muscle squeezes the bite down the esophagus into the stomach.',
    points:Array.from({length:37},(_,i)=>centre(1.468-.288*i/36))},
  {organ:'Stomach',key:'stomach',entry:'stomach',link:'Follow food from the stomach',from:.28,at:.34,text:'The stomach churns food with acid and enzymes to make a thick liquid.',
    points:[centre(1.18),[.08,1.19,.033],[.079,1.162,.052],[.05,1.141,.071],
      [.026,1.151,.061],[.049,1.166,.05],[.059,1.147,.067],[.02,1.14,.069],[-.015,1.144,.055]]},
  {organ:'Small intestine',key:'small',from:.43,at:.51,text:'Gold dots show nutrients passing through the wall of the small intestine.',
    plain:'The small intestine digests food and absorbs most nutrients.',
    points:[[-.015,1.144,.055],[-.036,1.119,.024],[-.032,1.076,.021],[.036,1.063,.03],
      [.068,1.042,.044],[.022,1.018,.061],[-.045,1.043,.049],[-.055,1.012,.044],
      [.044,.982,.054],[.039,.945,.049],[-.036,.974,.043],[-.076,.971,.02]]},
  {organ:'Large intestine',key:'colon',from:.65,at:.74,text:'Blue drops show water absorbed by the large intestine. Waste gets firmer.',
    plain:'The large intestine absorbs more water. The remaining waste becomes firmer.',
    points:[[-.076,.971,.02],[-.091,.99,.015],[-.094,1.079,.014],[-.08,1.104,.028],
      [-.04,1.092,.064],[0,1.083,.076],[.045,1.096,.062],[.08,1.117,.022],
      [.093,1.081,.014],[.088,.952,.012],[.067,.93,.008],[.03,.919,-.023],[0,.916,-.043]]},
  // The rectum shares the colon mesh, but has no water release animation.
  {organ:'Rectum',focusKey:'colon',from:.9,at:1,text:'The rectum holds stool until it leaves the body through the anus.',
    points:[[0,.916,-.043],[0,.894,-.064],[0,.872,-.071],[0,.848,-.063]]}
]
// Round the schematic bends before measuring distance. Keep the same
// organ junctions and stay inside each bend's triangle. The bite, trail
// and released particles all follow this one curve in model space.
function roundedBends(points){
  const path=[points[0]]
  for(let i=1;i<points.length-1;i++){
    const corner=points[i]
    const toward=p=>{
      const delta=p.map((v,k)=>v-corner[k])
      const f=Math.min(.44,.017/Math.hypot(...delta))
      return delta.map(v=>v*f)
    }
    const a=toward(points[i-1]),b=toward(points[i+1])
    for(let j=0;j<=12;j++){
      const t=j/12
      path.push(corner.map((v,k)=>v+(1-t)**2*a[k]+t*t*b[k]))
    }
  }
  path.push(points.at(-1))
  return path
}
const stomachBends=stages[2].points
const bowelBends=[...stages[3].points,...stages[4].points]
for(const stage of stages){
  stage.folded=['stomach','small','colon'].includes(stage.key)
  if(stage.folded)stage.points=roundedBends(stage.points)
}
// Parameterize each stage by distance so uneven sample spacing does not
// make the marker jump. Store the route once, including the shared joins.
const route=[]
for(const [i,{from,points,times}] of stages.entries()){
  const end=stages[i+1]?.from??1,lengths=[0]
  for(let j=1;j<points.length;j++){
    lengths.push(lengths[j-1]+Math.hypot(...points[j].map((v,k)=>v-points[j-1][k])))
  }
  stages[i].end=end
  points.slice(0,-1).forEach((p,j)=>route.push([times?.[j]??from+(end-from)*lengths[j]/lengths.at(-1),p]))
}
route.push([1,stages.at(-1).points.at(-1)])
// Find the first sample at or after t, including on reverse seeks.
function routeIndex(t){
  let lo=0,hi=route.length
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2)
    if(route[mid][0]>=t)hi=mid
    else lo=mid+1
  }
  return lo
}
export function foodPoint(t){
  const i=routeIndex(t)
  if(i===0)return route[0][1]
  if(i===route.length)return route.at(-1)[1]
  if(route[i][0]===t)return route[i][1]
  const [a,p]=route[i-1],[b,q]=route[i]
  const point=p.map((v,k)=>v+(q[k]-v)*(t-a)/(b-a))
  return t>=stages[1].from&&t<stages[2].from?centre(point[1]):point
}
const mid=[0,1.188,0]
// The narrow landscape layout puts zoom controls on the left. Reserve
// their width plus space for a water drop, even when it turns upward.
const railClearance=54
const lateralRadius=Math.max(...route.map(([,p])=>Math.hypot(p[0],p[2])))
// Allow for tilt as well as the straight-on distance to the last stop.
const mouthRadius=Math.hypot(...foodPoint(0).map((v,i)=>v-mid[i]))
const endRadius=Math.hypot(...foodPoint(1).map((v,i)=>v-mid[i]))
export const digestion={
  name:'digestion',label:'Follow food',keywords:'digestion digestive tract food mouth stomach intestine nutrients waste',
  yaw:0,mid,scale:(w,h)=>Math.min(w/.64,h,Math.max(.72*h,(.54*h-69)/.34)),
  centerY(y,scale,barTop){
    return Math.min(y,barTop-14-endRadius*scale)
  },
  // The mouth swings under Overview in profile on narrow landscape
  // phones. Fit both ends once so the camera stays still while eating.
  fitLandscape(y,scale,barTop,overviewBottom){
    const top=overviewBottom+13
    scale=Math.min(scale,Math.max(1,barTop-14-top)/(mouthRadius+endRadius))
    return {scale,y:Math.max(y,top+mouthRadius*scale)}
  },
  // At high zoom the camera follows the bite. Its remaining horizontal
  // travel shrinks with zoom. Use one limit throughout playback so the
  // camera never jumps when a new organ comes into view.
  landscapePanMin(cx,scale,zoom){
    const reach=lateralRadius*scale*Math.min(zoom,1/zoom)
    return Math.min(0,railClearance+20+reach-cx)
  },
  target:(p,z)=>!p||z<=1?mid:p.map((v,i)=>v+(mid[i]-v)/(z*z)),
  steps:stages,guide:foodGuide
}
// Keep the active organ's own surface and color. Mute neighboring organs
// without changing depth order or mutating shared mesh materials.
// The mouth has no separate mesh. Mute the digestive organs during
// chewing so the bite stands out. With guides off, restore all colors.
export function foodFocus(items){
  const parts=items.filter(d=>d.group!=='skin').map(item=>{
    const [id,,alpha,order]=item.style
    return {item,original:item.style,muted:[id,'63758a',alpha,order]}
  })
  let current
  return (progress,guided)=>{
    const stage=guided?stages.findLast(s=>progress>=s.from):undefined
    const key=stage?.focusKey??stage?.key
    if(key===current)return false
    current=key
    for(const {item,original,muted} of parts)item.style=key&&item.key!==key?muted:original
    return true
  }
}
export function digestiveScene(viewer,sceneParts){
  const items=sceneParts('organs').filter(d=>d.group==='skin'||['esophagus','stomach','small','colon'].includes(d.key))
  const marker=document.createElement('i')
  marker.className='food-marker'
  marker.setAttribute('aria-hidden','true')
  viewer.append(marker)
  return {items,marker,updateFocus:foodFocus(items),move(t){
    marker.classList.toggle('mixed',t>=stages[2].at&&t<stages[4].at)
    marker.classList.toggle('waste',t>=stages[4].at)
    return foodPoint(t)
  }}
}
// Leave space for the overview button, camera tools and bottom controls.
// Prefer one side throughout a stage, even when the food changes direction.
export function foodLabel(x,y,width,lines,{w,h,mobile,compactLandscape,overview},below=false){
  if(x<0||x>w||y<0||y>h)return null
  const half=lines*8
  const ty=Math.max(half+8,Math.min(y+(below?12:-12),h-half-(compactLandscape?47:68)))
  const nearTools=mobile&&!compactLandscape&&ty-half<137
  const right=w-width-(nearTools?56:10)
  const left=width+(mobile?(compactLandscape?53:10):Math.max(100,w*.12))
  const offset=Math.max(60,Math.min(w*.23,145))
  // Keep the leader near the bite when panning moves it past the center.
  const tx=Math.min(right,x+offset,Math.max(x+26,w/2+offset))
  // After a pan even a right-facing label can land under Overview.
  // Keep its leader close to the bite by moving only the text row.
  const clearTop=overview?overview.bottom+7:55
  if(tx>=x+21){
    const row=overview&&tx<overview.right+6?Math.max(ty,clearTop+half):ty
    if(row+half<=h-(compactLandscape?47:68))return {tx,ty:row,side:1}
  }
  // When the zoom buttons block the right side, slide the opposite
  // label below Overview even if the bite is near the top edge.
  const row=Math.max(clearTop+half,ty)
  if(left<=x-21&&row+half<=h-(compactLandscape?47:68)){
    return {tx:Math.max(left,x-offset,Math.min(x-26,w/2-offset)),ty:row,side:-1}
  }
  // On very narrow landscape screens a long name can fit beside the
  // bite by moving further above it, or below the squeeze arrows.
  if(compactLandscape){
    const edge=w-width-5
    const shifted=y+(below?1:-1)*(half+14)
    if(edge>=x+6&&shifted-half>=clearTop&&shifted+half<=h-47){
      return {tx:edge,ty:shifted,side:1}
    }
  }
  return null
}
function foodPaths(stage,progress,xy){
  // Project shared bends once. Only the white trail ends at the bite.
  // Keep the dashed line on the original samples so its spacing stays steady.
  const start=Math.max(stage.from,progress-(stage.folded ? .018 : .04))
  const bite=foodPoint(progress),marker=xy(bite)
  let line='M'+xy(foodPoint(start))
  let i=routeIndex(start)
  if(route[i]?.[0]===start)i++
  for(;i<route.length&&route[i][0]<progress;i++)line+='L'+xy(route[i][1])
  const trail=line+'L'+marker
  if(stage.folded){
    const end=Math.min(stage.end,progress+.045)
    for(;i<route.length&&route[i][0]<end;i++)line+='L'+xy(route[i][1])
    line+='L'+xy(foodPoint(end))
  }else line='M'+stage.points.map(xy).join('L')
  return {line,trail,bite,marker}
}
// Start each symbol at the bite's earlier position. A fixed release point
// lets it leave the route even as the bite rounds another bend. Use the
// lesson clock for both travel and fading so seeking restores the same frame.
// At the two teaching stops, show two distinct symbols in flight.
// Let each clear the bite before fading it out or starting the next pair.
const releaseSpan=.38
const releases=[.065,.245,.425,.605]
// Screen offsets for the front view. Aim inward at the outer bends so
// the water stays in the body. Mirror the spread as the viewer turns.
const drift={
  small:[[-14,-38],[-46,-7],[-38,-26],[-12,-25]],
  colon:[[32,24],[-5,-50],[-22,-28],[-30,-31]]
}
export function absorptionOffset({dx,dy},x,y,{mobile,w,h,compactLandscape}){
  // Bend along the edge so the drop and its arrow stay together at high
  // zoom. At a corner, shorten the path without reversing either axis.
  const bottom=mobile?(compactLandscape?47:68):10
  const vertical=Math.max(0,dy<0?y-10:h-bottom-y)
  const left=compactLandscape?railClearance:10
  const horizontal=Math.max(0,dx<0?x-left:w-10-x)
  if(Math.abs(dy)>vertical){
    const reach=Math.sqrt(dx*dx+dy*dy-vertical*vertical)
    // Limit lateral travel as a side view passes through profile.
    return [Math.sign(dx)*Math.min(horizontal,2*Math.abs(dx),reach),Math.sign(dy)*vertical]
  }
  if(Math.abs(dx)>horizontal){
    const reach=Math.sqrt(dx*dx+dy*dy-horizontal*horizontal)
    return [Math.sign(dx)*horizontal,Math.sign(dy)*Math.min(vertical,reach)]
  }
  return [dx,dy]
}
// Fade the symbol and its arrow together as a close-up carries the
// release point behind the camera controls or the edge of the viewer.
export function absorptionVisibility(x,y,{w,h,compactLandscape,mobile,overview}){
  if(!compactLandscape){
    if(!mobile)return 1
    const gap=overview?Math.max(x-overview.right,y-overview.bottom):Infinity
    return Math.max(0,Math.min(1,(gap-3)/8,(h-60-y)/8,y/10))
  }
  const clearance=Math.min(x-railClearance,w-10-x,y-10,h-47-y)
  return Math.max(0,Math.min(1,1+clearance/6))
}
const absorptionReach=scale=>Math.max(22,.14*scale)
export function absorption(stage,progress,facing=1,scale=Infinity){
  if(stage.key!=='small'&&stage.key!=='colon')return []
  const span=stage.end-stage.from
  const particles=[]
  for(const [i,start] of releases.entries()){
    const time=stage.from+start*span
    const age=(progress-time)/(releaseSpan*span)
    if(age<=0||age>=1)continue
    const [dx,dy]=drift[stage.key][i]
    // Keep the same travel distance when a side view foreshortens dx.
    // On small screens a fixed drift can carry a drop below the pelvis.
    // Ease into a shorter path without slowing the initial separation.
    const reach=Math.hypot(dx,dy)
    const limit=absorptionReach(scale)
    const distance=age*reach
    const length=reach<=limit||distance<=15?distance:
      15+(limit-15)*(1-((reach-distance)/(reach-15))**((reach-15)/(limit-15)))
    const travel=length/Math.hypot(dx*facing,dy)
    particles.push({
      // In the inset each nutrient or drop crosses the wall on its own row.
      // Use the same release age so a paused or reversed seek stays aligned.
      inset:[10-20*age,(i%2?1:-1)*(stage.key==='small'?7:6)],
      point:foodPoint(time),dx:dx*facing*travel,dy:dy*travel,
      opacity:Math.min(1,age*6,(1-age)*5)
    })
  }
  return particles
}
// When zoom carries a release behind the controls, crossfade to a
// nearby point on the visible colon. Keep the origin fixed during travel.
export function closeWaterDrop(stage,progress,xy,facing,layout,particles){
  if(stage.key!=='colon'||facing<=.8)return null
  const span=stage.end-stage.from
  const t=(progress-stage.from)/span
  function drop(start,age,hidden,dx,dy){
    const opacity=Math.min(1,(facing-.8)*10,hidden,age*6,(1-age)*5)
    if(opacity<=0)return null
    return {point:foodPoint(stage.from+span*start),dx:dx*age,dy:dy*age,opacity}
  }
  if(layout?.mobile&&!layout.compactLandscape){
    // The first release slips below Guides on the way up. The last
    // one passes above the viewport as the camera follows food down.
    if(t>.155&&t<.32){
      const [,y]=xy(foodPoint(stage.from+span*releases[0]))
      return drop(.155,(t-.155)/.165,(y-layout.h+68)/8,-42,-12)
    }
    if(t>.735&&t<.965){
      const [,y]=xy(foodPoint(stage.from+span*releases[3]))
      return drop(.735,(t-.735)/.23,(10-y)/10,-53,12)
    }
  }
  const age=(t-.335)/(releases[2]-.335)
  if(age<=0||age>=1)return null
  const [prior,y]=xy(foodPoint(stage.from+span*releases[1]))
  let hidden=(railClearance-prior)/12
  if(layout&&!layout.compactLandscape){
    // On short portrait screens the previous drop can pass under Overview.
    // Crossfade to the next bend as that drop leaves the visible area.
    const [dx,dy]=absorptionOffset(particles[1],prior,y,layout)
    hidden=1-absorptionVisibility(prior+dx,y+dy,layout)
  }
  return drop(.335,age,hidden,18,-66)
}
// The two lessons use different clocks. Locate the same muscle contraction
// by the bite's height, then turn the arrows across the projected tube.
export function foodSqueeze(bite,xy,scale){
  const {point,opacity}=squeezeAtHeight(bite[1])
  if(!opacity)return null
  const [x,y]=xy(point),[a,b]=xy(bite)
  const distance=Math.hypot(a-x,b-y)
  if(distance<3)return null
  const angle=Math.atan2(x-a,b-y)*180/Math.PI
  // At phone scale the marker can hide both arrowheads. Keep the
  // contraction at its projected height and clear the outlined bite.
  const clearance=Math.sqrt(Math.max(0,12**2-distance**2))
  const gap=Math.max(7,scale*.008+3,clearance)
  return {x,y,angle,gap,opacity}
}
// Inside the marker, one soft mass separates into four tiny flecks.
// Match the mixed marker's dot spacing at the exit to the intestine.
export function stomachMix(progress,scale=Infinity){
  const {from,end}=stages[2]
  if(progress<=from||progress>=end)return null
  const t=(progress-from)/(end-from)
  const u=t*t*(3-2*t)
  // At phone scale an expanding marker can cover the entire stomach.
  // Ease down to a smaller bite there, retaining the full pulse at zoom.
  const peak=Math.max(12,Math.min(22,.055*scale))
  const split=1-(1-t)**3
  return {angle:360*u,offset:3*Math.sqrt(split),radius:4-2.5*split,
    size:16+(peak-16)*Math.sin(Math.PI*t)**2,contrast:Math.min(1,6*t)}
}
// Each departing drop contributes a quarter of the change. Derive the
// texture from the same clock as the drops, including when seeking back.
export function colonMix(progress){
  const {from,end}=stages[4]
  if(progress<from||progress>=end)return null
  const t=(progress-from)/(end-from)
  let firm=0
  for(const start of releases){
    const u=Math.max(0,Math.min(1,(t-start)/releaseSpan))
    firm+=u*u*(3-2*u)/releases.length
  }
  const fill=`rgb(${218-98*firm},${117-46*firm},${9+33*firm})`
  return {angle:0,offset:3*(1-firm),radius:1.5*(1-firm),size:16,contrast:1,fill}
}
// Two slow bites illustrate crushing before the swallow. Keep the upper
// teeth fixed and let the food ride on the moving lower row.
export function chewing(t){
  if(t<0||t>=.10)return null
  const pulse=Math.sin(Math.PI*Math.min(t,chewEnd)/(chewEnd/2))**2
  const gap=16-11*pulse
  // Each closing stroke starts breaking the food at contact. Keep the
  // crushed shape as the teeth reopen, including when seeking backward.
  const second=t>=chewEnd/2
  const thickness=second?9:12
  const closing=t<(second ? .75 : .25)*chewEnd
  const crushed=closing?Math.max(0,(thickness-gap)/(thickness-5)):1
  const split=((second?1:0)+crushed)/2
  const height=Math.min(gap/2,6-3*split)
  return {gap,height,spacing:2+7*split,radius:7-3.5*split,opacity:Math.min(1,(.10-t)/.02)}
}
// Fit the fully open jaw once so the teeth stay fixed while chewing.
export function chewingInset({tx,ty,side},width,{w,h,mobile,compactLandscape}){
  const x=tx+side*width/2
  const top=ty+14
  const right=mobile&&!compactLandscape&&top<137?w-52:w
  const left=compactLandscape?50:0
  const bottom=h-(compactLandscape?47:68)
  const scale=Math.min(mobile?1.6:2,(x-left)/17,(right-x)/17,(bottom-top)/38)
  return scale>=1?{x,y:top+8*scale,scale}:null
}
function chewingGuide(callout){
  const group=document.createElementNS(callout.namespaceURI,'g')
  const teeth='<path fill="#fff7e5" stroke="#132536" stroke-width="1.3" d="M-15 0V-6Q-10 -10 -5 -6V0Q-10 4 -15 0ZM-5 0V-6Q0 -10 5 -6V0Q0 4 -5 0ZM5 0V-6Q10 -10 15 -6V0Q10 4 5 0Z"/>'
  group.innerHTML=teeth+teeth+'<g fill="#ffb52e">'+('<ellipse/>').repeat(3)+'</g>'
  callout.append(group)
  const [,lower,pieces]=group.children
  return (progress,label,width,layout)=>{
    const state=chewing(progress)
    const inset=state&&chewingInset(label,width,layout)
    group.setAttribute('display',inset?'inline':'none')
    if(!inset)return
    const {x,y,scale}=inset
    const {gap,height,spacing,radius,opacity}=state
    group.setAttribute('transform','translate('+x+' '+y+') scale('+scale+')')
    group.setAttribute('opacity',opacity)
    lower.setAttribute('transform','translate(0 '+(gap+4)+') scale(1 -1)')
    for(const [i,piece] of Array.from(pieces.children).entries()){
      piece.setAttribute('cx',(i-1)*spacing)
      piece.setAttribute('cy',gap+2-height)
      piece.setAttribute('rx',radius)
      piece.setAttribute('ry',height)
    }
  }
}
function routeCorner(project,bends){
  let right=-Infinity,top=Infinity,bottom=-Infinity
  for(const point of bends){
    const [x,y]=project(point)
    right=Math.max(right,x)
    top=Math.min(top,y)
    bottom=Math.max(bottom,y)
  }
  return {right,top,bottom}
}
// Keep the lens still while the bite loops around the stomach. Rounded
// bends remain inside their original corners, so only project those.
export function stomachLabel(project,width,layout,scale,x,y){
  const {w,h}=layout
  if(scale>digestion.scale(w,h)||x<0||x>w||y<0||y>h)return null
  const {right,top}=routeCorner(project,stomachBends)
  const pos=foodLabel(right,top,width,1,layout)
  // A short portrait viewport can push the lens through the top edge.
  // Keep 23 px above its center and 34 px between it and the caption.
  if(pos?.side===1&&layout.mobile&&!layout.compactLandscape&&pos.ty<57&&h-68>=57+8){
    return {...pos,ty:57}
  }
  // A very narrow pane can fit the lens above the bend even when
  // there is no room for the name beside the moving bite.
  if(!pos&&layout.compactLandscape){
    const tx=w-width-5,ty=top-26
    if(tx>=right-12&&tx>=53&&ty>=(layout.overview?.bottom??43)+58&&ty+8<=h-47){
      return {tx,ty,side:1}
    }
  }
  // If the right side is blocked, place the label from the bite as usual.
  return pos?.side===1?pos:null
}
// On narrow landscape screens the descending loop leaves no room for
// two lines beside the marker or below it. Keep both intestinal captions
// above the loops so the name stays visible all the way to the rectum.
export function bowelLabel(project,width,layout,scale,x,y){
  const {w,h,compactLandscape,overview}=layout
  if(scale>digestion.scale(w,h)||x<0||x>w||y<0||y>h)return null
  const {right,top,bottom}=routeCorner(project,bowelBends)
  // Keep both names in one reading position while the bite winds through
  // the loops. Leave space for the longest outward absorption arrow.
  if(!compactLandscape){
    // On short phones the two lines fit just below the zoom controls.
    const belowTools=137+16
    const tight=layout.mobile&&h-62>=belowTools+16&&h-68<belowTools+16
    const ty=tight?belowTools:Math.min((top+bottom)/2,h-84)
    const margin=layout.mobile&&ty<belowTools?54:10
    const tx=Math.min(w-width-margin,Math.max(right+54,w/2+Math.min(w*.23,145)))
    // In short portrait views the arrows shrink with the model. Keep
    // eight pixels beyond their reach for the drop and its outline.
    const clearance=layout.mobile?Math.min(54,absorptionReach(scale)+8):54
    if(tx<right+clearance||ty<24||overview&&tx<overview.right+6&&ty-16<overview.bottom+7)return null
    return {tx,ty,side:1}
  }
  const tx=w-width-5,ty=top-39
  // Anchor the lens above the loops even when the name alone would
  // fit beside the bite. The caption can overlap the bend horizontally.
  if(tx<right-14||ty-16<(overview?.bottom??43)+7||ty+16>h-47)return null
  return {tx,ty,side:1}
}
// The four flecks inside the bite can be just two pixels wide on a phone.
// Place a magnified view above the label, clear of the bite and controls.
export function mixLens({tx,ty,side},width,x,y,{w,mobile,compactLandscape,overview},lines=1){
  // Leave the handle clear of both lines of the intestinal caption.
  ty-=(lines-1)*10
  if(!mobile){
    // Allow for the handle at the lower right of the enlarged lens.
    const cx=Math.min(tx+side*width/2,w-39),cy=ty-48
    if(cx<100||cy<33||Math.hypot(cx-x,cy-y)<55)return null
    if(overview&&cx<overview.right+33&&cy<overview.bottom+33)return null
    return [cx,cy]
  }
  const center=tx+side*width/2,cy=ty-34
  // The two-line caption sits above the bowel in a narrow split view.
  // Slide its lens beside Overview while keeping it over the caption.
  const minX=compactLandscape&&lines===2&&overview?overview.right+24:0
  const cx=Math.min(Math.max(center,minX),w-(compactLandscape?23:73))
  if(cy<23||cx<(compactLandscape?72:23)||Math.abs(center-cx)>width/2)return null
  if(overview&&cx<overview.right+23&&cy<overview.bottom+23)return null
  if(Math.hypot(cx-x,cy-y)<36)return null
  return [cx,cy]
}
// On large screens keep the section and its caption together as the
// leader follows the bite. Reserve room for the arrows on both sides.
export function throatDetail(origin,width,x,y,layout){
  if(x<0||x>layout.w||y<0||y>layout.h)return null
  // In the narrowest landscape pane the last bend moves underneath
  // the name. Keep the cutaway still and carry the name below the bite.
  if(layout.compactLandscape){
    const tx=layout.w-width-5,cx=layout.w-32
    const cy=Math.max((layout.overview?.bottom??43)+23,origin[1]-12)
    const ty=y+23
    if(tx<origin[0]+26&&tx>=53&&cx-x>=38&&x>=53&&y>=0&&
       cy+30<=ty&&ty+8<=layout.h-47){
      return {center:[cx,cy],scale:1,label:{tx,ty,side:1},below:true}
    }
  }
  const label=foodLabel(origin[0],origin[1],width,1,layout,true)
  if(!label)return null
  const {tx,ty,side}=label
  if(layout.mobile){
    const center=mixLens({...label,ty:Math.max(57,ty)},width,x,y,layout)
    if(!center||Math.abs(center[0]-x)<=43)return null
    // When the cutaway reaches the top edge, hold the caption below
    // it until the descending bite takes the caption farther down.
    if(!layout.compactLandscape&&ty<57&&y+12<57&&layout.h-68>=57+8){
      const moving=foodLabel(x,y,width,1,layout,true)
      if(moving&&moving.ty<57)return {center,scale:1,label:{...moving,ty:57}}
    }
    return {center,scale:1}
  }
  const cx=tx+side*width/2
  if(side*(tx-x)<40)return null
  for(const scale of [2,1.5,1]){
    const height=20*scale,cy=ty-height-15
    if(cy-height<5)continue
    const {overview}=layout
    if(overview&&cx-11*scale<overview.right&&cy-height<overview.bottom+5)continue
    return {center:[cx,cy],scale,label}
  }
  return null
}
// Use the same narrowing and bulge as the standalone swallowing model.
// Keep the bite inside the cutaway as the wave runs down the tube.
export function swallowInset(progress){
  const {from,end}=stages[1]
  const t=(progress-from)/(end-from)
  if(t<=0||t>=1)return null
  const y=20*t-10
  const wall=[]
  for(let row=-18;row<=18;row++)wall.push([4*wave((y-row)/320,0),row])
  return {y,wall,pinchY:y-squeezeOffset*320,opacity:Math.min(1,t*10,(1-t)*10)}
}
function foodGuide(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.classList.add('food-guide')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML='<path stroke="#122438" stroke-width="5"/><path stroke="#ffe488" stroke-width="2" stroke-dasharray="3 4"/><path stroke="white" stroke-width="3"/><g><path stroke="#ffeaaf" stroke-width="1.5"/><text/></g>'
  const marker=viewer.querySelector('.food-marker')
  viewer.insertBefore(svg,marker)
  const churn=document.createElementNS(svg.namespaceURI,'svg')
  churn.classList.add('churn')
  churn.setAttribute('display','none')
  churn.setAttribute('viewBox','-6 -6 12 12')
  churn.innerHTML='<circle r="6" fill="#da7509"/><g fill="#fff6b2">'+
    '<circle/><circle/><circle/><circle/></g>'
  const flecks=churn.lastElementChild
  flecks.id='foodFlecks'
  marker.append(churn)
  const [outline,next,trail,callout]=svg.children
  const [leader,label]=callout.children
  const chew=chewingGuide(callout)
  const lens=document.createElementNS(svg.namespaceURI,'g')
  lens.innerHTML='<path d="M12 12L19 19" stroke="#fff6d8" stroke-width="5"/>'+
    '<circle r="17" stroke="#fff6d8" stroke-width="2" fill="#da7509"/>'+
    '<use href="#foodFlecks" transform="scale(2.65)"/>'
  const wall=document.createElementNS(svg.namespaceURI,'g')
  wall.innerHTML='<path d="M0 -16A16 16 0 0 1 0 16Z" fill="#ab510d"/>'+
    '<path d="M-3 -16H3V16H-3Z" fill="#ffae94"/>'+
    '<path d="M10 0H-10M-6 -3L-10 0L-6 3" stroke="#ffdc53" stroke-width="2"/>'
  const gold=document.createElementNS(svg.namespaceURI,'g')
  gold.innerHTML=
    '<circle r="3.5" fill="#ffdc53" stroke="#402618" stroke-width="1.2"/>'.repeat(3)
  const water=document.createElementNS(svg.namespaceURI,'g')
  water.innerHTML='<path d="M0 -5Q-7 4 0 4Q7 4 0 -5Z" fill="#51d9ff" stroke="#092036" stroke-width="1.2"/>'.repeat(3)
  lens.append(wall,gold,water)
  callout.append(lens)
  const tube=document.createElementNS(svg.namespaceURI,'g')
  tube.innerHTML='<path fill="#311e2a"/><path stroke="#ffac96" stroke-width="3"/>'+
    '<path d="M-10.5 -3.5L-5 0L-10.5 3.5ZM10.5 -3.5L5 0L10.5 3.5Z" fill="#67f4ef" stroke="#0b2036" stroke-width="1"/>'+
    '<ellipse rx="5" ry="5" fill="#ffb337" stroke="white" stroke-width="1.5"/>'
  callout.append(tube)
  const transfer=document.createElementNS(svg.namespaceURI,'g')
  transfer.setAttribute('stroke','#092036')
  transfer.setAttribute('stroke-width','1.5')
  svg.insertBefore(transfer,callout)
  const squeeze=document.createElementNS(svg.namespaceURI,'g')
  squeeze.setAttribute('class','squeeze')
  squeeze.setAttribute('stroke','#0b2036')
  squeeze.setAttribute('stroke-width','1.5')
  squeeze.setAttribute('fill','#67f4ef')
  squeeze.innerHTML='<path d="M0 0L8 -6V-2H16V2H8V6Z"/>'.repeat(2)
  svg.insertBefore(squeeze,callout)
  let last,width,previousMix=null,tubeProgress,tubeSection
  return {remove(){svg.remove();churn.remove()},draw(project,scale,layout){
    const {progress}=layout
    const mix=stomachMix(progress,scale)??colonMix(progress)
    // The magnifier shares the marker's flecks. A camera turn changes
    // neither texture, and zoom can resize the bite without remixing it.
    if(Boolean(mix)!==Boolean(previousMix))churn.setAttribute('display',mix?'block':'none')
    if(mix){
      const {angle,offset,radius,size,contrast}=mix
      if(!previousMix||mix.fill!==previousMix.fill)churn.firstElementChild.setAttribute('fill',mix.fill??'#da7509')
      if(size!==previousMix?.size){
        churn.setAttribute('width',size-4)
        churn.setAttribute('height',size-4)
      }
      if(contrast!==previousMix?.contrast)churn.setAttribute('opacity',contrast)
      if(angle!==previousMix?.angle)flecks.setAttribute('transform','rotate('+angle+')')
      if(offset!==previousMix?.offset||radius!==previousMix?.radius){
        for(const [i,dot] of Array.from(flecks.children).entries()){
          dot.setAttribute('cx',i%2?offset:-offset)
          dot.setAttribute('cy',i<2?offset:-offset)
          dot.setAttribute('r',radius)
        }
      }
    }
    previousMix=mix
    const xy=p=>project(p).slice(0,2)
    const stage=stages.findLast(s=>progress>=s.from)
    // Show the next bend without covering the rest of the bowel with
    // the completed route. Shorter trails keep the folds legible at zoom.
    const {line,trail:tail,bite,marker:[x,y]}=foodPaths(stage,progress,xy)
    outline.setAttribute('d',line)
    next.setAttribute('d',line)
    trail.setAttribute('d',tail)
    const pinch=stage.key==='esophagus'&&foodSqueeze(bite,xy,scale)
    squeeze.setAttribute('display',pinch?'inline':'none')
    if(pinch){
      const {x,y,angle,gap,opacity}=pinch
      squeeze.setAttribute('opacity',opacity)
      squeeze.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')')
      squeeze.firstChild.setAttribute('transform','translate('+gap+' 0)')
      squeeze.lastChild.setAttribute('transform','scale(-1 1) translate('+gap+' 0)')
    }
    if(last!==stage){
      last=stage
      transfer.replaceChildren()
      if(stage.key==='small'||stage.key==='colon'){
        const symbol=stage.key==='small'
          ?'<circle r="4" fill="#ffdc53"/>'
          :'<path d="M0 -6 Q-8 5 0 5 Q8 5 0 -6Z" fill="#51d9ff"/>'
        // Up to three releases overlap.
        const color=stage.key==='small'?'#ffdc53':'#51d9ff'
        const tip='<path d="M-5 -4L0 0L-5 4"'
        const arrow='<g class="absorb-arrow">'+tip+' stroke-width="4"/>'+tip+' stroke="'+color+'" stroke-width="2"/></g>'
        transfer.innerHTML=('<g><path stroke="'+color+'" opacity=".7"/>'+arrow+symbol+'</g>').repeat(3)
      }
      // The esophagus can be narrower than the dark outline on a phone.
      outline.setAttribute('stroke-width',stage.key==='esophagus'?2.5:5)
      label.replaceChildren()
      callout.removeAttribute('display')
      for(const word of stage.organ.split(' ')){
        const row=document.createElementNS(svg.namespaceURI,'tspan')
        row.textContent=word
        label.append(row)
      }
      width=Math.ceil(Math.max(...Array.from(label.children,row=>row.getComputedTextLength())))+4
    }
    if(transfer.childElementCount){
      const particles=absorption(stage,progress,layout.rot[0],scale)
      if(layout.mobile||layout.compactLandscape){
        const drop=closeWaterDrop(stage,progress,xy,layout.rot[0],layout,particles)
        if(drop)particles.push(drop)
      }
      for(const [i,node] of Array.from(transfer.children).entries()){
        const particle=particles[i]
        // A replacement drop at high zoom has no separate release in the lens.
        const dot=stage.key==='small'?gold.children[i]:water.children[i]
        dot.setAttribute('opacity',particle?.inset?particle.opacity:0)
        if(particle?.inset)dot.setAttribute('transform','translate('+particle.inset+')')
        if(!particle){
          node.setAttribute('opacity',0)
          continue
        }
        const [px,py]=xy(particle.point)
        const [dx,dy]=absorptionOffset(particle,px,py,layout)
        node.setAttribute('opacity',particle.opacity*absorptionVisibility(px+dx,py+dy,layout))
        node.setAttribute('transform','translate('+(px+dx)+' '+(py+dy)+')')
        node.firstElementChild.setAttribute('d','M0 0L'+(-dx)+' '+(-dy))
        // Leave a direction cue at the reading stop. Rotate only the
        // chevron so a departing water drop always stays upright.
        const arrow=node.children[1]
        // A second particle has travelled only 14 px at the first pause.
        // Grow the arrow around its tip, keeping an 8 px gap to the symbol.
        const distance=Math.hypot(dx,dy)
        const size=Math.max(.65,Math.min(1,(distance-8)/9))
        arrow.setAttribute('transform','rotate('+Math.atan2(dy,dx)*180/Math.PI+') translate(-8 0) scale('+size+')')
        arrow.setAttribute('opacity',Math.min(1,Math.max(0,(distance-11)/3)))
      }
    }
    const count=label.children.length
    // Keep the label below the next bend from the front and above the
    // departing water drops when looking at the colon from behind.
    const below=stage.key==='esophagus'||(stage.key==='colon'&&layout.rot[0]>=0)
    const fixed=stage.key==='stomach'?stomachLabel(xy,width,layout,scale,x,y):
      (stage.key==='small'||stage.key==='colon')&&bowelLabel(xy,width,layout,scale,x,y)
    const detail=stage.key==='esophagus'&&throatDetail(xy(stage.points[0]),width,x,y,layout)
    const pos=detail?.label||fixed||foodLabel(x,y,width,count,layout,below)
    callout.setAttribute('display',pos?'inline':'none')
    if(!pos)return
    chew(progress,pos,width,layout)
    const fits=detail&&detail.center[1]+20*detail.scale+10<=pos.ty
    // Rotating the body moves the inset without changing its cross section.
    if(fits&&tubeProgress!==progress){
      tubeProgress=progress
      tubeSection=swallowInset(progress)
      if(tubeSection){
        const {wall,y,pinchY,opacity}=tubeSection
        tube.children[2].setAttribute('transform','translate(0 '+pinchY+')')
        tube.children[2].setAttribute('opacity',Math.max(0,Math.min(1,(pinchY+16)/3)))
        tube.setAttribute('opacity',opacity)
        const right='M'+wall.join('L'),left=wall.reverse().map(([u,v])=>[-u,v]).join('L')
        tube.firstChild.setAttribute('d',right+'L'+left+'Z')
        tube.children[1].setAttribute('d',right+'M'+left)
        tube.lastChild.setAttribute('cy',y)
      }
    }
    tube.setAttribute('display',fits&&tubeSection?'inline':'none')
    if(fits&&tubeSection){
      tube.setAttribute('transform','translate('+detail.center+') scale('+detail.scale+')')
    }
    // Reuse the same flecks and pigment as the marker. During absorption
    // keep the lens beside the loops, away from the departing drops.
    const magnify=fixed||(stage.key==='stomach'&&layout.mobile)
    const nutrients=stage.key==='small'
    const center=(mix||nutrients)&&magnify&&mixLens(pos,width,x,y,layout,count)
    lens.setAttribute('display',center?'inline':'none')
    if(center){
      lens.setAttribute('transform','translate('+center+') scale('+(layout.mobile?1:1.6)+')')
      const drops=stage.key==='colon',absorbing=nutrients||drops
      water.setAttribute('display',drops?'inline':'none')
      gold.setAttribute('display',nutrients?'inline':'none')
      wall.setAttribute('display',absorbing?'inline':'none')
      if(absorbing){
        wall.children[0].setAttribute('fill',drops?mix.fill:'#ab510d')
        wall.children[2].setAttribute('stroke',drops?'#51d9ff':'#ffdc53')
      }
      lens.children[2].setAttribute('display',absorbing?'none':'inline')
      lens.children[1].setAttribute('fill',absorbing?'#172c43':'#da7509')
      const fadeIn=nutrients||stage.key==='colon'?(progress-stage.from)*60:mix.contrast
      lens.setAttribute('opacity',Math.min(1,fadeIn,(stage.end-progress)*60))
    }
    const {tx,ty,side}=pos
    label.setAttribute('text-anchor',side>0?'start':'end')
    Array.from(label.children).forEach((row,i)=>{
      row.setAttribute('x',tx)
      row.setAttribute('y',ty+5+(i-(count-1)/2)*16)
    })
    // Start beside the bite so the connecting line clears the pinch arrows.
    if(detail?.below){
      leader.setAttribute('d','M'+x+','+y+'L'+(tx+12)+','+(ty-9))
      return
    }
    const elbow=detail?.label&&!layout.mobile?'H'+(x+side*Math.min(32,Math.abs(tx-x)-13)):''
    leader.setAttribute('d','M'+x+','+y+elbow+'L'+(tx-side*13)+','+ty+'H'+(tx-side*5))
  }}
}
