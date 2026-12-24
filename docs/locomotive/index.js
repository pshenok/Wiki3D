import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,bar,bead,annulus,circle,steel,dark,charcoal,brass,copper,tau} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),green=paint(0x167054),rim=paint(0x9baaba),red=paint(0xe5442e)
  const boiler=group(root,[-1.576,2.46,.559]),cylinders=group(root,[-3.32,.318,1.068])
  const rods=group(root,[1.871,.011,1.096]),wheels=group(root,[2.86,.62,.916])
  const R=.841,P=.361,L=3.036,axles=[-.859,.974,2.807]
  box(root,charcoal,8.28,.385,1.342,0,.731,0)
  box(root,dark,8.29,.137,2.144,0,.995,0)
  box(root,red,8.331,.053,2.152,0,1.041,0)
  for(const s of [-1,1]){
    box(root,red,.158,.588,2.247,4.161*s,.768,0)
    for(const z of [-.738,.738]){
      cyl(root,dark,.109,.341,4.344*s,.699,z,24,'x')
      cyl(root,steel,.175,.091,4.518*s,.699,z,24,'x')
    }
  }
  cyl(boiler,green,.804,4.934,-.451,1.871,0,52,'x')
  for(let x=-2.846;x<2;x+=1.046)cyl(boiler,brass,.823,.08,x,1.871,0,52,'x')
  cyl(boiler,charcoal,.826,1.011,-3.405,1.871,0,48,'x')
  cyl(boiler,steel,.784,.072,-3.947,1.871,0,48,'x')
  cyl(boiler,dark,.724,.088,-3.998,1.871,0,48,'x')
  for(let i=0;i<12;i++)cyl(boiler,steel,.046,.05,-4.058,1.871+.628*Math.sin(i*tau/12),.628*Math.cos(i*tau/12),6,'x')
  cyl(boiler,brass,.146,.196,-4.053,1.871,0,18,'x')
  cyl(boiler,charcoal,.308,.928,-3.422,3.056,0,40,'y',.397)
  cyl(boiler,brass,.435,.117,-3.422,3.515,0,40,'y')
  cyl(boiler,charcoal,.38,.114,-3.422,3.622,0,40,'y')
  cyl(boiler,brass,.399,.391,-.689,2.744,0,40,'y')
  bead(boiler,brass,.394,-.689,2.924,0,32).scale.y=.753
  cyl(boiler,green,.384,.513,1.237,2.79,0,32,'y')
  cyl(boiler,brass,.392,.075,1.237,3.049,0,32,'y')
  for(const z of [-1,1]){
    bar(boiler,copper,.043,[-3.21,2.186,z*.789],[1.849,2.186,z*.789])
    for(let i=0;i<4;i++)bar(boiler,brass,.029,[-2.841+1.037*i,2.186,z*.734],[-2.841+1.037*i,2.186,z*.789])
  }
  box(root,green,2.192,1.143,2.038,2.875,1.608,0)
  box(root,green,2.253,.151,2.113,2.875,3.51,0)
  box(root,dark,2.474,.201,2.378,2.875,3.667,0)
  box(root,brass,2.425,.04,2.327,2.875,3.551,0)
  const motion=[]
  for(const s of [-1,1]){
    box(root,green,.139,1.344,2.036,2.875+s*1.031,2.811,0)
    for(const x of [1.89,2.459,3.928])box(root,green,.154,1.428,.117,x,2.81,s*.96)
    box(root,brass,2.174,.071,.103,2.875,2.183,s*1.015)
    box(root,dark,.234,.122,.989,3.707,2.3,s*.521)
    cyl(root,steel,.118,.794,3.707,1.958,s*.527,12,'y')
    cyl(cylinders,dark,.289,.989,-3.346,.006,s*1.062,32,'x')
    for(const x of [-3.768,-2.925])cyl(cylinders,steel,.307,.079,x,.006,s*1.062,32,'x')
    box(cylinders,green,.904,.171,.431,-3.346,.314,s*1.062)
    for(const h of [-.177,.177])bar(cylinders,steel,.03,[-2.901,h,s*1.062],[-1.484,h,s*1.062])
    const slide=group(cylinders,null,0,0,s*1.062)
    box(slide,brass,.203,.308,.215,0,0,0)
    cyl(slide,steel,.083,1.364,-.688,0,0,18,'x')
    const coupling=group(rods,null,0,0,s*.992),link=group(rods,null,0,0,s*1.161)
    box(coupling,red,3.666,.149,.144,.974,0,0)
    box(link,steel,L,.132,.121,L/2,0,0)
    for(const x of [0,L])cyl(link,brass,.136,.142,x,0,0)
    function wheel(x,r){
      const g=group(wheels,null,x,r-R,.808*s)
      annulus(g,rim,.864*r,r,.178)
      annulus(g,red,.752*r,.871*r,.179)
      circle(12,.442*r,(u,v,a)=>box(g,red,r*.719,r*.094,.129,u,v,0).rotation.z=a)
      cyl(g,dark,.249*r,.213)
      cyl(g,brass,.166*r,.281)
      return g
    }
    const big=axles.map(x=>{
      const g=wheel(x,R)
      cyl(coupling,brass,.147,.152,x,0,0)
      cyl(coupling,dark,.091,.273,x,0,0,6)
      return g
    })
    const small=wheel(-2.755,.464)
    motion.push(a=>{
      const phase=a+s*tau/8,dx=P*Math.cos(phase),dy=P*Math.sin(phase)
      big.forEach(g=>g.rotation.z=phase)
      small.rotation.z=a*R/.464
      coupling.position.x=dx;coupling.position.y=dy
      slide.position.x=link.position.x=.974+dx-Math.sqrt(L*L-dy*dy)
      link.rotation.z=Math.asin(dy/L)
      if(s>0)rods.userData.anchor=[1.941+dx,dy,1.073]
    })
  }
  function update(t=0){for(const apply of motion)apply(t*1.54)}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,1.395,0,10.821,-.571,.227,1.68],
      boiler:[-1.101,2.218,0,7.918,-.489,.336,1.427],
      cylinders:[-3.017,.142,1.011,3.738,-.488,.041],
      rods:[.401,.032,.932,6.405,-.153,.078,1.938],
      wheels:[1.255,-.049,.779,5.983,.351,-.059,1.746]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{boiler,cylinders,rods,wheels},update,view}
}
