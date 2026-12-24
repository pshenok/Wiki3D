import {T,model,group,ink,mesh,bead,tau} from '../lib/forms.js'
const {sin,cos,sqrt}=Math

export function create(){
  const {root,targets,part}=model()
  const star=part('dwarf'),shells=part('shells',[1.68,.1,.14]),halo=part('halo',[-1.56,1.95,.06])
  for(let j=0;j<6;j++)bead(star,ink(0xfffff6,j?.32/j:1),.157+.064*j,0,0,0,22)
  let seed=10673
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  // Scatter emissive grains near ellipsoids. Each cloud is a single geometry.
  function grains(parent,color,n,radii,size,scatter,alpha){
    const pos=[],ix=[]
    for(let j=0;j<n;j++){
      const a=tau*rand(),v=2*rand()-1,h=sqrt(1-v*v),k=j*4
      const d=1+(rand()-.5)*scatter+.029*sin(17*a+v*5)+.019*cos(11*v+5*a)
      const x=h*cos(a)*radii[0]*d,y=v*radii[1]*d,z=h*sin(a)*radii[2]*d
      const r=size*(.43+.94*rand())*Math.max(.074,1-.74*z*z/(radii[2]**2))
      pos.push(x-r,y-r,z-r,x+r,y+r,z-r,x-r,y+r,z+r,x+r,y-r,z+r)
      ix.push(k,k+1,k+2,k,k+1,k+3,k,k+2,k+3,k+1,k+2,k+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    const mat=ink(color,alpha)
    mat.blending=T.AdditiveBlending
    return mesh(parent,mat,geo)
  }
  const first=group(shells),second=group(shells)
  first.rotation.z=.654
  second.rotation.z=.18
  grains(first,0x44edff,2800,[1.41,.759,.924],.029,.157,.49)
  grains(first,0x2e73f3,1210,[1.74,1.021,.927],.039,.18,.31)
  grains(second,0x9a70ff,2900,[2.23,1.571,1.489],.024,.143,.38)
  grains(second,0xe551c6,2700,[2.357,1.75,1.511],.03,.118,.49)
  grains(second,0xff9947,1321,[2.47,1.81,1.66],.028,.131,.72)
  grains(halo,0x5889ff,3304,[2.823,2.823,2.823],.035,.053,.28)
  function update(t=0,id=''){
    halo.visible=!id||id==='halo'
    shells.visible=id!=='dwarf'
    const age=(t%23)/23
    shells.scale.setScalar(.938+.089*age)
    halo.scale.setScalar(.906+.157*age)
  }
  function view(id){
    if(id==='dwarf')return {center:[0,0,0],yaw:0,pitch:0,span:1.43}
    return {center:[0,0,0],yaw:id==='shells'?.35:0,pitch:id==='halo'?.63:.128,span:id==='shells'?5.87:6.71}
  }
  update()
  return {root,targets,update,view}
}
