import {T,surface,bar,tau,collection,metal} from '../lib/forms.js'
import {steel,dark,brass,cyl,trim,teal} from '../gears/parts.js'
import {blue,ivory} from '../lib/kinetics.js'
const {PI,sin,cos}=Math
export const level=(r,wet)=>.216*(wet?1:-1)/r
export function create(){
  return collection([['broad',.46,true],['narrow',.231,true],['repel',.326,false]],(g,r,wet)=>{
    const m=wet?blue:steel,y=level(r,wet)
    cyl(g,dark,1,.125,0,-1.28,0,44,'y')
    cyl(g,m,r,y+1.21,0,(y-1.21)/2,0,44,'y')
    for(const h of [-1.17,1.33])trim(g,ivory,r+.043,.048,0,h,0).rotation.x=PI/2
    for(let i=0;i<6;i++){
      const x=(r+.04)*cos(i*tau/6),z=(r+.04)*sin(i*tau/6)
      bar(g,ivory,.018,[x,-1.16,z],[x,1.29,z])
    }
    const mat=metal(wet?0x32d8ee:0xb3c3db)
    mat.side=T.DoubleSide
    surface(g,mat,(u,v)=>[r*v*cos(u*tau),y+.19*(wet?v*v:1-v*v),r*v*sin(u*tau)],44,14)
    const bath=metal(wet?0x176aab:0x909bad)
    bath.side=T.DoubleSide
    surface(g,bath,(u,v)=>{const d=r+.075+v*(.94-r);return [d*cos(u*tau),0,d*sin(u*tau)]},56,1)
    for(let j=0;j<12;j++)bar(g,teal,.029,[cos(j*tau/12),-1.22,sin(j*tau/12)],[cos(j*tau/12),0,sin(j*tau/12)])
    trim(g,brass,1,.034).rotation.x=PI/2
    return t=>g.rotation.set(.36+.24*cos(t),.31,0)
  },3.5)
}
