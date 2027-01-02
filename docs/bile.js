// https://my.clevelandclinic.org/health/body/21690-gallbladder
// Model millimetres, from the sac through the cystic duct and down the
// common bile duct. The marker shows direction, not volume or transit time.
const route=[
  [0,-52,1140,64],[.12,-49,1148,54],[.22,-43,1156,43],
  [.30,-36,1163,38],[.34,-32,1166,37],[.38,-29,1167.9,36.5],
  [.39,-28.35,1167.8,36.2],[.40,-27.7,1167.6,35.14],[.41,-27.15,1167.85,34.88],
  [.42,-26.6,1167.5,34.29],[.46,-24,1164.7,31.68],[.48,-22.5,1162.9,30.55],
  [.50,-21,1161,31],[.53,-20,1158,30],[.56,-22,1155,26],[.65,-26,1145,16.5],
  [.74,-27.5,1134,10.5],[.81,-27.5,1126,9.5],[.89,-29,1116,11],
  [.94,-32,1110,14],[1,-40,1100,18]
]
export function bilePoint(t){
  const i=route.findIndex(p=>p[0]>=t)
  const a=route[Math.max(0,i-1)],b=route[i]
  const f=i?(t-a[0])/(b[0]-a[0]):0
  return a.slice(1).map((v,k)=>(v+(b[k+1]-v)*f)/1000)
}

function trail(viewer){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('aria-hidden','true')
  svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 1px 1px #07121f)'
  svg.innerHTML='<polyline fill="none" stroke="#ffdf70" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 5"/>'
  viewer.querySelector('.bile-marker').before(svg)
  return {
    remove(){svg.remove()},
    draw(project,scale,{progress}){
      const points=route.filter(([t])=>t<progress).map(([t])=>t)
      points.push(progress)
      svg.firstChild.setAttribute('points',points.map(t=>project(bilePoint(t)).slice(0,2).join(',')).join(' '))
    }
  }
}

const mid=[-.04,1.14,.042]
export const bileMotion={
  name:'bile flow',label:'Follow bile',keywords:'gallbladder bile duct digestion fat liver',
  yaw:0,mid,guide:trail,
  scale:(w,h)=>Math.min(w/.13,h/.15),
  portraitFrame(cy,scale,barTop){
    const y=Math.min(cy,(barTop+12)/2)
    return {cy:y,scale:Math.min(scale,(barTop-y-12)/.048)}
  },
  target(point,zoom){
    return mid.map((v,i)=>v+(point[i]-v)*(1-1/zoom))
  },
  steps:[
    {from:0,at:0,text:'The liver makes bile. The gallbladder stores it between meals.'},
    {from:.13,at:.38,text:'After a fatty meal, the gallbladder squeezes bile into the cystic duct.'},
    {from:.50,at:.65,text:'Bile joins the flow from the liver in the common bile duct.'},
    {from:.82,at:1,text:'In the small intestine, bile helps split fat into tiny drops.'}
  ]
}
