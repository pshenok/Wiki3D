import {bar,box,tau,sin,cos,stone,ivory,trim,warm,bronze,dark,tile,slate,moss,round,ring,exhibit} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,3.52,0,3.62,7.81,0.71,0.24])
  const door=w.detail('door',[0,1.27,0.881],[0,1.37,0.48,2.91,2.487,0.147,0.159])
  const levels=w.detail('levels',[0.43,3.219,0.174],[0.401,3.214,0.04,3.23,3.27,1.29,0.22])
  const windows=w.detail('windows',[0.328,5.463,0.251],[0,5.81,0,2.91,2.93,0.46,0.29])
  round(w.root,moss,1.679,.22,0,-.097,0)
  for(let j=0;j<36;j++){
    const r=.969-.007*j,y=.086+.168*j,g=j<11?door:j<29?levels:windows
    for(let i=0;i<24;i++){
      if(i>=2&&i<=7&&j<29||j>=5&&j<=9&&(i===23||i===0)||j>=30&&j<=33&&(i%6===0||i%6===5))continue
      const a=tau*(i+.5)/24
      box(g,[stone,trim,ivory][(i*17+j*13)%3],r*.259,.161,.136,r*sin(a),y,r*cos(a)).rotation.y=a
    }
  }
  for(let i=0;i<6;i++){
    const y=.811+.868*i
    round(levels,dark,.882-.038*i,.054,0,y,0)
    if(i===5)break
    for(const q of [-1,1])bar(levels,warm,.022,[.109,y,.156*q],[.559,y+.872,.156*q])
    for(let j=1;j<5;j++)bar(levels,bronze,.024,[.109+j*.09,y+j*.174,-.156],[.109+j*.09,y+j*.174,.156])
  }
  round(windows,slate,.854,1.234,0,6.651,0,.019,36)
  for(let i=0;i<6;i++)ring(windows,tile,.849-i*.128,6.057+.185*i,.022)
  for(const s of [-1,1])box(door,ivory,.118,.89,.189,.304*s,1.248,.922)
  box(door,stone,.773,.154,.202,0,1.749,.927)
  return w
}
