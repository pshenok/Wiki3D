import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const disc=part('disk',[.777,1.192,.676]),eyes=part('eyes',[-.51,1.292,.842])
  const wings=part('wings',[.893,-.491,.22]),talons=part('talons',[.368,-1.938,.292])
  const dark=0x452738,brown=0x714132,umber=0x995d39,tan=0xd79552,cream=0xffdfac,black=0x181829
  const torso=group()
  oval(torso,[0,-.403,-.123],[.926,1.479,.819],umber,35)
  oval(torso,[0,-.502,.161],[.789,1.217,.68],cream,32)
  for(let i=-5;i<=5;i++){
    for(let j=0;j<7;j++){
      const u=i*.153+.028*(j%2),v=-.733+.221*j
      const h=1-u*u-v*v
      if(h<.073)continue
      const x=.791*u,y=-.502+1.217*v,z=.164+.681*Math.sqrt(h)
      const chevron=points(9,t=>[x+.089*(2*t-1),y+.094*Math.abs(2*t-1),z-u*(2*t-1)*.071-v*.061*Math.abs(2*t-1)])
      tube(torso,chevron,t=>.034*sin(PI*t),umber,9,5)
    }
  }
  oval(disc,[0,1.193,-.039],[1.161,.916,.856],brown,34)
  // Radial feather rims curve around a pair of forward-facing eyes.
  for(const s of [-1,1]){
    const at=(a,r,z=0)=>[s*(.518+.526*r*cos(a)),1.204+.633*r*sin(a),.793-.214*r*r-.134*r*cos(a)+z]
    sheet(disc,66,16,(u,v)=>at(u*TAU,v),tan,true)
    for(let i=0;i<54;i++){
      const a=i*TAU/54
      const p=points(8,v=>at(a,.41+.581*v,.019))
      tube(disc,p,t=>.033*sin(PI*t)**.573,i%3?cream:0xc1783f,9,5)
    }
    for(const [r,c] of [[.976,dark],[.876,cream],[.613,umber]])rim(disc,a=>at(a,r,.035),.034,c,59)
    const x=s*.478,y=1.217
    oval(eyes,[x,y,.742],[.358,.357,.173],dark,28)
    oval(eyes,[x,y,.821],[.292,.297,.139],0xff9518,27)
    oval(eyes,[x,y,.856],[.231,.243,.148],0xffcb27,26)
    oval(eyes,[x,y,.907],[.184,.214,.122],0x0d0e1a,24)
    oval(eyes,[x-.052,y+.079,1.012],.046,0xfaffff,11)
    oval(eyes,[x+.083,y+.024,1.021],.014,0xfaffff,8)
    tube(disc,[[0,1.477,.849],[s*.463,1.652,.829],[s*.899,1.802,.623],[s*1.056,1.972,.275]],t=>.117*(1-t*.926),cream,25)
    for(let j=0;j<5;j++){
      tube(disc,[[s*.514,1.734,.265],[s*.871,1.93-j*.056,.237],[s*(1.167-j*.042),2.451-j*.117,.071]],
        t=>.133*(1-t),j%2?umber:dark,15,8)
    }
    oval(wings,[s*.754,-.311,-.193],[.381,1.186,.621],brown,24).rotation.x=.344
    for(let j=0;j<8;j++){
      const k=(j-3.5)/3.5
      const feather=oval(wings,[s*(.913-.151*k*k),-.746,.392*k-.327],[.121,.989-.153*k,.138],j%2?dark:umber,15)
      feather.rotation.x=.486
      feather.rotation.z=-.041*s
    }
    for(let j=0;j<6;j++)for(let i=0;i<3;i++){
      const k=(j-2.5)/2.5
      const p=[s*(1.091-.173*k*k-.013*i),.389-.283*i,.464*k-.163*i+.046]
      oval(wings,p,[.104,.278,.136],(i+j)%2?tan:umber,14).rotation.x=.46
      oval(wings,[p[0]+s*.074,p[1]-.074,p[2]],[.041,.05,.034],cream,8)
    }
    oval(talons,[s*.412,-1.606,-.017],[.241,.403,.255],tan,17)
    for(const j of [-1,0,1]){
      const x=s*.395+j*.143
      tube(talons,[[s*.396,-1.748,-.011],[x,-1.903,.247],[x,-2.058,.33]],t=>.081-.032*t,0xe29c44,15)
      tube(talons,[[x,-2.054,.329],[x,-2.153,.315],[x,-2.26,.216]],t=>.062*(1-t),black,11)
    }
  }
  oval(disc,[0,1.493,.848],[.121,.099,.119],cream,12)
  tube(disc,[[0,1.261,.836],[0,1.076,1.036],[0,.786,.914]],t=>.152*(1-t)**.733,black,21,14)
  tube(torso,[[-1.659,-2.23,-.103],[-.045,-2.146,0],[1.749,-2.23,.08]],t=>.301-.084*t,brown,22,17)
  for(const s of [-1,1])oval(torso,[s*1.681,-2.226,s*.089],[.041,.201,.199],tan,15)
  for(const g of [torso,disc,eyes,wings,talons])batch(g)
  function update(t=0,id=''){
    for(const g of [disc,eyes])g.rotation.y=id?0:.373*sin(t*.911)
  }
  const frames={disk:[0,1.314,.524,2.969,.134,.202],eyes:[-.17,1.242,.731,2.013,.289,.113],
    wings:[.817,-.362,-.327,3.362,1.221,.139],talons:[0,-1.97,.162,2.082,.3,-.104]}
  const view=id=>camera(frames[id]||[0,-.012,.057,5.919,.406,.122])
  update()
  return {root,targets,update,view}
}
