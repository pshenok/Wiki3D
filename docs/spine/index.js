import {ink} from '../lib/forms.js'
import {scene,curve,points,TAU} from '../lib/organics.js'
const {sin,cos,PI}=Math
// Compare the empty canal and the cord from exactly the same viewpoint.
const overhead=[0,0,-.32,5.45,0,1.54]
const views=[
  ['Bones',[0,0,-.164,6.572,-.718,.89],'Three vertebrae form a stack. Where could the spinal cord fit?'],
  ['Canal',overhead,'Look down through the opening. The holes in the bones line up to form a canal.'],
  ['Cord',overhead,'The gold spinal cord fits inside the canal. Bone surrounds it.'],
  ['Nerves',[0,0,-.25,6.95,-1.13,.16],'The cord runs along the canal. Nerves leave through gaps between the bones.']
]
const duration=4
function study(t){
  const phase=t/duration%views.length,index=Math.floor(phase)
  const next=(index+1)%views.length
  const progress=Math.max(0,(phase-index-.55)/.45)
  const mix=progress*progress*(3-2*progress)
  const frame=views[index][1].map((v,i)=>v+(views[next][1][i]-v)*mix)
  return {frame,index:mix<.5?index:next}
}
const cordViews=[
  ['Lengthwise',[0,0,-.493,6.341,.418,.264],'Follow the nerve roots out from the sides of the spinal cord.'],
  ['Cross section',[0,2.531,-.489,1.19,0,1.54],'The darker butterfly is gray matter. White matter surrounds it.']
]
function controls(article,id,refresh,setSlice){
  if(!['vertebrae','cord'].includes(id)||article.classList.contains('guided'))return
  const options=id==='cord'?cordViews:views
  const panel=document.createElement('div')
  panel.className='spine-study'
  panel.innerHTML='<div role="group" aria-label="Choose a view and pause"></div><span></span>'
  const [row,hint]=panel.children
  const buttons=options.map(([label],i)=>{
    const button=document.createElement('button')
    button.textContent=label
    button.onclick=()=>{
      if(id==='cord')setSlice(i===1)
      refresh(true,id==='cord'?0:i*duration)
    }
    row.append(button)
    return button
  })
  article.querySelector('.latin').after(panel)
  let previous
  return (shown,index)=>{
    if(panel.hidden!==!shown)panel.hidden=!shown
    if(previous===index)return
    previous=index
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(index===i)))
    hint.textContent=options[index][2]
  }
}
export function create(){
  const {root,targets,part,group,paint,oval,tube,rim,sheet,batch,show,camera}=scene()
  const bones=part('vertebrae',[-.956,1.481,.978]),discs=part('discs',[.897,.737,1.043])
  const cord=part('cord',[0,2.297,-.482]),branches=part('nerves',[1.714,-.709,-.309])
  const ivory=0xf2d5a2,teeth=0xffe9c6,beige=paint(0xdaac76,{roughness:.76}),gold=0xffba28,yellow=0xffdf6c
  const layer=(a,u,r=1)=>{
    const f=1+.081*cos(PI*2*u)-.027*sin(a*7)*cos(PI*u)
    return [r*1.21*f*cos(a),.991*(u-.5)+.016*r*r*sin(4*a),.956+r*.873*f*sin(a)+.147*r*r*sin(2*a)**2]
  }
  for(let i=-1;i<=1;i++){
    const y=i*1.406
    const b=group(bones,[0,y,0])
    sheet(b,57,13,(t,u)=>layer(t*TAU,u),ivory,true)
    for(const s of [-1,1]){
      const z=(1+s)/2
      sheet(b,61,9,(t,r)=>layer(s*t*TAU,z,r),beige,true)
      rim(b,a=>layer(a,z),.066,teeth)
      for(let j=0;j<19;j++){
        const a=j*2.4,r=.155+.48*(.5+.5*sin(3*j))
        oval(b,[r*cos(a),s*.495,.932+r*sin(a)],[.048,.018,.048],ivory,8)
      }
      // Pedicle and lamina curve around the spinal canal.
      const arch=[[s*.733,0,.558],[s*.871,.02,-.112],[s*.841,.045,-.839],[s*.556,.072,-1.102],[0,.028,-1.322]]
      tube(b,arch,t=>.287+.079*cos(7*t),ivory,32,14)
      tube(b,[[s*.825,0,-.456],[s*1.412,.098,-.736],[s*1.988,.297,-1.046]],t=>.309-.151*t,ivory,19,12)
      oval(b,[s*1.988,.297,-1.046],[.235,.229,.228],teeth,18)
      for(const q of [-1,1]){
        const joint=oval(b,[s*(.781+.061*q),q*.415,-.835],[.267,.365,.249],ivory,17)
        joint.rotation.x=-.27
        oval(b,[s*(.781+.061*q),q*.709,-.92],[.208,.064,.173],beige,15)
      }
    }
    tube(b,[[0,0,-1.244],[0,-.144,-1.892],[0,-.434,-2.456]],t=>.339-.173*t,ivory,21,11)
    oval(b,[0,-.434,-2.456],[.171,.212,.285],teeth,16)
    batch(b)
  }
  for(const s of [-1,1]){
    const g=group(discs,[0,s*.703,0])
    // A sector of the annulus is removed to expose the center.
    const angle=(t)=>.66+TAU*.875*t
    const lamella=(t,u,r=1)=>[1.268*r*cos(angle(t)),.32*(u-.5),.956+.885*r*sin(angle(t))]
    sheet(g,58,8,(t,u)=>lamella(t,u),0x37a7b9)
    for(const end of [0,1]){
      sheet(g,58,4,(t,v)=>lamella(t,end,.404+.596*v),0x60d9df)
      sheet(g,13,3,(t,v)=>lamella(end,t,.412+.588*v),0x60d9df)
    }
    for(let i=1;i<5;i++)tube(g,points(52,t=>lamella(t,i*.199)),.018,0x298b9e,49,5)
    oval(g,[0,0,.954],[.612,.179,.412],0xff8679,24)
    batch(g)
  }
  tube(cord,[[0,-2.531,-.489],[0,0,-.489],[0,2.531,-.489]],.422,gold,27,36)
  for(let i=0;i<24;i++){
    const a=i*TAU/24
    tube(cord,points(14,t=>[.424*cos(a),5.044*(t-.5),.424*sin(a)-.489]),.012,yellow,18,6)
  }
  for(const s of [-1,1]){
    const at=s*2.531
    // The slender posterior horns point toward the bony arch. The
    // broader anterior horns face the vertebral body at positive z.
    sheet(cord,64,1,(u,r)=>[.422*r*cos(TAU*u),at,-.489+s*.422*r*sin(TAU*u)],ink(0xffdc94),true)
    const gray=ink(0x96523b)
    for(const side of [-1,1]){
      const border=curve([[.203,0,-.305],[.21,0,-.227],[.142,0,-.056],
        [.157,0,.034],[.253,0,.16],[.198,0,.244]])
      // Join the two contours of each horn from the posterior tip forward.
      const inner=curve([[.203,0,-.305],[.114,0,-.16],[.041,0,-.043],[.05,0,.094],
        [.085,0,.206],[.198,0,.244]])
      sheet(cord,48,1,(u,v)=>{
        const outer=side*s>0?v:1-v
        const p=(outer?border:inner).getPointAt(u)
        return [side*p.x,at+.004*s,-.489+p.z]
      },gray)
    }
    oval(cord,[0,at+.004*s,-.489],[.115,.006,.048],gray,22)
    oval(cord,[0,at+.011*s,-.489],[.018,.004,.018],0x432c38,16)
  }
  for(const s of [-1,1])for(const q of [-1,1]){
    const y=.703*q
    for(let i=0;i<2;i++)for(let j=0;j<4;j++){
      const z=-.657+.326*i
      tube(branches,[[s*.315,y+.087*(j-1.5),z],[s*.677,y+.023*(j-1.5),z],[s*1.236,y,-.411]],.036,yellow,13,7)
    }
    oval(branches,[s*.934,y,-.583],[.192,.119,.106],gold,17)
    const stem=[[s*1.086,y,-.444],[s*1.683,y-.056,-.287],[s*2.296,y-.134,-.036],[s*2.713,y-.418,.066]]
    tube(branches,stem,t=>.107-.047*t,gold,22,10)
    for(const v of [-1,1])tube(branches,[stem[2],[s*2.535,y-.127,v*.212],[s*2.87,y-.058,v*.299]],t=>.063-.035*t,yellow,16,8)
  }
  for(const g of [cord,branches])batch(g)
  let current=study(0),slice=false
  function articleDiagram(article,id,refresh){
    slice=false
    const sync=controls(article,id,refresh,value=>{slice=value})
    if(sync)return (t,shown)=>sync(shown,id==='cord'?Number(slice):current.index)
  }
  function update(t=0,id=''){
    if(id==='vertebrae'){
      current=study(t)
      show(id,current.index===3?['discs','cord','nerves']:current.index===2?['cord']:[])
      root.rotation.y=0
      return
    }
    const together=id==='nerves'||(id==='cord'&&!slice)
    show(id,together?['nerves','cord']:[])
    root.rotation.y=.122*sin(.582*t)
  }
  const frames={discs:[0,0,.956,3.96,.721,.679],
    nerves:[0,0,-.411,6.999,-.578,.418]}
  function view(id){
    if(id==='vertebrae')return camera(current.frame)
    if(id==='cord')return camera(cordViews[Number(slice)][1])
    return camera(frames[id]||[0,0,-.136,7.214,-.894,.458])
  }
  update()
  return {root,targets,update,view,articleDiagram,shadowExtent:3.65}
}
