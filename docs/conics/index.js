import {T,collection,path,bar,bead,ink,mesh,frosted,sky,mint,gold,coral,tau} from '../lib/forms.js'
const {sin,cos,sqrt,cosh,sinh,atan}=Math
export function create(){
  return collection([['circle',gold],['ellipse',mint],['parabola',coral],['hyperbola',sky]],(p,color)=>{
    // The cone surface satisfies x² + z² = (0.75 y)².
    const r=.75
    const both=color===sky,high=both?1.3:2.12,dy=both?0:-1.06
    const cone=frosted(0x5d9ac9,.19),wire=ink(0x779dc9,.46)
    const tip=new T.Group()
    p.add(tip)
    tip.position.y=dy
    for(const sign of both?[-1,1]:[1]){
      mesh(tip,cone,new T.ConeGeometry(r*high,high,64,1,true),0,sign*high/2).rotation.z=sign>0?Math.PI:0
      path(tip,wire,u=>[r*high*cos(u*tau),sign*high,r*high*sin(u*tau)],.009,64,true)
      for(let i=0;i<12;i++)bar(tip,wire,.006,[0,0,0],[r*high*cos(i*tau/12),sign*high,r*high*sin(i*tau/12)],5)
    }
    const slope=color===gold?0:color===mint?.55:1/r
    const intercept=color===coral?.57:1.12
    const plane=frosted(color,.21)
    const band=ink(color),curves=[]
    let plate
    if(both){
      const d=.38, tMax=Math.acosh(high*r/d)
      plate=mesh(tip,plane,new T.PlaneGeometry(2.38,2.76),d,0,0)
      plate.rotation.y=Math.PI/2
      for(const sign of [-1,1])curves.push(u=>[d,sign*d*cosh((u*2-1)*tMax)/r,d*sinh((u*2-1)*tMax)])
    }else if(color===coral){
      // Plane y = x/r + b. The intersection obeys z² = 2rbx + (rb)².
      const b=intercept,limit=sqrt(2*r*r*b*high-r*r*b*b)
      plate=mesh(tip,plane,new T.PlaneGeometry(2.64,2.72),r*(1.1-b),1.1,0)
      plate.rotation.order='ZXY'
      plate.rotation.set(-Math.PI/2,0,atan(1/r))
      curves.push(u=>{const z=(2*u-1)*limit,x=(z*z-(r*b)**2)/(2*r*b);return [x,b+x/r,z]})
    }else{
      plate=mesh(tip,plane,new T.PlaneGeometry(3.05,2.6),0,intercept,0)
      plate.rotation.order='ZXY'
      plate.rotation.set(-Math.PI/2,0,atan(slope))
      curves.push(u=>{const t=tau*u,y=intercept/(1-r*slope*cos(t));return [r*y*cos(t),y,r*y*sin(t)]})
    }
    for(const f of curves)path(tip,band,f,.034,110)
    const dot=bead(tip,ink(0xffffff),.065)
    p.rotation.set(.41,both?-.83:.60,0)
    return time=>{dot.position.fromArray(curves[0]((time*.14+.27)%1));p.rotation.y=(both?-.83:.60)+.19*sin(time*.4)}
  },3.55)
}
