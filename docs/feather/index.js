import {scene,points} from '../lib/organics.js'
const {PI,sin,cos}=Math
// A contour feather with an interlocking distal vane and downy base.
export function create(){
  const {root,targets,part,tube,paint,sheet,batch,show,camera}=scene()
  const shaft=part('shaft',[.02,-2.81,.024])
  const vane=part('vane',[-.737,1.872,.213])
  const barbs=part('barbs',[.833,.63,.17])
  const down=part('down',[-.718,-1.664,.22])
  const spine=t=>[.15*sin(5*t)+.33*t*t,7.90*t-3.93,.355*t*t]
  tube(shaft,points(58,spine),t=>.104-.097*t,0xffefc1,68,10)
  const shades=[0x32559b,0x367abe,0x188cc1,0x00b5ba,0x5adacf,0xffad23,0xe47b21,0x02687c,0x143856,0x181b49]
  const gloss=shades.map(c=>paint(c,{emissive:c,emissiveIntensity:.23,roughness:.391}))
  for(const sign of [-1,1]){
    const barb=(u,t)=>{
      const [x,y,z]=spine(.244+.756*u)
      const arch=sin(PI*u)**.597
      const r=arch*(sign<0?1.25:1.024)
      const g=Math.max(0,1-u)**.613
      return [x+sign*r*t,y+g*(.694*t+.87*t*t+.137*t*sin(15*u)),z+.081*sin(t*PI)-.203*t*t+.064*t*sin(u*9)]
    }
    // The continuous surface represents the interlocking barbules.
    sheet(vane,103,6,(u,t)=>barb(u,t),0x0d4b66)
    for(let j=1;j<93;j++){
      const u=j/93
      const q=u+.029*sin(u*16+sign)
      const band=Math.min(9,Math.max(0,Math.floor(10*q)))
      const c=gloss[band]
      const line=(t,lift=.017)=>{
        const [x,y,z]=barb(u,t)
        return [x,y,z+lift]
      }
      const short=(j%21===0?.867:j%29===0?.919:1)
      const g=sign===1&&j>=24&&j<=45?barbs:vane
      sheet(g,13,1,(v,k)=>{
        const [x,y,z]=line(v*short)
        return [x,y+(k-.5)*.066*(1-.637*u),z]
      },c)
      tube(g,points(11,t=>line(t*short,.035)),t=>.014-.009*t,j%3===0?0x80cfe1:0x26375d,12,4)
      if(g===barbs&&j%3===0){
        for(let i=2;i<16;i++){
          const t=i/17
          const [x,y,z]=line(t,.044)
          tube(barbs,[[x,y,z],[x+.024,y+.029,z+.009],[x+.051,y+.051,z]],.005,0xa3deeb,3,4)
        }
      }
    }
    for(let j=0;j<26;j++){
      const u=.143+.189*j/26
      const [x,y,z]=spine(u)
      const len=.631+.595*sin(j*1.34)**2
      const f=t=>[x+sign*(t*len+.068*t*sin(t*12+j)),y+t*(.477+.53*u+.357*cos(2.72*j))+.076*t*sin(15*t+j),z+t*.476*sin(j*1.88)]
      tube(down,points(21,f),t=>.024-.018*t,j%2?0x9acac4:0xafd7f0,21,5)
      for(const k of [.32,.53,.69]){
        const [p,q,r]=f(k)
        tube(down,[[p,q,r],[p+.114*sign,q+.121,r+.03],[p+.241*sign,q+.152+.175*sin(j*4),r+.094]],t=>.013-.01*t,0xd9f1ef,6,4)
      }
    }
  }
  for(const o of Object.values(targets))batch(o)
  function update(t=0,id=''){
    show(id,id==='vane'?['barbs']:[])
    root.rotation.z=id?-.259:-.679
    root.rotation.y=.237*sin(t*.656)
  }
  const frames={shaft:[.115,0,.117,9.40,-.28],vane:[.10,.922,.083,7.33,-.142],barbs:[.73,.577,.12,3.59,.257],down:[.15,-1.667,.018,3.641,.211]}
  function view(id){return camera(frames[id]||[.129,.099,.04,8.79,-.154,.195])}
  update()
  return {root,targets,view,update}
}
