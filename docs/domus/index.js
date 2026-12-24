import {exhibit,stone,ivory,warm,trim,dark,tile,water,slate,jade,bronze,box,round,column,tree,bead} from '../lib/buildings.js'
export function create(){
  const w=exhibit([0,.46,0,10.64,9.07,.65,.86])
  const hall=w.detail('atrium',[.87,.04,2.27],[0,.57,2.19,6.66,4.33,.21,1.13])
  const basin=w.detail('impluvium',[0,.22,1.86],[0,.09,1.87,3.08,2.93,.31,.81])
  const yard=w.detail('peristyle',[1.68,.85,-1.99],[0,.6,-1.8,6.67,5.64,-.72,.74])
  const chambers=w.detail('rooms',[-2.44,.61,1.79],[-2.28,.54,1.73,5.68,4.25,-.3,1.08])
  box(w.root,slate,6.82,.23,8.73,0,-.16,0)
  box(w.root,stone,6.64,.13,8.54,0,-.023,0)
  function wall(g,x,z,width,depth,h=1.21){
    box(g,ivory,width,h,depth,x,.04+h*.5,z)
    box(g,warm,width+.012,.42,depth+.012,x,.34,z)
    box(g,trim,width+.056,.084,depth+.056,x,h+.075,z)
  }
  for(const s of [-1,1]){
    wall(chambers,3.19*s,0,.185,8.47)
    wall(hall,s*1.85,4.13,2.81,.17,.85)
    wall(chambers,s*1.94,-.14,2.68,.169)
    for(let i=0;i<3;i++){
      wall(chambers,s*1.68,.27+i*1.4,.156,.88,.96)
      if(i<2)wall(chambers,s*2.46,1.26+i*1.4,1.51,.158,.91)
      box(chambers,tile,.88,.119,.67,s*2.46,.127,.56+i*1.43)
      box(chambers,bronze,.31,.126,.55,s*2.65,.152,.56+i*1.43)
    }
  }
  wall(chambers,0,-4.1,6.45,.17)
  for(let i=0;i<13;i++)for(let j=0;j<16;j++)box(hall,(i+j)%2?stone:ivory,.22,.028,.22,-1.35+.225*i,.067,.18+.23*j)
  for(let i=0;i<3;i++)box(basin,[warm,ivory,water][i],1.68-.176*i,.07,1.84-.176*i,0,.108+i*.039,1.98)
  for(let i=0;i<9;i++){
    const drop=bead(basin,water,.043,.51*Math.sin(i*4),0,2+.55*Math.cos(i*1.6),10)
    w.motion.push((t,id)=>{drop.visible=id==='impluvium';drop.position.y=.27+1.69*((1+i/9-t*.64%1)%1)})
  }
  box(yard,jade,3.26,.065,2.08,0,.093,-2.14)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)column(yard,-1.84+i*.736,.08,-2.13+s*1.29,1.39,.083)
    for(let i=0;i<3;i++)column(yard,1.84*s,.08,-2.775+i*.645,1.39,.083)
    box(yard,trim,3.91,.14,.198,0,1.52,-2.13+s*1.29)
    box(yard,trim,.198,.14,2.64,s*1.84,1.52,-2.13)
    for(let i=0;i<3;i++)tree(yard,s*1.11,-2.73+i*.61,.48+i*.19,.13)
  }
  round(yard,ivory,.59,.19,0,.21,-2.11)
  round(yard,water,.49,.06,0,.294,-2.11)
  return w
}
