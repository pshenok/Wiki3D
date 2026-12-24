import {scene} from '../lib/organics.js'
const {sin,sqrt}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const head=part('head',[-2.187,1.171,0.174])
  const armor=part('armor',[0.115,1.997,0.364])
  const club=part('club',[3.908,1.021,0])
  function eye(g,x,y,z,r){
    for(const s of [-1,1]){
      oval(g,[x,y,z*s],[r,r,.79*r],0xf7b438,15)
      oval(g,[x-.08*r,y,(z+.52*r)*s],[.71*r,.77*r,.36*r],0x141726,13)
      oval(g,[x-.31*r,y+.31*r,(z+.81*r)*s],r*.231,0xfff8df,8)
    }
  }
  function legs(g,x,z,h,r,c,f=0){
    for(const s of [-1,1]){
      const k=z*s
      oval(g,[x,h*.81,k],[1.39*r,.47*h,1.22*r],c,19)
      tube(g,[[x,h*.86,k],[x+f,h*.44,k],[x-.04,.64*r,k]],u=>r*(1.28-.43*u),c,18,14)
      oval(g,[x-.093,.64*r,k],[1.25*r,.76*r,1.19*r],c,16)
      for(const m of [-1,0,1])oval(g,[x-.093-r*(.99-.18*m*m),.39*r,k+.624*r*m],[.45*r,.39*r,.361*r],0xdcc397,11)
    }
  }
  function spike(g,a,b,r,c){
    tube(g,[a,b],u=>r*(1-.978*u),c,6,12)
  }
  const skin=0x535f69,slate=0x829699,rust=0xbf813c
  oval(root,[.04,1.123,0],[2.022,.893,1.363],skin,30)
  for(const x of [-1.149,1.201])legs(root,x,.844,1.115,.284,skin,.176)
  oval(head,[-2.154,1.114,0],[.826,.471,.718],slate,23)
  oval(head,[-2.697,.969,0],[.411,.233,.444],0x4b4335,18)
  eye(head,-2.438,1.15,.622,.093)
  for(const s of [-1,1]){
    for(const y of [1.042,1.401])spike(head,[-2.147,y,s*.489],[-1.783,y+.134,s*.887],.214,rust)
    for(let i=-3;i<=3;i++){
      const x=i*.443,z=1.243*sqrt(1-(x/2)**2)
      spike(armor,[x,1.341,s*(z-.14)],[x+.255,1.64,s*(z+.348)],.218,0xeac483)
    }
  }
  for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
    const x=i*.414,z=j*.367,f=1-(x/2.044)**2-(z/1.393)**2
    if(f<.062)continue
    const y=1.123+.882*sqrt(f)
    oval(armor,[x,y,z],[.221,.155,.187],(i+j)%2?slate:0xa4ad9c,12)
    spike(armor,[x,y+.04,z],[x+.126,y+.311,z+.073*j],.134,rust)
  }
  tube(root,[[1.055,1.271,0],[2.223,1.043,0],[3.856,1.019,0]],u=>.164+.373*(1-u)**2,skin,29,16)
  for(let i=0;i<7;i++)oval(root,[2.039+.21*i,1.294-.017*i,0],[.169,.084,.207],slate)
  for(const s of [-1,1])oval(club,[3.864,1,s*.298],[.569,.309,.374],rust,20)
  oval(club,[4.212,1,0],[.307,.268,.264],0xe1ab59,18)
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    head:[-2.187,1.171,0.174,2.42,-0.927,0.39],
    armor:[0.115,1.997,0.364,3.978,-0.333,0.83],
    club:[3.908,1.021,0,2.452,0.336,0.522]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[0.399,1.137,0,Math.max(8.91/aspect,5.82)*Math.min(aspect,1),-0.511,0.507])
  }
  update()
  return {root,targets,view,update}
}
