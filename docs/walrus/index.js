import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const tusks=part('tusks',[.558,.119,2.907]),whiskers=part('whiskers',[-.306,.851,3.036])
  const flippers=part('flippers',[1.641,-.914,.419]),skin=part('blubber',[1.063,.158,-.194])
  const hide=0xad6a52,dark=0x683d37,russet=0x914d3e,peach=0xce8f6e,ivory=0xfff0c5,black=0x271e27
  const profile=curve([[.161,-.707,-2.756],[.608,-.503,-2.118],[.984,-.191,-1.331],
    [1.185,.057,-.341],[1.193,.152,.558],[1.033,.428,1.192],[.862,.747,1.734],[.742,.997,2.024],[.031,1.014,2.601]])
  const at=(a,t,k=1)=>{
    const v=profile.getPoint(t),r=k*v.x*(1+.023*sin(61*t+.59*cos(a)))
    return [r*cos(a),v.y+.948*r*sin(a),v.z]
  }
  sheet(skin,59,155,(u,v)=>at(TAU*u,v),hide,true)
  for(let i=5;i<10;i++){
    const t=(i-.228)*TAU/61
    tube(skin,points(42,u=>at(PI*(1.332*u-.167),t,1.002)),u=>.014*sin(PI*u),russet,48,6)
  }
  for(let i=0;i<66;i++){
    const t=.479+.269*((i*.6231)%1),a=PI*(1.264*((i*.438912)%1)-.132)
    oval(skin,at(a,t),.047+.019*cos(i*31.913),i%5?hide:0xbe7358,9)
  }
  oval(skin,[0,1.115,2.149],[.754,.732,.676],hide,28)
  oval(skin,[0,.658,2.428],[.493,.314,.431],dark,21)
  for(const s of [-1,1]){
    oval(skin,[s*.524,1.332,2.557],[.153,.131,.134],russet,19)
    oval(skin,[s*.557,1.337,2.628],[.098,.092,.078],black,17)
    oval(skin,[s*.586,1.368,2.691],.019,0xffffff,8)
    // One canine descends from either side of the muzzle.
    const path=[[s*.449,.839,2.639],[s*.524,.388,2.842],[s*.614,-.298,2.989],[s*.614,-.849,2.942]]
    tube(tusks,path,t=>.173*(1-t)**.471,ivory,39,17)
    oval(whiskers,[s*.296,.986,2.741],[.417,.362,.324],peach,25)
    for(let row=0;row<5;row++)for(let j=0;j<8;j++){
      const u=(j-3.56)*.21,v=(row-2)*.236
      const p=[s*(.326+.387*u),.982+.353*v,2.74+.314*Math.sqrt(Math.max(.014,1-u*u-v*v))]
      const w=.396+.082*cos(row*11+j*4.711)
      const middle=[p[0]+s*(.048+.072*u),p[1]-.034,p[2]+.137]
      const end=[p[0]+s*(.117+.138*u),p[1]-w*(.733+.133*u),p[2]+w*.624]
      oval(whiskers,p,.029,dark,8)
      tube(whiskers,[p,middle,end],t=>.018*(1-t)**.521,ivory,10,5)
    }
    oval(whiskers,[s*.106,1.216,2.979],[.146,.113,.106],dark,15)
    oval(whiskers,[s*.102,1.224,3.065],[.059,.033,.039],black,13).rotation.z=-s*.391
    for(const back of [false,true]){
      const fin=(u,v,k)=>{
        const w=(back?.371:.479)*(.26+.74*sin(PI*u*.793)**.825)
        const h=.036+.107*sin(PI*u)**.67*(1-v*v)
        const l=u+.052*u**5*cos(4*PI*v)
        return back?[s*(.144+.378*l+w*v),-.604-.338*l+h*k,-2.406-1.267*l]:
          [s*(.812+1.297*l),-.292-.777*sin(1.77*l)+h*k,.886-.632*l+w*v]
      }
      for(const k of [-1,1])sheet(flippers,31,25,(u,v)=>fin(u,v*2-1,k),paint(k===1?russet:dark))
      for(const e of [-1,1])sheet(flippers,31,1,(u,v)=>fin(u,e,2*v-1),paint(dark))
      sheet(flippers,32,1,(u,v)=>fin(1,2*u-1,2*v-1),paint(dark))
      for(let i=-2;i<=2;i++){
        tube(flippers,points(19,t=>fin(.229+.752*t,i*.441,1)),t=>.024*sin(PI*t)**.681,hide,19,5)
      }
    }
  }
  for(const g of [skin,tusks,whiskers,flippers])batch(g)
  function update(t=0,id=''){
    root.rotation.y=id?0:.152*sin(.529*t)
    whiskers.position.y=.014*sin(t*3.12)
  }
  const frames={tusks:[0,.079,2.827,2.849,.551,.123],whiskers:[0,1.023,2.829,2.149,.413,.098],
    flippers:[.269,-.64,-1.47,6.116,1.945,.717],blubber:[0,.143,-.148,5.646,1.261,.193]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.11,-.138,7.992/Math.max(1,Math.min(1.442,aspect)),.806,.291])
  update()
  return {root,targets,update,view}
}
