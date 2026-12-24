import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const test=part('test',[.149,1.341,-.214]),spines=part('spines',[2.37,.461,.471])
  const feet=part('feet',[-1.677,.026,1.542]),mouth=part('mouth',[.053,-1.203,.357])
  const violet=0x7c50ce,plum=0x341e63,lilac=0xdf96eb,cream=0xfad780,orange=0xf79432
  const globe=(a,b,r=1)=>[1.766*r*sin(a)*sin(b),1.293*r*cos(b),1.766*r*cos(a)*sin(b)]
  oval(test,[0,0,0],[1.765,1.293,1.765],plum,44)
  const tilt=[]
  for(let i=0;i<5;i++){
    const angle=TAU*i/5
    for(let j=0;j<6;j++){
      const a=angle+(j-2.5)*.213
      const mid=j===2||j===3
      const band=points(33,t=>globe(a+.085*sin(t*TAU),.171+2.668*t))
      tube(test,band,.018,mid?0xf0ab86:0x9862b1,36,5)
      for(let k=0;k<9;k++){
        const b=.249+.286*k+.062*(j%2),axis=a+.085*sin((b-.171)*TAU/2.668)
        const base=globe(axis,b),g=group(mid?feet:spines,base)
        const normal=V([base[0],base[1]*1.85,base[2]]).normalize()
        g.quaternion.setFromUnitVectors(V([0,1,0]),normal)
        const variation=.5+.5*sin(3.78*i+j*321+k*142.61)
        if(mid){
          oval(test,base,.059,orange,8)
          const line=[[0,0,0],[.08,.313,.024],[.05,.621,.061],[.106,.814+.306*variation,.052]]
          tube(g,line,t=>.039-.015*t,cream,14,6)
          oval(g,line.at(-1),[.069,.049,.068],orange,8)
          tilt.push({g,i,j,k})
        }else{
          oval(test,base,.123,violet,10)
          const length=.471+.873*variation*sin(b)**.49
          tube(g,[[0,0,0],[.093*sin(k),length,.085*cos(j)]],t=>.101*(1-t)**.69+.004,k%2?violet:0xa167da,12,7)
          oval(g,[.093*sin(k)*.784,.784*length,.085*cos(j)*.784],.043,lilac,7)
        }
      }
    }
    const x=sin(angle),z=cos(angle)
    tube(mouth,[[.417*x,-1.253,.417*z],[.241*x,-1.377,.241*z],[.088*x,-1.543,.088*z]],t=>.111-.067*t,0xffefc0,12,10)
  }
  oval(mouth,[0,-1.242,0],[.546,.174,.547],0x911e50,25)
  rim(mouth,a=>[.504*sin(a),-1.272,.504*cos(a)],.068,lilac)
  for(const g of [test,mouth])batch(g)
  // Freeze the rigid spines into one mesh per color for a lightweight view.
  for(const child of spines.children.slice()){
    child.updateMatrix()
    for(const m of child.children.slice()){
      m.applyMatrix4(child.matrix)
      spines.add(m)
    }
    spines.remove(child)
  }
  batch(spines)
  function update(t=0,id=''){
    show(id,id==='spines'||id==='feet'||id==='mouth'?['test']:[])
    for(const {g,i,j,k}of tilt)g.scale.y=.851+.199*sin(2.348*t+i+2*j+.54*k)
    root.rotation.y=.176*sin(t*.723)
  }
  const frames={mouth:[0,-1.324,0,2.486,.071,-1.32],test:[0,0,0,4.435,.412,.318],feet:[0,0,0,6.595,.518,.538]}
  const view=id=>camera(frames[id]||[0,0,0,7.419,.083,.418])
  update()
  return {root,targets,update,view}
}
