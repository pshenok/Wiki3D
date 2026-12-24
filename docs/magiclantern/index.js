import {box,bead,group,PI,ivory,trim,warm,bronze,dark,tile,slate,water,round,poly,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.648,0,8.71,5.821,1.02,0.328])
  const lamp=w.detail('lamp',[0.012,1.466,-1.45],[-0.012,1.466,-1.45,3.797,3.488,1.461,0.212])
  const slide=w.detail('slide',[0.675,1.499,0.214],[0.675,1.499,0.214,4.937,3.119,0.315,0.274])
  const barrel=w.detail('barrel',[0,1.55,1.935],[0,1.55,1.935,3.79,3.18,0.763,0.282])
  box(w.root,dark,3.206,.251,5.729,0,-.11,-.229)
  box(lamp,slate,2.472,2.583,.132,0,1.28,-2.708)
  box(lamp,slate,.113,2.618,2.734,-1.175,1.31,-1.366)
  box(lamp,slate,2.43,2.61,.153,0,1.307,-.126)
  poly(lamp,slate,[[-1.281,0],[-.661,.69],[.661,.69],[1.281,0]],2.976,0,2.557,-1.443)
  round(lamp,slate,.491,.84,0,3.479,-1.384)
  round(lamp,dark,.621,.18,0,3.892,-1.384)
  round(lamp,bronze,.578,.379,0,.28,-1.494)
  round(lamp,trim,.246,.354,0,.592,-1.494)
  bead(lamp,warm,.343,0,1.306,-1.494).scale.y=1.55
  bead(lamp,bronze,.192,.212,1.212,-1.494).scale.y=1.784
  const pane=group(slide)
  box(pane,dark,5.711,1.996,.176,0,1.51,.11)
  for(const i of [-1,0,1]){
    box(pane,ivory,1.606,1.624,.207,1.836*i,1.529,.11)
    round(pane,[water,warm,slate][i+1],.507,.048,1.836*i,1.515,.221).rotation.x=PI/2
    bead(pane,bronze,.141,1.836*i+.334,1.803,.249)
  }
  for(const s of [-1,1])box(slide,bronze,4.152,.149,.284,0,1.534+s*.976,.136)
  const frame=group(barrel)
  box(barrel,dark,.186,1.001,.282,0,.52,1.467)
  for(const [z,r,d,m] of [[.501,.901,.358,bronze],[.921,.711,.694,slate],[1.512,.636,.85,trim],[1.901,.71,.167,bronze],[2.048,.589,.139,tile]]){
    round(frame,m,r,d,0,1.51,z).rotation.x=PI/2
  }
  const positions=[0,1,0,-1]
  w.interval=1.611
  w.motion.push(t=>{
    const x=1.836*positions[Math.floor(t/w.interval)%4]
    pane.position.x=x
    slide.userData.anchor=[x<0?-1.83:1.83,1.517,.221]
  })
  return w
}
