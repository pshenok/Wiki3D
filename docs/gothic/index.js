import {exhibit,stone,ivory,trim,warm,bronze,dark,tile,slate,metal,box,bar,round,bead,mesh,path,group,sin,cos,tau,PI,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.14,0,9.21,8.64,.39,.31])
  const arch=w.detail('point',[.94,5.33,1.56],[0,4.99,1.55,4.2,3.56,.05,.16])
  const ribs=w.detail('ribs',[0,6.56,0],[0,5.44,0,5.89,4.24,.77,.64])
  const glass=w.detail('window',[-.35,3.27,-1.48],[0,3.08,-1.44,4.36,5.61,.033,.18])
  const butt=w.detail('buttress',[2.63,3.64,1.55],[2.7,3.5,.46,5.42,5.64,.35,.32])
  box(w.root,slate,7.93,.26,4.17,0,-.14,0)
  const colors=[0x378adb,0x234ca2,0xe04a43,0x1ed6c7,0xeab542].map(metal)
  for(const s of [-1,1])for(const z of [-1.53,1.53]){
    const x=1.59*s
    box(arch,stone,.4,4.35,.4,x,2.19,z)
    for(const dx of [-1,1])for(const dz of [-1,1])round(arch,ivory,.083,4.12,x+dx*.19,2.11,z+dz*.19)
    for(const y of [.3,3.97,4.23])box(arch,trim,.627,.133,.627,x,y,z)
    path(arch,stone,u=>[s*1.59*(1-u*u),4.24+2.21*u,z],.165,32)
    path(arch,ivory,u=>[x,4.24+2.21*u,Math.sign(z)*1.53*(1-u*u)],.151,32)
    path(ribs,trim,u=>[x*(1-u*u),4.24+2.33*u,z*(1-u*u)],.112,40)
    for(const n of [0,1])path(butt,n?stone:trim,u=>[s*(3.48-1.88*u*u),2.31+1.87*u+n*.296,z],.149,32)
    box(butt,stone,.47,3.23,.54,s*3.48,1.62,z)
    for(const y of [.3,2.61,3.2])box(butt,trim,.59,.113,.65,s*3.48,y,z)
    round(butt,ivory,.41,1.24,s*3.48,3.85,z,0,4).rotation.y=PI/4
  }
  bead(ribs,bronze,.23,0,6.57,0,20)
  for(let col=0;col<8;col++){
    const x=(col-3.5)*.31
    for(let j=0;j<9;j++)box(glass,colors[(3*col+j+Math.floor(j/3))%5],.287,.303,.059,x,.46+j*.326,-1.49)
    box(glass,slate,.027,3,.08,x+.158,1.83,-1.47)
  }
  for(let j=0;j<12;j++){
    const a=tau*j/12
    const gem=bead(glass,colors[j%5],.213,.72*sin(a),4.39+.72*cos(a),-1.51)
    gem.rotation.z=-a;gem.scale.y=2.25
    bar(glass,slate,.046,[0,4.39,-1.48],[1.19*sin(a+PI/12),4.39+1.19*cos(a+PI/12),-1.48])
  }
  for(const r of [1.22,.29])mesh(glass,ivory,new T.TorusGeometry(r,.081,8,48),0,4.39,-1.49)
  bead(glass,bronze,.228,0,4.39,-1.49,20)
  return w
}
