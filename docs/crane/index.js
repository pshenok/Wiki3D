// Trolley-jib tower crane. The rotating assembly and its hook are separate
// from the stationary mast. Loads follow the trolley without pendulum sway.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,trim,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const gold=paint(0xffb31e,.28,.41),yellow=paint(0xffd04c,.32,.35)
const red=paint(0xe54723,.31,.34),blue=paint(0x197fba,.39,.33)
const clear=paint(0x28516b,.66,.19),stone=paint(0x8c9ba6,.14,.77)
const sides=[-1,1],H=6.79,start=-2.11,reach=7.98

function tower(m){
  box(m,stone,3.347,.382,3.347,0,-.065,0)
  box(m,steel,2.87,.101,2.87,0,.157,0)
  box(m,dark,1.75,.331,1.75,0,.303,0)
  for(const x of sides)for(const z of sides){
    box(m,gold,.107,H-.243,.107,.482*x,H/2,.482*z)
    bar(m,yellow,.088,[x*1.158,.32,z*1.158],[.478*x,1.267,.478*z])
    box(m,dark,.337,.171,.337,1.145*x,.268,1.145*z)
    cyl(m,brass,.081,.244,1.134*x,.344,1.134*z,6,'y')
    box(m,red,.151,.31,.151,.483*x,.591,.483*z)
  }
  for(let i=0;i<=7;i++){
    const y=.62+i*.754
    for(const s of sides){
      box(m,gold,.989,.061,.068,0,y,s*.479)
      box(m,gold,.068,.061,.989,s*.479,y,0)
      const d=(i%2===0?1:-1)*s*.479
      bar(m,yellow,.046,[d,y,.479*s],[-d,y+.754,.479*s],7)
      bar(m,yellow,.046,[s*.479,y,d],[s*.479,y+.754,-d],7)
    }
  }
  for(const s of sides)box(m,light,.034,5.851,.033,s*.15,3.386,-.151)
  for(let i=0;i<22;i++)box(m,light,.335,.025,.036,0,.652+i*.25,-.151)
  cyl(m,red,.836,.229,0,H-.188,0,32,'y')
  cyl(m,dark,.767,.154,0,H-.077,0,32,'y')
}

function arm(g){
  cyl(g,gold,.801,.193,0,.071,0,32,'y')
  box(g,red,1.512,.206,1.641,0,.204,0)
  const n=14,p=reach/n
  for(const s of sides){
    box(g,gold,reach,.108,.097,reach/2,.33,.363*s)
    box(g,dark,reach,.035,.084,reach/2,.263,.355*s)
    for(let i=0;i<n;i++)for(const q of [0,1]){
      const m=i===n-1?red:yellow
      bar(g,m,.037,[(i+q)*p,.336,.361*s],[(i+.5)*p,.858,0],6)
      if(q===0&&s>0)box(g,gold,.058,.069,.775,i*p,.332,0)
    }
    const top=[0,2.609,.15*s]
    for(const q of sides)bar(g,yellow,.053,[.495*q,.31,.376*s],top,7)
    for(const x of [-3.13,3.869,7.058])bar(g,steel,.026,[x,x<0?.33:.864,0],top,8)
  }
  box(g,gold,reach,.089,.087,reach*.50,.857,0)
  box(g,red,.205,.711,.851,reach-.075,.536,0)
  box(g,red,.293,.159,.445,0,2.596,0)
  cyl(g,light,.055,.169,0,2.735,0,10,'y')
  // Operator cab and glazing.
  box(g,gold,1.125,.194,.898,.269,.381,.871)
  box(g,clear,1.046,.811,.816,.259,.869,.863)
  box(g,light,1.158,.087,.914,.263,1.289,.877)
  for(const s of sides)box(g,gold,.073,.811,.866,.263+.483*s,.869,.869)
  box(g,light,1.098,.063,.857,.273,.636,.869)
}

