import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const bones=part('vertebrae',[-.956,1.481,.978]),discs=part('discs',[.897,.737,1.043])
  const cord=part('cord',[0,2.297,-.482]),branches=part('nerves',[1.714,-.709,-.309])
  const ivory=0xf2d5a2,teeth=0xffe9c6,beige=0xdaac76,gold=0xffba28,yellow=0xffdf6c
  const layer=(a,u,r=1)=>{
    const f=1+.081*cos(PI*2*u)-.027*sin(a*7)*cos(PI*u)
    return [r*1.21*f*cos(a),.991*(u-.5)+.016*sin(4*a),.956+r*.873*f*sin(a)+.147*sin(2*a)**2]
  }
  for(let i=-1;i<=1;i++){
    const y=i*1.406
    const b=group(bones,[0,y,0])
    sheet(b,57,13,(t,u)=>layer(t*TAU,u),ivory,true)
    for(const s of [-1,1]){
      const z=(1+s)/2
      sheet(b,61,9,(t,r)=>layer(t*TAU,z,r),beige,true)
      rim(b,a=>layer(a,z),.066,teeth)
      for(let j=0;j<19;j++){
        const a=j*2.4,r=.155+.48*(.5+.5*sin(3*j))
        oval(b,[r*cos(a),s*.495,.932+r*sin(a)],.048,ivory,8)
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
    oval(cord,[0,at,-.489],[.421,.024,.421],yellow,23)
    for(const side of [-1,1]){
      const m=oval(cord,[side*.104,at+.017*s,-.489],[.102,.035,.258],0xbd7332,17)
      m.rotation.y=.312*side
    }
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
  function update(t=0,id=''){
    show(id,id==='cord'||id==='nerves'?['nerves','cord']:[])
    root.rotation.y=.122*sin(.582*t)
  }
  const frames={vertebrae:[0,0,-.164,6.572,-.718,.89],discs:[0,0,.956,3.96,.721,.679],
    cord:[0,0,-.493,6.341,.418,.264],nerves:[0,0,-.411,6.999,-.578,.418]}
  const view=id=>camera(frames[id]||[0,0,-.136,7.214,-.894,.458])
  update()
  return {root,targets,update,view}
}
