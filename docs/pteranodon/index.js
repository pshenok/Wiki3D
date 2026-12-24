import {scene} from '../lib/organics.js'
const {sin,PI}=Math
export function create(){
  const {root,targets,part,camera,batch,group,oval,tube,sheet}=scene()
  const wings=part('wings',[0.123,0.369,2.174])
  const crest=part('crest',[-0.659,1.628,0])
  const beak=part('beak',[-3.084,0.879,0])
  function eye(g,x,y,z,r){
    for(const s of [-1,1]){
      oval(g,[x,y,z*s],[r,r,.79*r],0xf7b438,15)
      oval(g,[x-.08*r,y,(z+.52*r)*s],[.71*r,.77*r,.36*r],0x141726,13)
      oval(g,[x-.31*r,y+.31*r,(z+.81*r)*s],r*.231,0xfff8df,8)
    }
  }
  function spike(g,a,b,r,c){
    tube(g,[a,b],u=>r*(1-.978*u),c,6,12)
  }
  const skin=0x9d482b,wing=0xd27943
  oval(root,[0,.038,0],[1.286,.453,.408],skin,25)
  tube(root,[[-.587,.22,0],[-1.136,.519,0],[-1.663,1.024,0]],u=>.307-.076*u,skin,19,16)
  oval(root,[-1.716,1.098,0],[.533,.351,.381],skin,22)
  eye(root,-1.918,1.181,.328,.097)
  oval(crest,[-.824,1.576,0],[1.348,.254,.111],0xeeb349,27).rotation.z=.453
  tube(crest,[[-1.868,1.302,0],[-1.034,1.806,0],[.399,2.166,0]],t=>.144*(1-.974*t),skin)
  spike(beak,[-1.968,1.071,0],[-4.417,.742,0],.261,0xe6a045)
  spike(beak,[-1.91,.932,0],[-4.222,.651,0],.164,0x80412a)
  const sails=[]
  for(const s of [-1,1]){
    const g=group(wings)
    const at=(u,v)=>[-.713-.621*sin(PI*u)+1.681*u*u+v*(1-u)*(1.943-.619*sin(PI*u)),.1+.721*u*u-.126*sin(PI*v),s*(.221+4.844*u)]
    sheet(g,43,13,at,wing)
    tube(g,Array.from({length:21},(_,j)=>at(j/20,0)),u=>.123*(1-.912*u),skin,45)
    for(let j=1;j<10;j++)tube(g,[at(j*.093,.02),at(j*.093,.491),at(j*.093,.987)],.011,0xc16633,9)
    for(let j=-1;j<=1;j++)spike(g,at(.322,0),[-1.362,.236,s*(1.81+j*.122)],.04,0xffd275)
    batch(g)
    sails.push(g)
    tube(root,[[.724,.008,s*.214],[1.172,-.131,s*.433],[1.561,-.223,s*.569]],u=>.123-.061*u,skin,17)
  }
  batch(root)
  for(const node of Object.values(targets))batch(node)
  const frames={
    wings:[0.123,0.369,2.174,5.149,-0.691,0.961],
    crest:[-0.659,1.628,0,2.861,-0.161,0.336],
    beak:[-3.084,0.879,0,3.399,-0.523,0.12]
  }
  function update(t=0,id=''){
    root.rotation.y=id?0:.118*sin(.537*t)
    sails.forEach((g,i)=>g.rotation.x=(i?1:-1)*.059*sin(1.43*t))
  }
  function view(id,aspect=1){
    return camera(frames[id]||[-0.83,0.623,0,Math.max(11.7/aspect,8.388)*Math.min(aspect,1),-1.024,0.595])
  }
  update()
  return {root,targets,view,update}
}
