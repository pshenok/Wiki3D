import {scene,points,TAU} from '../lib/organics.js'
const {sin,cos,PI,min,max}=Math
const smooth=t=>{const s=min(1,max(0,t));return s*s*(3-2*s)}
// A bean seedling with epigeal germination. Time is compressed and a
// repeating sequence compares the emergence of the root and first leaves.
export function create(){
  const {root,targets,part,group,oval,tube,sheet,batch,show,camera}=scene()
  const coat=part('coat',[-1.27,-.65,.2])
  const cot=part('cotyledons',[-.92,1,.09])
  const radicle=part('root',[.11,-2,.18])
  const shoot=part('shoot',[.97,2.71,.08])
  const axis=t=>[.13*sin(5*t)-.13*t,-.29-3.35*t,-.19*sin(4*t)]
  tube(radicle,points(40,axis),t=>.018+.164*(1-t)**1.22,0xf1bf78,43,11)
  const laterals=group(radicle)
  for(let i=0;i<17;i++){
    const u=.146+.043*i
    const [x,y,z]=axis(u)
    const a=i*2.39996
    const length=1.86*(1-u)**.79
    const branch=t=>[x+cos(a)*t*length,y-t*(.60+.43*u)+.054*sin(8*t),z+sin(a)*length*t*.54]
    tube(laterals,points(19,branch),t=>.055*(1-t)+.009,0xffda84,17,6)
    for(const j of [.36,.52,.70,.79]){
      const [X,Y,Z]=branch(j)
      tube(laterals,[[X,Y,Z],[X+.075*sin(i+j*21),Y-.156,Z+.099*cos(i)],[X+.18*cos(i),Y-.297,Z+.14*sin(i)]],t=>.019*(1-t)+.003,0xffeeb0,5,5)
    }
  }
  batch(laterals)
  const lower=group(shoot,[0,-.31,0]),upper=group(shoot)
  tube(lower,[[0,0,0],[-.137,.376,.05],[-.032,.858,.02],[0,1.227,0]],t=>.148-.046*t,0x7ab543)
  tube(upper,[[0,0,0],[-.064,.37,.09],[.066,.85,.03],[0,1.25,.02]],t=>.111-.045*t,0x84c538)
  const halves=[]
  for(const side of [-1,1]){
    // The seed coat is shown as two widely separated fragments.
    const shell=group(coat)
    const lobe=group(cot)
    const bean=(t,a,f=1)=>{
      const w=f*sin(PI*t)**.68
      return [side*(.13+.112*sin(t*PI)+.371*w*cos(a)),1.77*t,.78*w*sin(a)]
    }
    sheet(shell,32,31,(u,v)=>bean(u,(v-.5)*PI,1.07),0x91391c)
    for(const k of [-1,1])tube(shell,points(24,t=>bean(t,k*PI/2,1.07)),.028,0xe39747,32)
    for(let i=0;i<36;i++){
      const u=.103+.791*((i*.618)%1)
      const a=1.46*sin(7*i)
      oval(shell,bean(u,a,1.07),.021+.024*cos(11*i)**2,i%2?0xdda261:0xc37242,6)
    }
    const beanCenter=oval(lobe,[side*.33,.88,0],[.288,.836,.704],0xb1cf49,28)
    beanCenter.rotation.z=-side*.037
    tube(lobe,[[0,.03,0],[side*.214,.22,0],[side*.32,.47,0]],.069,0x89bd2d,13)
    batch(shell)
    batch(lobe)
    const leaf=group(upper,[0,1.177,.042])
    const blade=(t,v)=>{
      const r=.739*sin(PI*t)**.72*(1+.18*sin(PI*t*2))
      const y=.928*t+.50*sin(t*PI*.91)-.36*r*v*v
      return [side*1.95*t,y+.09*r*v,.094*sin(4*t)+r*v]
    }
    sheet(leaf,31,12,(u,v)=>blade(u,v*2-1),side===1?0x44b03d:0x56bf43)
    tube(leaf,points(33,t=>blade(t,0)),t=>.045-.04*t,0xc4ed69,32,6)
    for(const sign of [-1,1])for(let i=1;i<=7;i++)
      tube(leaf,points(12,t=>blade(i*.101+.217*t,.933*sign*t)),t=>.016-.013*t,0x9ce356,11,5)
    leaf.rotation.x=side===1?.32:.28
    batch(leaf)
    halves.push({side,shell,lobe,leaf})
  }
  let framing=1
  function update(time=0,id=''){
    show(id)
    const t=id?5.2:time%8.2
    framing=smooth((t-.153)/3.69)
    const crack=smooth((t+.24)/2),lift=smooth((t-1.0)/2.2),open=smooth((t-1.56)/2.13)
    const sprout=smooth((t-2.10)/1.73),leafSize=smooth((t-2.54)/2.06)
    const height=-.31+.163+1.19*lift
    radicle.scale.y=.053+.947*smooth((t+.26)/3.6)
    radicle.position.y=-.29*(1-radicle.scale.y)
    radicle.scale.x=.24+.76*radicle.scale.y
    laterals.visible=t>1.10
    laterals.scale.x=laterals.scale.z=.077+.923*smooth((t-1.1)/2.12)
    lower.scale.y=(height+.31)/1.227
    upper.position.y=height
    upper.scale.setScalar(.06+.94*sprout)
    for(const {side,shell,lobe,leaf} of halves){
      shell.position.set(side*(-.115+.891*crack),-.17-.512*crack,0)
      shell.rotation.z=-side*(.002+1.808*crack)
      lobe.position.set(-side*.08*(1-open),height,0)
      lobe.rotation.z=-side*(.001+1.2*open)
      lobe.scale.setScalar(1-.195*leafSize)
      leaf.rotation.z=side*(.92-.93*leafSize)
      leaf.scale.setScalar(.06+.94*leafSize)
    }
    root.rotation.y=.09*sin(time*.46)
    coat.userData.anchor=[-1.58*crack-.51,-.01+cos(crack*PI),.38]
    cot.userData.anchor=[-.31-.551*open,height+1-.896*open,.53]
    shoot.userData.anchor=[.032+.84*leafSize,height+sprout*1.73,.124]
    radicle.userData.anchor=[.016,-.29-1.68*radicle.scale.y,.07]
  }
  const frame={
    coat:[0,-1.09,.02,5.96,-.38,-.28],cotyledons:[0,1.01,.02,4.76,-.49,.41],
    root:[0,-1.944,.03,4.63,-.29,.17],shoot:[.03,1.48,.05,5.67,-.31,.43]
  }
  function view(id,aspect=1){
    return camera(frame[id]||[0,.53-.56*framing,.03,(6.43+2.30*framing)/Math.min(1.32,Math.max(1,1/aspect)),-.349,.315])
  }
  update()
  return {root,targets,update,view}
}
