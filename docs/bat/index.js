import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const fingers=part('digits',[2.138,.846,.043]),wings=part('membrane',[-1.939,.149,.169])
  const ears=part('ears',[.307,1.196,.369]),thumb=part('thumb',[-1.413,1.583,.083])
  const hide=0x974e5c,dark=0x47243c,fur=0x7c4539,tan=0xd48b56,pale=0xffcd99,black=0x1d1422
  const torso=group()
  oval(torso,[0,-.045,.027],[.486,1.119,.429],fur,32)
  oval(torso,[0,-.073,.244],[.405,.948,.241],tan,29)
  oval(torso,[0,.811,.199],[.434,.411,.409],fur,26)
  oval(torso,[0,.788,.521],[.253,.19,.203],0x8d5342,19)
  oval(torso,[0,.863,.651],[.13,.1,.089],dark,15)
  // A shared wrist starts four elongated digits. Matching pivots keep
  // the membrane, finger bones and thumb together during the wingbeat.
  const pivots=[]
  for(const s of [-1,1]){
    const wing=group(wings),hand=group(fingers),claw=group(thumb)
    for(const g of [wing,hand,claw])pivots.push([g,s])
    const flip=p=>[s*p[0],p[1],p[2]]
    const arm=[[.218,.611,.151],[.891,.211,.133],[1.463,1.261,.123]]
    const wrist=arm[2]
    const rays=[
      [wrist,[1.937,1.272,.194],[2.314,1.214,.178],[2.576,1.071,.141]],
      [wrist,[2.51,1.049,.141],[3.464,.789,.067],[4.19,.156,-.269]],
      [wrist,[2.31,.769,.167],[2.853,.114,.037],[3.091,-.77,-.043]],
      [wrist,[1.617,.43,.107],[1.732,-.347,.121],[1.582,-1.034,.052]],
      [wrist,[.891,.211,.133],[.713,-.484,.134],[.599,-1.248,.12]]
    ].map(path=>curve(path.map(flip)))
    for(let j=0;j<rays.length-1;j++){
      const panel=(u,v)=>{
        const p=rays[j].getPoint(u).lerp(rays[j+1].getPoint(u),v)
        p.y+=(j?.352:.036)*u**3*sin(PI*v)
        p.z+=.152*sin(PI*v)*sin(PI*u)
        return p.toArray()
      }
      sheet(wing,29,18,panel,j%2?hide:0xb06467)
      tube(wing,points(22,t=>panel(1,t)),.021,dark,23,6)
      for(let n=1;n<6;n++)tube(wing,points(15,t=>panel(t,n/6)),t=>.008*sin(PI*t),0xce8875,14,5)
    }
    for(let j=0;j<4;j++){
      tube(hand,rays[j],t=>.047*(1-.766*t),tan,31,8)
      for(const t of [.333,.667])oval(hand,rays[j].getPoint(t).toArray(),.05,tan,9)
    }
    tube(hand,arm.map(flip),.078,fur,24,10)
    tube(hand,rays[4],t=>.054-.014*t,fur,28,9)
    sheet(wing,25,13,(u,v)=>rays[4].getPoint(u).lerp(V(flip([0,.611-2.076*u,.131])),v).toArray(),hide)
    const a=flip([1.402,1.576,.169])
    tube(claw,[flip(wrist),a],t=>.071-.028*t,tan,9)
    tube(claw,[a,flip([1.366,1.727,.148]),flip([1.511,1.745,.172])],t=>.046*(1-t),pale,16)
    for(let i=-2;i<=2;i++){
      tube(wing,[flip([.599,-1.209,.121]),flip([.633+i*.032,-1.342,.15]),flip([.682+i*.028,-1.39,.086])],t=>.029*(1-t),tan,8,5)
    }
    const pinna=(u,v,d)=>{
      const r=.231*sin(PI*v)**.686
      return flip([.279+.297*v+r*(2*u-1),.889+.784*v,.213+.188*v+d-.151*sin(PI*u)*sin(PI*v)])
    }
    sheet(ears,16,25,(u,v)=>pinna(u,v,0),paint(0xe4927e))
    for(const k of [0,1])tube(ears,points(21,t=>pinna(k,t,0)),t=>.053*(1-.631*t),fur,19)
    tube(ears,[flip([.29,1.008,.24]),flip([.412,1.221,.297])],t=>.056*(1-t),tan,8)
    oval(torso,flip([.222,.942,.514]),.089,black,17)
    oval(torso,flip([.241,.961,.591]),.019,0xffffff,8)
    oval(torso,flip([.057,.884,.717]),.027,black,8)
    for(const g of [hand,claw,wing])batch(g)
  }
  for(const g of [ears,torso])batch(g)
  function update(t=0,id=''){
    for(const [g,s] of pivots)g.rotation.y=s*(id?.056:.359)*sin(t*2.697)
    for(const g of [wings,thumb,fingers]){
      const p=g===wings?[-1.939,.149,.169]:g===thumb?[-1.413,1.583,.083]:[2.138,.846,.043]
      g.userData.anchor=V(p).applyEuler(g.children[p[0]>0?1:0].rotation).toArray()
    }
  }
  const frames={digits:[2.197,.302,0,4.878,-.071,.167],membrane:[-2.173,.075,0,5.064,.21,.231],
    ears:[.072,1.091,.288,1.931,.357,.165],thumb:[-1.463,1.351,.067,1.248,-.274,.156]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,.093,.04,9.588/Math.max(1,Math.min(1.972,aspect)),.193,.318])
  update()
  return {root,targets,update,view}
}
