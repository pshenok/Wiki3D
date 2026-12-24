import * as T from '../lib/three.module.min.js'
import {group,paint,box,cyl,steel,light,dark,charcoal,brass} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),scale=group(root,[0,0,0]),hinges=group(root,[0,0,0]),leaves=group(root,[0,0,0])
  const pine=paint(0xffd178,.116),wood=paint(0xe99541,.131),red=paint(0xbc2d24,.061)
  const L=1.902,rows=[],buttons=[]
  for(let j=0;j<4;j++){
    const stick=group(leaves),ticks=group(scale),mat=j%2?pine:wood
    rows.push({stick,ticks})
    box(stick,mat,L,.559,.147,L/2,0,0)
    for(const x of [0,L])cyl(stick,brass,.277,.152,x,0,0,26)
    for(let i=1;i<20;i++){
      const h=i%5?.131:.219
      for(const s of [-1,1])box(ticks,i%5?charcoal:red,.023,h,.019,i*L/20,s*(.261-h/2),.081)
    }
    box(ticks,red,.218,.049,.016,L/2,0,.081)
    const pin=group(hinges)
    buttons.push(pin)
    cyl(pin,brass,.119,j?.316:.153)
    cyl(pin,dark,.072,.347)
    box(pin,light,.106,.022,.026,0,0,.176).rotation.z=.51
  }
  const end=group(hinges)
  cyl(end,steel,.112,.177)
  function update(t=0){
    const a=.699+.698*Math.sin(1.019*t),x=L*Math.cos(a),y=L*Math.sin(a)
    rows.forEach(({stick,ticks},j)=>{
      const s=j%2?-1:1
      for(const g of [stick,ticks]){
        g.position.set((j-2)*x,-s*y/2,(j-1.5)*.17)
        g.rotation.z=s*a
      }
      buttons[j].position.copy(stick.position)
      buttons[j].position.z-=.085
    })
    end.position.set(2*x,-y/2,.258)
    leaves.userData.anchor=[-.5*x,0,-.085]
    hinges.userData.anchor=[0,-y/2,0]
    scale.userData.anchor=[1.5*x,0,.341]
  }
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[0,0,0,9.236,-.353,.387,2.206],
      leaves:[0,0,0,8.969,-.313,.197,2.091],
      hinges:[0,-.328,0,3.018,.661,.442],
      scale:[scale.userData.anchor[0],0,.354,2.795,.173,.113]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{leaves,hinges,scale},update,view}
}
