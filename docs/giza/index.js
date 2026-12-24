import {exhibit,stone,ivory,trim,dark,bronze,slate,water,metal,mesh,box,poly,bar,T} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,1.77,-.96,9.8,6.76,.36,.34])
  const skin=w.detail('casing',[-2.33,1.32,-.05],[0,2,-1.88,9.45,6.54,-2.8,.29])
  const gallery=w.detail('gallery',[1.35,1.06,.041],[1.3,1,.1,4.23,2.65,.14,.21])
  const chamber=w.detail('king',[-.13,1.6,.081],[-.2,1.73,0,2.3,1.77,-.23,.29])
  const deep=w.detail('underground',[0,-.65,.105],[0,-.36,0,4.85,2.29,.1,.17])
  box(w.root,trim,8.43,1,2.17,0,-.53,-.99)
  box(w.root,stone,8.44,.12,4.24,0,-.04,-2.1)
  for(let j=0;j<35;j++){
    const r=3.96*(1-(j+.52)/35)
    box(skin,[stone,ivory,stone,trim][j%4],2*r,.144,r,0,.145*(j+.5),-r/2)
  }
  const coords=[-4,0,0,0,5.09,0,-4,0,-4,0,5.09,0,4,0,-4,-4,0,-4,4,0,0,4,0,-4,0,5.09,0]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.computeVertexNormals()
  const mat=metal(0xffedc3);mat.side=T.DoubleSide
  mesh(skin,mat,geo)
  // Superimpose a schematic longitudinal section on the masonry.
  const line=(g,m,x,y,a,b,r=.058)=>bar(g,m,r,[x,y,.072],[a,b,.072],8)
  line(deep,dark,3.18,1.01,.34,-.58)
  line(deep,dark,.34,-.58,-.27,-.58)
  box(deep,slate,.83,.32,.27,-.22,-.61,.08)
  line(gallery,dark,2.23,.48,1.54,.89)
  line(gallery,bronze,1.54,.89,.46,1.57,.14)
  line(gallery,dark,1.54,.89,.46,1.57,.064)
  line(gallery,dark,1.54,.89,-.08,.89)
  box(gallery,slate,.47,.26,.22,-.08,.88,.06)
  line(chamber,dark,.49,1.57,-.14,1.57)
  box(chamber,slate,.75,.43,.29,-.18,1.66,.08)
  box(chamber,bronze,.3,.12,.16,-.3,1.55,.2)
  for(let i=0;i<5;i++)box(chamber,dark,.78,.045,.17,-.18,1.93+.077*i,.06)
  poly(chamber,trim,[[-.57,2.32],[-.18,2.53],[.24,2.32]],.16,0,0,.08)
  return w
}
