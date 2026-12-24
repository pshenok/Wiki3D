import {scene} from '../lib/organics.js'
const {sin}=Math
export function create(){
  const {root,targets,part,camera,batch,oval,tube}=scene()
  const head=part('head',[-1.999,0.794,0.228])
  const thorax=part('thorax',[0.192,0.821,0.448])
  const tail=part('tail',[2.116,0.504,0])

  const dark=0x344558,bronze=0xba793a,light=0xe5b462
  oval(head,[-1.728,.338,0],[1.106,.537,1.603],bronze,36)
  oval(head,[-1.81,.663,0],[.827,.495,.576],0xda9848,29)
  for(let j=0;j<3;j++)oval(head,[-1.453-.253*j,1.077,0],[.032,.059,.319],bronze,13)
  for(const s of [-1,1]){
    oval(head,[-1.782,.834,s*.949],[.308,.226,.157],dark,21)
    for(let k=-3;k<=3;k++)for(let j=-1;j<=1;j++){
      oval(head,[-1.782+k*.068,1.057-.012*k*k-.036*j*j,s*(.949+j*.073)],.042,light,8)
    }
    tube(head,[[-1.874,.361,s*1.369],[-1.147,.224,s*1.582],[-.126,.091,s*1.752]],u=>.197*(1-.936*u),bronze,27)
    tube(head,[[-2.436,.179,.34*s],[-3.114,.319,.584*s],[-3.647,.487,1.223*s]],u=>.039-.027*u,dark,29)
  }
  for(let i=0;i<11;i++){
    const x=i*.234-.982,f=1-.171*(i/10)**2
    oval(thorax,[x,.554,0],[.179,.405*f,.475*f],bronze,20)
    oval(thorax,[x-.031,.787,0],[.118,.177*f,.382*f],light,18)
    for(const s of [-1,1]){
      tube(thorax,[[x,.634,.292*s],[x+.027,.486,s*.89*f],[x+.158,.31,1.293*s*f],[x+.289,.206,1.441*s*f]],u=>.142*(1-.491*u),bronze,19,8)
      tube(thorax,[[x,.283,.28*s],[x-.195,.138,.831*s*f],[x-.261,.05,s*1.365*f]],u=>.081-.057*u,dark,12)
    }
  }
  oval(tail,[1.716,.299,0],[1.012,.361,1.178],bronze,27)
  for(let j=0;j<5;j++){
    const x=1.532+.178*j,d=1-j*.138
    oval(tail,[x,.586,0],[.151,.243*d,.43*d],light,16)
    for(const s of [-1,1])tube(tail,[[x,.596,.2*s],[x+.173,.558,.658*s*d],[x+.251,.316,1.108*s*d]],u=>.085-.035*u,0xc98d47,14)
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    head:[-1.999,0.794,0.228,3.928,-0.818,0.636],
    thorax:[0.192,0.821,0.448,3.856,0.212,0.937],
    tail:[2.116,0.504,0,3.009,0.923,0.945]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)

  }
  function view(id,aspect=1){
    return camera(frames[id]||[-0.433,0.336,0,Math.max(8.39/aspect,5.21)*Math.min(aspect,1),-0.628,0.803])
  }
  update()
  return {root,targets,view,update}
}