function rear(g){
  box(g,gold,3.227,.221,1.148,-1.68,.194,0)
  for(const s of sides){
    bar(g,light,.026,[-3.268,.704,s*.568],[-.45,.704,s*.568])
    for(let i=0;i<=5;i++)bar(g,light,.022,[-3.268+i*.563,.29,s*.568],[-3.268+i*.563,.707,s*.568])
  }
  for(let i=0;i<4;i++){
    const x=-3.168+i*.249
    box(g,stone,.223,1.136,1.025,x,-.032,0)
    box(g,red,.226,.099,1.053,x,-.482,0)
  }
  cyl(g,dark,.29,.865,-1.592,.592,0)
  for(const s of sides)cyl(g,red,.311,.061,-1.592,.592,s*.415,22)
  for(let i=0;i<9;i++)cyl(g,steel,.299,.048,-1.592,.592,(i-4)*.078,24)
}
function assembly(g){
  box(g,dark,.633,.463,.249,0,0,0)
  box(g,gold,.586,.33,.271,0,.041,0)
  for(let i=-1;i<=1;i++)box(g,charcoal,.084,.357,.281,i*.164,.046,0).rotation.z=-.463
  cyl(g,steel,.068,.264,0,-.31,0,12,'y')
  const hook=mesh(g,dark,new T.TorusGeometry(.162,.048,9,30,4.64),.019,-.567,0)
  hook.rotation.z=1.58
  for(const s of sides)for(const d of sides)bar(g,steel,.019,[.018,-.711,0],[s*.812,-1.239,d*.332],8)
  box(g,blue,2.104,.836,.993,0,-1.68,0)
  for(const s of sides){
    box(g,clear,2.194,.094,1.084,0,-1.675+.416*s,0)
    for(let i=0;i<13;i++)box(g,teal,.047,.783,.043,(i-6)*.156,-1.684,.503*s)
    box(g,blue,.064,.779,1.031,1.069*s,-1.67,0)
    for(const d of sides)box(g,brass,.092,.073,1.099,s*1.043,-1.675+.416*d,0)
  }
}

export function create(){
  const root=new T.Group(),mast=group(root,[-.483,3.026,.49],start)
  tower(mast)
  const boom=group(root,null,start,H)
  const jib=group(boom,[3.239,.844,0]),counterweight=group(boom,[-2.89,-.044,.527])
  arm(jib)
  rear(counterweight)
  const trolley=group(boom,[0,.117,.481])
  const hook=group(boom,[0,.062,.126])
  assembly(hook)
  box(trolley,red,.838,.188,.971,0,.047,0)
  for(const s of sides)for(const d of sides){
    cyl(trolley,ink,.133,.095,s*.27,.194,d*.445,18)
    cyl(trolley,steel,.079,.128,s*.27,.194,d*.445,12)
  }
  const lines=sides.map(s=>cyl(trolley,steel,.019,1,s*.209,0,0,8,'y'))
  function update(t=0){
    boom.rotation.y=.381*Math.sin(.334*t+.18)
    trolley.position.x=hook.position.x=4.923+1.826*Math.sin(.562*t+.19)
    const drop=3.108+.719*Math.cos(.623*t+.48)
    hook.position.y=-drop
    for(const k of lines){k.scale.y=drop-.162;k.position.y=-drop/2+.061}
  }
  function view(id,aspect=1){
    const yaw=boom.rotation.y
    const follow=(x,y,span,turn,pitch)=>({center:[start+x*Math.cos(yaw),H+y,-x*Math.sin(yaw)],span,yaw:yaw+turn,pitch})
    if(id==='hook')return follow(hook.position.x,hook.position.y-.882,3.946,.383,.29)
    if(id==='trolley')return follow(trolley.position.x,.133,2.87,-.433,-.215)
    if(id==='jib')return follow(3.987,.902,7.021,-.875,.356)
    if(id==='counterweight')return follow(-2.519,.059,3.911,-.585,.292)
    if(id==='mast')return {center:[start,3.51,0],span:8.652,yaw:-.61,pitch:.283}
    return {center:[0,4.441,0],span:Math.max(11.702,13.362/Math.max(1,aspect)),yaw:-.451,pitch:.245}
  }
  update()
  return {root,targets:{mast,jib,counterweight,trolley,hook},update,view}
}
const ink=paint(0x172534)
