import {exhibit,stone,ivory,trim,warm,bronze,dark,tile,slate,metal,group,box,round,ring,bar,tree,mesh,surface,sin,cos,PI} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,4.04,0,6.74,9.87,.55,.32])
  const eaves=w.detail('eaves',[1.56,3.08,1.56],[0,2.98,0,5.8,3.5,.55,.11])
  const spine=w.detail('pillar',[0,4.45,.14],[0,3.8,0,4.53,6.08,.16,.21])
  const rooms=w.detail('tiers',[-.84,1.09,.85],[0,2.34,0,4.93,4,.5,.15])
  const top=w.detail('spire',[0,7.54,.08],[0,7.55,0,2.75,2.65,.53,.15])
  box(w.root,slate,4.9,.19,4.9,0,-.216,0)
  box(w.root,stone,3.83,.27,3.83,0,.014,0)
  for(let i=0;i<4;i++)tree(w.root,(i%2?1:-1)*2.05,(i<2?-1:1)*1.96,.61+i*.074,-.12)
  round(spine,bronze,.145,6.81,0,3.49,0)
  const m=metal(0x265065);m.side=2
  for(let i=0;i<5;i++){
    const y=.18+i*1.24,r=1.31-i*.105
    const frame=group(rooms,null,0,y,0)
    box(frame,warm,2.2*r,.09,2.2*r,0,.045,0)
    for(let j=0;j<4;j++){
      const g=group(frame)
      g.rotation.y=j*PI/2
      for(const x of [-1,-.38,.38])round(g,warm,.077,1.06,r*x,.54,r,.077,10)
      if(j>0)box(g,ivory,1.94*r,.82,.05,0,.55,r-.038)
      box(g,dark,2.05*r,.113,.14,0,.893,r)
      for(let k=-4;k<=4;k++){
        box(g,trim,.088,.11,.47,k*r/4,.968,r+.15)
        box(g,warm,.094,.07,.52,k*r/4,1.047,r+.18)
      }
      const roof=group(eaves,null,0,y+.82,0)
      roof.rotation.y=j*PI/2
      const f=(u,v)=>{
        const a=2*u-1,b=1-v,size=(r+.65)*(i===4?b:.43+.57*b)
        return [a*size,(i===4?.97:.72)*v*v+.202*(a**4)*b+.135,size]
      }
      surface(roof,m,f,24,12)
      for(let k=0;k<=15;k++)for(let t=0;t<4;t++)bar(roof,k%15?tile:bronze,k%15?.019:.036,f(k/15,t/4),f(k/15,(t+1)/4),6)
      for(let k=0;k<12;k++)bar(roof,bronze,.027,f(k/12,0),f((k+1)/12,0),6)
    }
  }
  round(top,dark,.084,1.77,0,7.69,0,.017)
  for(let i=0;i<9;i++)round(top,bronze,.29-i*.018,.074,0,7+i*.136,0,.24-i*.018)
  round(top,bronze,.105,.38,0,8.45,0,.005)
  w.motion.push((t,id)=>{rooms.visible=id!=='pillar';eaves.visible=id!=='pillar'})
  return w
}
