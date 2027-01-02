import {scene,curve,points} from '../lib/organics.js'
const {cos,sin,PI}=Math

// Enamel thins toward the neck. https://pmc.ncbi.nlm.nih.gov/articles/PMC2238781/
export const enamelViews=[
  {label:'Outside',hint:'Find the bumps that help crush food.',yaw:PI-.15,pitch:.95,zoom:1.09},
  {label:'Cut edge',hint:'Compare the blue marks. Enamel thins toward the neck.',yaw:0,pitch:0,zoom:1.09},
  {label:'Inside',hint:'The shaded surface fits over the dentin.',yaw:.1,pitch:-1.22,zoom:1.09}
]

// Ignore tiny pointer jitter and full turns when matching a preset.
export function enamelViewAt(yaw,pitch,playing=false){
  // Passing a preset during the swing should never flash its marks or hint.
  if(playing)return -1
  return enamelViews.findIndex(view=>Math.abs(view.pitch-pitch)<.04&&cos(view.yaw-yaw)>cos(.04))
}

// A two-rooted molar cut through its long axis. A rounded crown transitions
// into two tapered roots. Soft tissue and vessel widths are enlarged.
export function create(){
  const {root,targets,part,group,paint,oval,tube,sheet,batch,show,camera}=scene()
  const enamel=part('enamel',[-1.53,2.24,0])
  const dentin=part('dentin',[1.26,1.52,.024])
  const pulp=part('pulp',[-.35,1.04,.13])
  const roots=part('root',[1.34,-1.47,.003])
  const outer=curve([[1.57,.34,0],[1.77,.95,0],[1.97,1.87,0],[1.75,2.63,0],[1.27,2.86,0],[.66,2.75,0],[0,2.49,0]])
  const inner=curve([[1.55,.34,0],[1.60,.91,0],[1.65,1.83,0],[1.39,2.28,0],[1.16,2.36,0],[.57,2.18,0],[0,2.08,0]])
  const pulpShape=curve([[.95,.35,0],[1.02,.89,0],[1.12,1.57,0],[1.05,1.76,0],[.85,1.55,0],[.54,1.32,0],[0,1.19,0]])
  const crown=(c,u,a)=>{
    const {x,y}=c.getPoint(u)
    return [x*cos(a),y+.156*u*x*sin(4*a)-.12*u*x*sin(a)**2,-.928*x*sin(a)]
  }
  const white=paint(0xd2dfec,{roughness:.34})
  const cutEdge=paint(0xdce5eb,{roughness:.57,emissive:0xf7fbff,emissiveIntensity:.21})
  sheet(enamel,44,50,(u,v)=>crown(outer,u,PI*v),white)
  // Close the narrow rim at the neck, matching both shell grids and
  // the midpoint of each cut face so the cap stays sealed from below.
  sheet(enamel,50,2,(u,v)=>{
    const a=crown(inner,0,PI*u),b=crown(outer,0,PI*u)
    return a.map((x,i)=>x+(b[i]-x)*v)
  },cutEdge)
  for(const side of [-1,1]){
    const point=(path,u,z=0)=>{const q=path.getPoint(u);return [side*q.x,q.y,z]}
    const bridge=(g,a,b,c,z=0)=>sheet(g,44,2,(u,v)=>{
      const q=a.getPoint(u).lerp(b.getPoint(u),side>0?v:1-v)
      return [side*q.x,q.y,z]
    },c)
    bridge(enamel,outer,inner,cutEdge)
    bridge(dentin,inner,pulpShape,paint(0xffd991,{emissive:0xfab455,emissiveIntensity:.36}),.014)
    tube(dentin,points(37,t=>point(inner,t,.02)),.029,0xf0b45d,37,5)
    sheet(pulp,41,4,(u,v)=>{const [x,y]=point(pulpShape,side>0?u:1-u);return [x*v,.335+(y-.335)*v,.034]},paint(0xdc5252,{emissive:0xee514f,emissiveIntensity:.44}))
    // A root widens at the neck. The two halves meet close to the crown.
    const axis=t=>side*(.79+.41*sin(t*2.08)-.08*sin(5*t))
    const r=t=>.086+.697*(1-t)**.76
    const rad=(t,a,f=1)=>[axis(t)+cos(a)*r(t)*f,.36-t*(side>0?3.19:3.43),-r(t)*sin(a)*f]
    sheet(roots,42,24,(u,v)=>rad(u,PI*v),0xe6c38d)
    for(const q of [0,PI]){
      sheet(roots,40,1,(t,u)=>rad(t,q,.9+.1*u),0xf7d089)
      sheet(dentin,40,2,(t,u)=>rad(t,q,.14+.76*u),paint(0xffd991,{emissive:0xfab455,emissiveIntensity:.36}))
    }
    sheet(roots,16,2,(u,v)=>rad(1,PI*u,v),0xe4b781)
    const canal=t=>[axis(t),.41-t*(side>0?3.28:3.52),.04]
    tube(pulp,points(32,canal),t=>.049+.122*(1-t)**1.41,0xe24b50,40)
    for(let i=0;i<3;i++){
      const offset=i-1
      const path=points(26,t=>{
        const s=.98-.98*t
        const [x,y]=canal(s)
        return [x+offset*(.036+.05*t)+.022*sin(t*10+i),y,.112+.118*t]
      })
      path.push([side*(.72+.155*offset),.82,.169],[side*(.59+.28*offset),1.04,.149],[side*(.24+.28*i),1.09+.056*i,.137])
      tube(pulp,path,t=>.014+.022*sin(t*PI)**.65,[0x3769ab,0xffbf38,0xc11939][i],56,6)
    }
    for(let i=0;i<4;i++){
      tube(pulp,[[.55*side,.91,.12],[side*(.73+.066*i),1.17,.14],[side*(.76+.069*i),1.23+.124*i,.10]],t=>.027-.021*t,i%2?0xff9350:0xb72243,11,6)
    }
  }
  // The chamber floor joins the paired canals.
  oval(pulp,[0,.425,.014],[.865,.245,.048],0xe35757,24)
  oval(dentin,[0,.47,-.19],[.87,.637,.165],0xffd991,24)
  sheet(dentin,46,3,(u,v)=>[1.544*cos(PI*u),.348,-1.447*v*sin(PI*u)],paint(0xffd991,{emissive:0xfab455,emissiveIntensity:.36}))
  for(const obj of Object.values(targets))batch(obj)
  // The isolated shell follows the dentin surface exactly. Keep its lining
  // out of the assembled view to avoid coincident faces at the boundary.
  const boundary=sheet(dentin,44,50,(u,v)=>crown(inner,u,PI*v),0xf9c369)
  const lining=boundary.clone()
  lining.material=paint(0x92a8bc,{roughness:.68})
  enamel.add(lining)
  // Span the actual cut-face vertices near a cusp and near the neck.
  // These marks compare the two widths without implying a measured scale.
  const marks=group()
  marks.name='Enamel widths'
  const ink=paint(0x0059ae,{roughness:1,emissive:0x003678,emissiveIntensity:.55})
  for(const [a,b] of [[31,30],[8,8]]){
    const start=outer.getPoint(a/44),end=inner.getPoint(b/44)
    const offset=end.clone().sub(start).normalize().multiplyScalar(.085)
    const line=(p,q)=>tube(marks,[[p.x,p.y,.041],[q.x,q.y,.041]],.036,ink,1,8)
    line(start,end)
    for(const p of [start,end]){
      line({x:p.x-offset.y,y:p.y+offset.x},{x:p.x+offset.y,y:p.y-offset.x})
    }
  }
  batch(marks)
  const frames={
    enamel:[0,1.54,-.68,4.86,-.37,.66],
    dentin:[0,-.28,-.33,6.93,-.29,.21],
    pulp:[0,-.65,.1,6.56,-.14,.09],
    root:[0,-.23,-.29,6.95,.39,.18]
  }
  function update(t=0,id=''){
    show(id,id==='root'?['dentin']:[])
    lining.visible=id==='enamel'
    marks.visible=false
    root.rotation.y=.232*sin(t*.48)
  }
  function view(id,aspect=1){
    // In a shallow phone viewport the cap has extra room on both sides.
    // Limit the enlargement to keep the cusps clear of the playback controls.
    if(id==='enamel'){
      const pose=camera(frames.enamel)
      pose.span/=Math.min(1.2,Math.max(1,aspect/2))
      return pose
    }
    return camera(frames[id]||[0,-.09,-.38,7.41/Math.min(1.35,Math.max(1,1/aspect)),-.28,.21])
  }
  function articleDiagram(article,id,refresh,lookAt){
    if(id!=='enamel'||article.classList.contains('guided'))return
    const views=document.createElement('div')
    views.className='bite-views enamel-views'
    views.setAttribute('role','group')
    views.ariaLabel='View the enamel cap'
    const note=document.createElement('span')
    note.setAttribute('role','status')
    const prompt='Where is the white layer thicker? Try Cut edge.'
    for(const {label,yaw,pitch,zoom} of enamelViews){
      const button=document.createElement('button')
      button.textContent=label
      // Compensate for the current swing so Cut edge always faces us.
      button.onclick=()=>{
        lookAt({yaw:yaw+root.rotation.y,pitch,zoom})
      }
      views.append(button)
    }
    views.append(note)
    article.querySelector('.latin').after(views)
    const buttons=[...views.querySelectorAll('button')]
    views.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
      const i=buttons.indexOf(e.target)
      if(i<0)return
      const last=buttons.length-1
      const next=e.key==='Home'?0:e.key==='End'?last:
        e.key==='ArrowLeft'?Math.max(0,i-1):e.key==='ArrowRight'?Math.min(last,i+1):null
      if(next===null)return
      e.preventDefault()
      buttons[next].focus()
      buttons[next].click()
    }
    let previous,swinging
    const draw=(t,shown,playing)=>{
      swinging=playing
      views.hidden=!shown
      const live=playing?'off':'polite'
      if(note.getAttribute('aria-live')!==live)note.setAttribute('aria-live',live)
    }
    // Reset, manual rotation and returning from Whole model can all
    // change the visible surface without a preset button click.
    draw.camera=(yaw,pitch)=>{
      const index=enamelViewAt(yaw-root.rotation.y,pitch,swinging)
      marks.visible=index===1
      if(index===previous)return
      previous=index
      buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
      note.textContent=enamelViews[index]?.hint??prompt
    }
    return draw
  }
  update()
  return {root,targets,view,update,articleDiagram,shadowExtent:3.8}
}
