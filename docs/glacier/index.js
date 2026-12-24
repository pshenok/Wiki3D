import * as T from '../lib/three.module.min.js'
const {sin,cos,max,min,abs,exp}=Math
const V=(...p)=>new T.Vector3(...p)
const shade=color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,flatShading:true,roughness:.93})
const bright=color=>new T.MeshBasicMaterial({color})
function add(g,geo,m,p=V()){
  const o=new T.Mesh(geo,m)
  o.position.copy(p);g.add(o)
  return o
}
const middle=z=>.33*sin(z*1.42)
const width=z=>1.07-.054*z+.084*cos(z*3)
const valley=z=>-.52-.19*z
function land(x,z){
  const offset=abs(x-middle(z))
  const rise=max(0,min(1.31,offset-.81))
  const peaks=.52+.66*(.5+.5*cos(3.615*z+1.3*x))+.97*exp(-1.2*(z+1.97)**2)
  const foothills=min(1,max(.08,(2.9-z)*.36))
  const rough=.12*sin(14*x+11*z)+.12*cos(20*z-9*x)+.097*sin(12*z+3*x)
  return valley(z)+rise*(.34+foothills*(1.31+peaks+rough)-max(0,offset-2.1)*.85)
}
function height(x,z){
  const u=(x-middle(z))/width(z)
  return valley(z)+.78+.34*(1.27-z)-.195*u*u+.05*sin(8*x+7*z)+.041*cos(13*z)
}
function sheet(group,colors,n,m,point,pick,skirt){
  const bins=colors.map(()=>[])
  const quad=(a,b,c,d,k)=>bins[k].push(...a,...b,...c,...c,...d,...a)
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=point(i/n,j/m),b=point((i+1)/n,j/m),c=point((i+1)/n,(j+1)/m),d=point(i/n,(j+1)/m)
    quad(a,b,c,d,pick(a,i,j))
    for(const [edge,p,q] of [[!i,d,a],[!j,a,b],[i===n-1,b,c],[j===m-1,c,d]]){
      if(!edge)continue
      const foot=([x,,z])=>[x,skirt(x,z),z]
      const a=foot(p),b=foot(q)
      quad(p,q,b,a,0)
    }
  }
  bins.forEach((values,i)=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(values,3))
    geo.computeVertexNormals()
    add(group,geo,shade(colors[i]))
  })
}
function terrain(g){
  sheet(g,[0x544840,0xa08e71,0x6d896d,0x736b65,0x9ca4ae,0xe7f5ff],55,64,(u,v)=>{
    const z=6.6*v-3.3,x=5.9*u-2.95
    return [x,land(x,z),z]
  },([x,y,z])=>y>2.18?5:y>1.59?4:y>.37?3:abs(x-middle(z))>1.12?2:1,()=>-1.35)
  add(g,new T.BoxGeometry(5.9,.207,6.6),shade(0x3e3535),V(0,-1.44,0))
}
function surface(g){
  sheet(g,[0x4aafd9,0x90d9f2,0xb9eaf9,0xe5fbff],25,47,(u,v)=>{
    const z=-3.29+4.57*v-.25*v**6*(2*u-1)**2
    const x=middle(z)+width(z)*(2*u-1)
    return [x,height(x,z),z]
  },([x,y,z])=>z< -1.8?3:y>.89?2:1,(x,z)=>valley(z)-.018)
}
export function create(){
  const root=new T.Group(),targets={},moving=[]
  function part(id,p){
    const o=targets[id]=new T.Group()
    o.userData.anchor=p;root.add(o)
    return o
  }
  const ice=part('ice',[-.16,2,-2.44]),cracks=part('crevasses',[.31,.84,-.15])
  const rocks=part('moraine',[-1.04,-.62,1.4]),water=part('meltwater',[.32,-.94,2.78])
  terrain(root)
  surface(ice)
  const gap=shade(0x115583)
  for(const [z,u,v] of [[-1.69,-.9,.16],[-1.19,-.38,.71],[-.71,-.57,.9],[-.33,-.88,.44],[.16,-.51,.96],[.47,-.94,.41],[.88,-.3,.86]]){
    const pts=[]
    for(let i=0;i<=17;i++){
      const a=u+(v-u)*i/17,b=z+.113*a*a+.028*sin(i*2.1),x=middle(b)+width(b)*a
      pts.push(V(x,height(x,b)+.008,b))
    }
    add(cracks,new T.TubeGeometry(new T.CatmullRomCurve3(pts),36,.037,5),gap)
  }
  let seed=316
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
  const boulder=new T.IcosahedronGeometry(1,0),tones=[0x836c51,0x665a50,0x9c8066,0xa6a0a1].map(shade)
  for(let i=0;i<285;i++){
    const a=-1.52+3.04*rand(),r=1.26+.39*rand()
    const x=.29+sin(a)*r,z=1.05+.75*r*cos(a),size=.048+.14*rand()
    if(abs(x-.25)<.286)continue
    const o=add(rocks,boulder,tones[i%4],V(x,land(x,z)+size*.44,z))
    o.scale.set(size,size*.89,size*.91)
    o.rotation.set(a,5*rand(),2*rand())
  }
  for(const sign of [-1,0,1]){
    const path=new T.CatmullRomCurve3(Array.from({length:32},(_,i)=>{
      const z=1.11+2.17*i/31
      const x=.329+.101*sin(z*5.03)+sign*max(0,z-2.04)*.51
      return V(x,land(x,z)+.003,z)
    }))
    add(water,new T.TubeGeometry(path,33,sign?.089:.136,9),shade(0x1e9fe3))
    for(let i=0;i<7;i++){
      const o=add(water,new T.SphereGeometry(.036,8,5),bright(0xa5fbff))
      moving.push(t=>{
        path.getPoint((i/7+t*.281)%1,o.position)
        o.position.y+=sign?.082:.131
      })
    }
  }
  for(const sign of [-1,1])for(let j=0;j<21;j++){
    const o=add(ice,boulder,tones[j%4])
    o.scale.set(.066,.041,.056)
    moving.push(t=>{
      const z=-3.22+4.24*((t*.03+j/21)%1),x=middle(z)+sign*(.76+.04*cos(j*2))*width(z)
      o.position.set(x,height(x,z)+.042,z)
    })
  }
  function update(t=0){for(const fn of moving)fn(t)}
  function view(id,aspect=1){
    const [x,y,z,w,yaw,pitch]=({ice:[0,1,-1.23,5.84,.13,.75],crevasses:[0,.89,-.04,3.88,-.23,1.07],moraine:[.05,-.328,1.57,4.73,.18,.67],meltwater:[.26,-.736,2.35,3.45,-.13,.98]})[id]||[0,1.23,0,10.67,-.516,.652]
    return {center:[x,y,z],span:w/min(1.09,max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets,update,view}
}
