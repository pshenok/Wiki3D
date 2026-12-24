import {scene,curve,points,TAU,V} from '../lib/organics.js'
const {sin,cos,PI}=Math
export function create(){
  const {root,targets,part,group,paint,add,oval,tube,rim,sheet,batch,show,camera}=scene()
  const plateau=part('rim',[-2.333,1.419,-.376]),wall=part('strata',[2.198,.198,2.647])
  const side=part('ravine',[1.628,.316,-.382]),river=part('river',[.444,-1.417,1.399])
  // Incision leaves opposing walls with matching horizontal strata.
  // Recessive beds form sloping benches below resistant cliffs.
  const profile=[
    [-1.941,.001,0x753633],[-1.477,.203,0x7a3531],[-1.257,.347,0xb75a39],
    [-1.057,.398,0x93322a],[-.917,.732,0xdb7640],[-.893,.841,0xf9b362],
    [-.561,.921,0xce5835],[-.387,1.179,0x9c4832],[-.354,1.254,0xffb35a],
    [.126,1.339,0xad3c2a],[.194,1.394,0xd06435],[.331,1.583,0x914235],
    [.46,1.653,0xeaa15d],[.497,1.697,0xffd684],[.841,1.73,0xc75937],
    [1.057,1.996,0xdb7632],[1.286,2.032,0x903832],[1.444,2.079,0xf09e57]
  ]
  const mid=z=>.32*sin(2.081*z)+.101*sin(3.588*z-.601)
  const y=(i,z)=>profile[i][0]+.013*sin(z*6)+.018*cos(z*4)
  const ravine=(z,s)=>Math.exp(-(((z+(s>0?.468:-1.381))/.415)**2))
  const cut=(i,z,s)=>{
    const r=profile[i][1]
    const variation=.091*sin(17.622*z+s)+.037*sin(43*z+2)+.153*sin(z*4.72+s)
    const inc=ravine(z,s)*Math.max(0,r-.72)*(s>0?1.041:.39)
    return mid(z)+s*(r+variation*.49*r+inc)
  }
  const range=z=>5.392*z-2.696
  const width=3.278
  const cliffs=profile.map(p=>paint(p[2],{roughness:.894,flatShading:true}))
  for(const s of [-1,1]){
    for(let j=1;j<profile.length;j++){
      const c=profile[j][2]
      const at=(z,v)=>cut(j,z,s)*v+cut(j-1,z,s)*(1-v)
      const h=(z,v)=>y(j,z)*v+y(j-1,z)*(1-v)
      for(const [a,b] of [[0,.307],[.307,.521],[.521,1]]){
        const g=s>0&&a===.307&&j>=7?side:wall
        const material=cliffs[j]
        sheet(g,45,1,(u,v)=>{
          const z=range(a+u*(b-a))
          return [at(z,v),h(z,v),z]
        },material)
      }
      for(const d of [-1,1]){
        const z=2.696*d
        sheet(wall,3,1,(u,v)=>[at(z,v)*(1-u)+width*s*u,h(z,v),z],c)
      }
      sheet(wall,36,1,(u,v)=>[width*s,h(range(u),v),range(u)],c)
    }
    sheet(plateau,127,4,(u,v)=>{
      const z=range(u)
      return [cut(17,z,s)*(1-v)+width*s*v,y(17,z),z]
    },0xffb65f)
    for(let i=0;i<51;i++){
      const z=range((i*.6177+.07)%1)
      const x=cut(17,z,s),d=(.153+.682*((i*.3633)%1))
      const p=x*(1-d)+d*width*s
      const r=.049+.056*cos(i*.69)**2
      oval(plateau,[p,y(17,z),z],[r,.647*r,r*.733],i%4?0x859444:0xab6231,7)
    }
  }
  sheet(wall,1,1,(u,v)=>[width*(2*u-1),-1.91,range(v)],0x763133)
  // A narrow channel meanders at the bottom of the gorge.
  sheet(river,101,4,(u,v)=>[mid(range(u))+(v-.5)*.543,-1.382,range(u)],0x1ca7b1)
  for(const d of [-1,1]){
    const z=2.697*d
    sheet(river,2,1,(u,v)=>[mid(z)+(u-.5)*(.552-.483*v),-1.384-.487*v,z],0x166583)
  }
  for(const g of [plateau,wall,side,river])batch(g)
  const flow=points(16,()=>oval(river,[0,0,0],[.033,.014,.091],0xb3faff,7))
  function update(t=0){
    flow.forEach((f,i)=>{
      const z=range((t*.085+i/17)%1)
      f.position.set(mid(z)+.068*cos(7.515*i),-1.355,z)
      f.rotation.y=Math.atan((mid(z+.01)-mid(z))/.01)
    })
  }
  const frames={rim:[-2.247,.959,.328,3.942,.338,.682],strata:[1.814,.037,1.568,4.746,-.136,.168],
    ravine:[1.363,.436,-.489,3.828,-.809,.569],river:[.078,-1.159,.529,3.532,-.084,1.372]}
  const view=(id,aspect=1)=>camera(frames[id]||[0,-.188,.01,9.553/Math.max(1,Math.min(1.132,aspect)),.28,.635])
  update()
  return {root,targets,update,view}
}
