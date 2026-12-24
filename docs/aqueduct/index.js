import {exhibit,stone,ivory,trim,slate,water,metal,box,poly,bar,bead,tree,sin,cos,PI} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,2.29,0,10.95,6.15,.34,.27])
  const piers=w.detail('piers',[-1.51,1,.5],[-1.51,1.05,0,3.72,3.24,.56,.27])
  const arches=w.detail('arches',[1.28,3.26,.36],[1.3,3.24,0,4.93,3.62,.22,.14])
  const channel=w.detail('channel',[0,4.83,0],[0,4.65,0,5.4,2.62,-.64,.57])
  box(w.root,slate,10.24,.22,2.89,0,-.21,0)
  box(w.root,water,10.21,.13,2.84,0,-.055,0)
  for(const s of [-1,1]){
    box(w.root,trim,1.1,.44,2.82,s*4.55,.09,0)
    for(let i=0;i<3;i++)tree(w.root,s*(4.52+i*.22),1-i,.53+.13*i,.31)
  }
  // A repeated excerpt of three arcades, with the gaps left open.
  function arcade(count,level,height,d){
    const pitch=9/count,r=pitch*.409, spring=level+height-r-.21*pitch/3
    for(let i=0;i<=count;i++){
      const x=-4.5+i*pitch,p=level?arches:piers,wd=pitch-2*r
      box(p,stone,wd,spring-level,d,x,(spring+level)/2,0)
      box(p,trim,wd+.09,.1,d+.1,x,spring-.054,0)
      if(!level)for(let j=0;j<5;j++)box(p,trim,wd+.03,.041,d+.01,x,(j+.1)*spring/5,0)
      if(i===count)break
      const cx=x+pitch/2
      const profile=[[-pitch/2,0],[-pitch/2,level+height-spring],[pitch/2,level+height-spring],[pitch/2,0]]
      for(let j=0;j<=24;j++)profile.push([r*cos(PI*j/24),r*sin(PI*j/24)])
      poly(arches,stone,profile,d,cx,spring,0)
      for(let j=0;j<13;j++){
        const a=PI*(j+.03)/13,b=PI*(j+.97)/13,R=r*1.123
        poly(arches,j%2?trim:ivory,[[r*cos(a),r*sin(a)],[R*cos(a),R*sin(a)],[R*cos(b),R*sin(b)],[r*cos(b),r*sin(b)]],d+.041,cx,spring,0)
      }
    }
    box(arches,trim,9+pitch*.2,.084,d+.07,0,level+height,0)
  }
  arcade(3,0,2.34,.98);arcade(4,2.36,1.59,.77);arcade(12,3.97,.66,.56)
  for(const z of [-.265,.265])box(channel,ivory,9.44,.245,.1,0,4.765,z)
  box(channel,water,9.42,.095,.43,0,4.758,0)
  for(let j=0;j<15;j++){
    const glint=bead(channel,ivory,.035,0,4.806,.1*sin(3*j),8)
    w.motion.push(t=>glint.position.x=9.2*((t*.11+j/15)%1-.5))
  }
  return w
}
