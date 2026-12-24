import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const arch=part('anticline',[-1.456,1.216,.896]),basin=part('syncline',[1.456,-.344,.896])
  const limb=part('limb',[.176,.416,1.19]),beds=part('beds',[2.937,-.491,.933])
  const layers=[]
  const tones=[0x7b3636,0xbd5e39,0xe9b15e,0x813a3a,0xbd7256,0xe9ae66,0xffd58d,0x9c4c3e]
  const section=(x,y,z)=>[x,y,z]
  // Deform all layers together. The offsets remain contiguous through time.
  function panel(g,n,m,at,color){
    const obj=sheet(g,n,m,at,color)
    layers.push({obj,base:obj.geometry.attributes.position.array.slice()})
    obj.frustumCulled=false
  }
  for(let j=0;j<8;j++){
    const height=.264
    const base=(j-4)*height
    const at=(x,u,z)=>section(x,base+height*u,z)
    const c=tones[j]
    for(const s of [-1,1]){
      for(const [x0,x1,g]of [[-3.061,-.805,arch],[-.805,.805,limb],[.805,2.457,basin],[2.457,3.061,beds]]){
        panel(g,32,2,(t,v)=>at(x0+t*(x1-x0),v,s*1.216),c)
        if(j===0||j===7)panel(g,32,5,(t,v)=>at(x0+t*(x1-x0),j?1:0,s*1.216*v),c)
      }
      panel(s<0?arch:beds,5,3,(t,v)=>at(s*3.061,t,(v-.5)*2.432),c)
    }
  }
  // Colored markers sit just above the fold hinges.
  const tracks=[]
  for(const [g,x,c] of [[arch,-1.531,0xffe2ac],[basin,1.531,0x9affee],[limb,0,0xffbd5c]]){
    const marker=group(g)
    tube(marker,[[0,0,-1.226],[0,0,1.226]],.033,c,9,8)
    oval(marker,[0,.016,1.225],.093,c,12)
    tracks.push({g:marker,x})
  }
  function update(t=0,id=''){
    const a=.867+.194*sin(1.241*t+.418)
    const compress=1-.11*a
    const y=x=>-a*sin(PI*x/3.062)
    for(const {obj,base}of layers){
      const attr=obj.geometry.attributes.position
      for(let i=0;i<base.length;i+=3){
        attr.array[i]=base[i]*compress
        attr.array[i+1]=base[i+1]+y(base[i])
      }
      attr.needsUpdate=true
      obj.geometry.computeVertexNormals()
      obj.geometry.computeBoundingSphere()
    }
    for(const {g,x} of tracks)g.position.set(x*compress,1.083+y(x),0)
    for(const g of [arch,basin,beds,limb]){
      const x=g===arch?-1.531:g===basin?1.531:g===limb?.171:2.769
      g.userData.anchor=[x*compress,y(x)+(g===beds?-.39:.537),1.206]
    }
  }
  const frames={anticline:[-1.385,.527,0,4.856,-.28,.193],syncline:[1.273,-.456,0,4.727,.261,.397],
    limb:[0,.031,0,4.376,.148,.175],beds:[1.847,-.072,.015,4.255,.852,.242]}
  const view=(id,aspect=1)=>camera(frames[id]||[.051,-.011,0,7.63/Math.min(1.264,Math.max(1,aspect)),.394,.343])
  update()
  return {root,targets,update,view}
}
