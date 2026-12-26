// Illustrative centreline sampled from the left fallopian tube, in model mm.
// The dot marks a route, not the size or travel speed of an egg.
// https://www.cancer.gov/publications/dictionaries/cancer-terms/def/fallopian-tube
const path=[
  [42,951.6,-7],[41,954,-7.3],[41.3,956,-6.6],[41.8,958,-6.1],
  [42.5,960,-6],[44.5,961.8,-4.6],[46.55,961.58,-3.42],[47.7,960,-2.5],
  [48.7,958,-2.1],[49.3,956,-1.9],[49.9,954,-1.8],[50.2,952,-1.6],
  [50.5,949,-.9],[50.5,947,-.4],[50.2,945,0],[49.8,943,.4],
  [49.1,941,.6],[48.3,939,.6],[47.2,937,.5],[45.6,935,.1],
  [43.7,933,-.5],[40.4,931,-1.7],[36.1,928.6,-3.5],[33,926.8,-4.9],
  [30,925.7,-5.8],[27,925.1,-6.5],[24,925,-6.8],[21,924.2,-7],[17.6,924.1,-7.5]
]
const lengths=[0]
for(let i=1;i<path.length;i++){
  const delta=path[i].map((x,k)=>x-path[i-1][k])
  lengths.push(lengths[i-1]+Math.hypot(...delta))
}
export function eggPoint(progress){
  const distance=lengths.at(-1)*Math.max(0,Math.min(1,(progress-.1)/.8))
  let i=1
  while(i<path.length-1&&lengths[i]<distance)i++
  const t=(distance-lengths[i-1])/(lengths[i]-lengths[i-1])
  return path[i-1].map((x,k)=>(x+t*(path[i][k]-x))/1000)
}
export const eggMotion={
  name:'egg transport',label:'Follow an egg',keywords:'ovary ovaries fallopian tube uterus',
  mid:[.012,.931,-.009],yaw:.42,
  scale:(w,h)=>Math.min(w/.148,h/.108),
  steps:[
    {from:0,at:0,text:'The enlarged dot marks an egg released by the left ovary.'},
    {from:.1,at:.22,text:'The egg can enter the wide end of the nearby tube.'},
    {from:.32,at:.6,text:'The egg travels along the curved fallopian tube.'},
    {from:.9,at:1,text:'The tube opens into the uterus.'}
  ]
}
