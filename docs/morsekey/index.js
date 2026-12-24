import {metal,bar,box,bead,group,tau,path,sin,cos,trim,bronze,dark,slate,round,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.021,0,8.697,5.42,0.489,0.427])
  const handle=w.detail('handle',[-2.358,1.559,0],[-2.358,1.559,0,3.238,3.163,0.594,0.422])
  const contacts=w.detail('contacts',[-1.316,0.661,0.112],[-1.316,0.661,0.112,2.39,2.18,-0.061,0.107])
  const spring=w.detail('spring',[1.237,1.223,0.096],[1.237,1.223,0.096,3.185,2.715,0.433,0.313])
  const steel=metal(0xaeccda),ebony=metal(0x162433)
  box(w.root,dark,7.244,.414,3.37,0,-.197,0)
  box(w.root,trim,6.977,.117,3.114,0,.041,0)
  round(w.root,bronze,1.182,.138,0,.175,0).scale.x=2.373
  for(const z of [-1,1]){
    round(contacts,slate,.275,.267,2.312,.342,.705*z)
    round(contacts,bronze,.143,.593,2.312,.667,.705*z)
    round(contacts,trim,.281,.137,2.312,.788,.705*z)
    box(spring,trim,.457,.962,.202,0,.719,.484*z)
    bead(spring,bronze,.249,0,1.19,.484*z)
  }
  bar(spring,steel,.146,[0,1.19,-.936],[0,1.19,.936])
  const beam=group(handle,null,0,1.19,0)
  box(beam,bronze,4.377,.247,.426,-.168,0,0)
  round(beam,ebony,.664,.211,-2.323,.227,0)
  round(beam,ebony,.397,.543,-2.323,.496,0,.611)
  round(beam,slate,.621,.12,-2.323,.786,0)
  round(contacts,ebony,.351,.163,-1.329,.308,0)
  round(contacts,steel,.228,.328,-1.329,.548,0)
  const pad=group(contacts,null,0,1.19,0)
  round(pad,steel,.212,.216,-1.329,-.224,0)
  round(spring,slate,.266,.225,1.275,.301,0)
  const coil=group(spring,null,1.275,.412,0)
  path(coil,steel,t=>[.224*cos(6*tau*t),t,.224*sin(6*tau*t)],.037,126)
  const signal=bead(contacts,ebony,.09,-1.329,.491,.215)
  const bright=metal(0xff8026)
  w.motion.push(t=>{
    const u=t%4
    const press=Math.min(1,Math.max(0,Math.min(u-.135,.779-u)*8,Math.min(u-1.275,2.929-u)*8))
    const a=.109*press
    beam.rotation.z=pad.rotation.z=a
    coil.scale.y=.662+1.275*sin(a)
    signal.material=press===1?bright:ebony
    handle.userData.anchor=[-2.323,1.911-2.323*sin(a),0]
  })
  return w
}
