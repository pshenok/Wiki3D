import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,bar,bead,trim,annulus,circle,steel,light,brass,teal} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),oak=paint(0xa9512c,.09),walnut=paint(0x703720,.11),honey=paint(0xd9893d,.124)
  const treadle=group(root,[-1.2,-2.436,.691]),wheel=group(root,[-2.697,1.514,0]),flyer=group(root,[2.18,.648,.813])
  const R=1.958,r=R/5,X=-1.214,x=2.18,Y=.648
  const rim=group(wheel,null,X,Y,0),fork=group(flyer,null,x,Y,0),spool=group(flyer,null,x,Y,0)
  annulus(rim,walnut,R-.231,R-.04,.235)
  trim(rim,honey,R-.147,.047,0,0,.129)
  cyl(rim,oak,.323,.611)
  cyl(rim,brass,.173,1.294)
  circle(12,1,(_,__,a)=>{
    const spoke=group(rim);spoke.rotation.z=a
    cyl(spoke,honey,.052,1.692,.984,0,0,12,'x')
    cyl(spoke,oak,.099,.492,.599,0,0,12,'x',.057)
    for(const p of [.434,.826,1.513])bead(spoke,walnut,.101,p,0,0,10)
  })
  trim(wheel,light,R-.022,.028,X,Y,0,96)
  trim(flyer,light,r-.019,.028,x,Y,0,36)
  for(const s of [-1,1]){
    const c=(R-r)/(x-X),h=s*Math.sqrt(1-c*c)
    bar(wheel,light,.024,[X+R*c,Y+R*h,0],[x+r*c,Y+r*h,0])
  }
  box(root,walnut,5.419,.212,.864,.273,-1.531,-.358)
  for(const p of [-1.75,2.151]){
    for(const s of [-1,1])bar(root,oak,.11,[p,-1.553,-.358],[p+.232*Math.sign(p),-2.987,-.358+s*1.006])
  }
  for(const a of [X,x]){
    cyl(root,oak,.114,2.497,a,-.249,-.391,20,'y')
    for(const y of [-1.258,-.237,.671])bead(root,walnut,.193,a,y,-.391)
  }
  cyl(fork,walnut,r-.023,.25)
  cyl(fork,brass,.079,1.837,0,0,.314)
  for(const z of [.28,.91])cyl(spool,honey,.249,.054,0,0,z)
  for(let j=0;j<12;j++)cyl(spool,j%3?teal:light,.189+j*.002,.046,0,0,.333+j*.048,24)
  for(const s of [-1,1]){
    const path=[[0,0,1.139],[s*.322,0,1.1],[s*.417,0,.918],[s*.412,0,.274]]
    mesh(fork,oak,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v))),18,.054,8))
    for(let j=0;j<4;j++)bead(fork,brass,.043,s*.386,.054,.311+j*.172,10)
  }
  bar(fork,light,.018,[0,0,1.259],[.388,.055,.871])
  bar(fork,light,.018,[.388,.055,.871],[.171,.098,.84])
  const pedal=group(treadle,null,.636,-2.534,.691),crank=group(treadle,null,X,Y,.663)
  box(pedal,honey,2.006,.156,.544,-.926,0,0)
  cyl(root,brass,.085,1.476,.636,-2.534,.099)
  box(root,walnut,.17,1.087,.177,.636,-2.034,-.362)
  box(crank,brass,.379,.133,.129,.159,0,0)
  cyl(crank,steel,.082,.232,.311,0,0)
  const rod=cyl(treadle,oak,.057,1,0,0,.748,16,'y')
  function update(t=0){
    const a=1.336*t
    rim.rotation.z=crank.rotation.z=a
    fork.rotation.z=5*a
    spool.rotation.z=4.738*a
    const dx=X+.311*Math.cos(a)-pedal.position.x,dy=Y+.311*Math.sin(a)-pedal.position.y
    const d=Math.hypot(dx,dy),L=1.85,H=3.182
    const b=Math.atan2(dy,dx)+Math.acos((d*d+L*L-H*H)/(2*d*L))
    pedal.rotation.z=b-Math.PI
    const u=L*Math.cos(b),v=L*Math.sin(b)
    rod.position.set(pedal.position.x+(u+dx)/2,pedal.position.y+(v+dy)/2,.748)
    rod.scale.y=H
    rod.rotation.z=-Math.atan2(dx-u,dy-v)
    treadle.userData.anchor=[pedal.position.x+u,pedal.position.y+v,.748]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[-.307,-.23,0,7.342,.367,.207,1.063],
      treadle:[-.64,-1.128,.438,4.932,.376,.148],
      wheel:[-1.15,.608,0,4.858,.316,.242],
      flyer:[2.175,.643,.519,2.148,1.051,.25]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{treadle,wheel,flyer},update,view}
}
