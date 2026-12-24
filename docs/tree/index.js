import {scene,TAU,points} from '../lib/organics.js'
const {cos,sin,PI}=Math

// A trunk section with one wedge removed. The bark, phloem and cambium
// are peeled back by different amounts so even the thin rings are visible.
export function create(){
  const {root,targets,part,paint,tube,sheet,oval,batch,show,camera}=scene()
  const top=1.786,bottom=-1.786
  const shape=(a,r,y)=>{
    const q=r*(1+.018*cos(a*5)+.008*sin(a*11)+.007*sin(a*16+y*.31)+.006*sin(3*a+y))
    return [q*sin(a)+.021*y,y,q*cos(a)]
  }
  const heart=part('heartwood',shape(-2.03,1.18,top))
  const sap=part('sapwood',shape(.96,1.89,.912))
  const cambium=part('cambium',shape(1.151,2.13,.05))
  const phloem=part('phloem',shape(-.99,2.31,-.335))
  const bark=part('bark',shape(1.58,2.59,.24))
  const ranges=[
    [heart,.004,1.34,.66,.66,0xb5592e,0xcc7040],
    [sap,1.34,2.025,.66,.66,0xe3a153,0xffca75],
    [cambium,2.025,2.107,.99,.72,0xb6d550,0xe4fa87],
    [phloem,2.107,2.334,1.21,.83,0x97903c,0xc1bd57],
    [bark,2.334,2.565,1.37,1.10,0x562c1d,0x9d5231]
  ]
  for(const [g,ri,ro,start,end,inside,cut] of ranges){
    const angle=u=>start+u*(TAU-start-end)
    const height=t=>bottom+t*(top-bottom)
    for(const radius of [ri,ro])sheet(g,111,8,(u,t)=>shape(angle(u),radius,height(t)),inside)
    for(const side of [start,-end])
      sheet(g,7,4,(t,u)=>shape(side,ri+(ro-ri)*u,height(t)),cut)
    for(const side of [top,bottom])
      sheet(g,111,3,(u,t)=>shape(angle(u),ri+(ro-ri)*t,side),cut)
    for(const side of [start,-end])
      tube(g,points(12,t=>shape(side,ro,height(t))),.019,inside,12,6)
  }

  // Each growth ring continues onto the exposed radial face as a line.
  for(let j=1;j<17;j++){
    const r=.118*j+.043*sin(j*1.65)
    const g=r<1.34?heart:sap
    const dark=g===heart?0x7e3b25:0xbf7a3c
    const pale=g===heart?0xe99155:0xffdb88
    const ring=a=>r+.017*sin(4*a+j*.38)+.009*cos(10*a-j*.44)
    for(const [delta,c,width] of [[0,dark,.018],[.037,pale,.009]]){
      tube(g,points(89,t=>{
        const a=.66+t*(TAU-1.32)
        return shape(a,ring(a)+delta,top+.01)
      }),width,c,72,5)
    }
    for(const side of [-.66,.66])tube(g,points(11,t=>shape(side*.991,ring(side),bottom+(top-bottom)*t)),.011,dark,11,5)
  }
  // Bark ridges follow the stem and taper at the ends of short fissures.
  for(let i=0;i<38;i++){
    const a=1.41+i*.10
    const split=.47+.25*cos(i*5)
    for(const [lo,hi] of [[.007,split],[split+.009,.994]]){
      const strip=(u,v)=>{
        const t=lo+(hi-lo)*v
        const angle=a+(u-.5)*.092+.023*sin(4*t+a*11)+.013*cos(11*t+a*3)
        const r=2.565+(.11+.039*sin(i*1.38)+.029*cos(t*11+i))*Math.max(0,sin(PI*u))**.41*Math.max(0,sin(PI*v))**.30
        return shape(angle,r,bottom+(top-bottom)*t)
      }
      sheet(bark,5,13,strip,[0x855136,0x87492a,0xab6236,0x723b29][i%4])
      if(i%2)tube(bark,points(9,t=>strip(.32+.064*sin(t*13),t*.74+.12)),.014,0x522b22,10,5)
    }
  }
  for(const [g,r,lo,hi,c] of [[sap,2.031,.717,.935,0xeecc79],[cambium,2.11,1.02,1.18,0xc7e863],[phloem,2.34,-1.08,-.88,0xc6ba61]]){
    for(let j=0;j<7;j++)tube(g,points(9,t=>shape(lo+(hi-lo)*j/6,r,bottom+3.56*t)),.013,c,10,5)
  }
  for(const g of Object.values(targets))batch(g)
  const streams=[]
  for(const [g,a,r,sign,color] of [[sap,.827,2.07,1,0x43dffa],[phloem,-1.019,2.372,-1,0xffcd4b]]){
    const m=paint(color,{emissive:color,emissiveIntensity:.54})
    for(let j=0;j<4;j++)streams.push({node:oval(g,[0,0,0],[.061,.13,.061],m,10),a,r,j,sign})
  }
  const frames={
    heartwood:[0,0,-.06,6,.34,.64],
    sapwood:[.02,0,-.18,6.69,.439,.611],
    cambium:[.08,0,-.28,6.79,.59,.612],
    phloem:[0,0,-.31,7.22,-.49,.55],
    bark:[0,0,-.35,7.62,-.82,.63]
  }
  function update(t=0,id=''){
    show(id)
    root.rotation.y=.077*sin(t*.40)
    for(const {node,a,r,j,sign} of streams){
      const q=(t*.191+j*.25+.08)%1
      node.position.set(...shape(a,r,sign*(q-.5)*3.54))
      const k=sin(PI*q)**.42
      node.scale.set(.078*k,.154*k,.078*k)
    }
  }
  function view(id){
    return camera(frames[id]||[.07,.07,-.17,7.86,.38,.619])
  }
  update()
  return {root,targets,view,update}
}
