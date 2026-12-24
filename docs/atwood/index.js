import {exhibit} from '../lib/exhibit.js'
import {bar,group,path,bead,tau} from '../lib/forms.js'
import {trim,cyl,brass,steel,teal} from '../gears/parts.js'
import {blue,ivory} from '../lib/kinetics.js'
const {sin,cos,PI,min}=Math
export const drop=t=>.5*t*t
export function create(){
  const w=exhibit([0,-.54,0,5.63,7.49,.48,.25])
  const drum=w.detail('wheel',[0,1.84,.46],[0,1.94,0,4.63,3.59,.56,.44])
  const string=w.detail('cord',[-1.31,.88,0],[0,.12,0,4.59,5.84,.36,.21])
  const masses=w.detail('pair',[1.31,-2,0],[0,-1.84,0,4.97,4.65,.19,.31])
  const r=1.32,cy=1.58
  const rotor=group(drum,null,0,cy,0)
  for(const z of [-.176,.176])trim(rotor,teal,r-.071,.124,0,0,z,56)
  for(let j=0;j<6;j++)bar(rotor,steel,.082,[0,0,0],[(r-.13)*cos(j*tau/6),(r-.13)*sin(j*tau/6),0])
  bead(rotor,brass,.126,r-.101,0,.278)
  cyl(drum,brass,.22,.733,0,cy,0)
  path(string,ivory,u=>[r*cos(PI*u),cy+r*sin(PI*u),0],.044)
  for(const s of [-1,1]){
    const x=r*s,rope=cyl(string,ivory,.044,1,x,0,0,14,'y')
    const g=group(masses)
    cyl(g,steel,.076,.94,0,-.45,0,16,'y')
    for(let i=0;i<(s>0?3:2);i++)cyl(g,s>0?brass:blue,.487,.307,0,-.256-.32*i,0,36,'y')
    w.motion.push(t=>{
      const d=drop(min(t%2.5,2.18))
      const y=-1.26+s*(1.19-d)
      rotor.rotation.z=-d/r
      g.position.set(x,y,0)
      rope.position.y=(cy+y)/2
      rope.scale.y=cy-y
      if(s>0)masses.userData.anchor=[x,y-.49,.42]
    })
  }
  return w
}
