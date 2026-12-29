// Landmarks are sampled from the original full-resolution meshes.
// Front views and article markers share the same model coordinates.
export const frontPoints={
  aorta:[0.0169,1.3818,0.0247],
  chest:[0.1044,1.3212,0.0919],
  veins:[0.1959,1.1506,-0.0071],
  lungs:[-0.0832,1.338,0.0433],
  arteries:[-0.181,1.2424,-0.0215],
  deltoid:[-0.1974,1.3726,0.0036],
  brain:[-0.035,1.6591,0.0369],
  heart:[0.0414,1.2907,0.0723],
  liver:[-0.0651,1.1854,0.0647],
  colon:[-0.0971,1.0079,0.0306],
  back:[-0.059,1.2756,-0.1155],
  spine:[-0.0095,1.1152,-0.0345],
  cerebellum:[0.0379,1.5876,-0.0782],
  small:[0.0302,0.9942,0.0735],
  feet:[0.0963,0.0352,0.0706],
  hands:[0.2797,0.8264,0.0307],
  esophagus:[0.0059,1.2791,-0.0185],
  skull:[-0.0489,1.6518,0.0531],
  mandible:[0.034,1.5293,0.0412],
  calf:[0.1145,0.3636,-0.0566],
  upperarm:[-0.1845,1.205,0.0015],
  thigh:[-0.1003,0.7103,0.0469],
  clavicle:[-0.0816,1.4155,0.0141],
  ribs:[0.1018,1.3089,0.0469],
  abs:[0.0364,1.1041,0.1054],
  femur:[-0.103,0.651,0.0061],
  shin:[-0.0892,0.3224,0.0056],
  pelvis:[0.1128,0.9842,-0.0159],
  humerus:[0.1938,1.2611,-0.0232],
  kidneys:[0.0637,1.1184,-0.0225],
  forearm:[-0.2446,1.0128,-0.0108],
  stomach:[0.0821,1.1384,0.0607],
  trachea:[0.0033,1.4322,0.003],
  bladder:[-0.0003,0.8513,0.0523],
}

export const frontLabels={
 all:[['brain',-1,-.022],['trachea',1,-.036],['lungs',-1,-.048],['heart',1,-.046],['liver',-1,.034],['stomach',1,.043],['colon',-1,.039],['small',1,.062]],
 organs:[['brain',-1,-.022],['trachea',1,-.036],['lungs',-1,-.048],['heart',1,-.046],['liver',-1,.034],['stomach',1,.043],['colon',-1,.039],['small',1,.062],['bladder',-1,.044]],
 skeleton:[['skull',-1,-.03],['mandible',1,-.043],['clavicle',-1,-.046],['ribs',1,-.049],['spine',-1,-.04],['humerus',1,.073],['pelvis',1,.04],['forearm',-1,.058],['hands',1,.028],['femur',-1,.06],['shin',-1,.05],['feet',1,-.05]],
 muscles:[['deltoid',-1,-.065],['chest',1,-.045],['upperarm',-1,.053],['abs',1,.064],['thigh',-1,.05],['calf',1,-.05]],
 vessels:[['aorta',1,-.095],['heart',-1,-.077],['arteries',-1,.06],['veins',1,.062]]
}

// Rear-facing landmarks sampled from the full-resolution body meshes.
// Order each row as article, label side, vertical offset and model point.
const organs=[
  ['brain',1,-.022,[-.0346,1.6521,-.0982]],
  ['cerebellum',-1,.022,[.0267,1.5861,-.0849]],
  ['lungs',1,-.048,[-.0981,1.3013,-.0711]],
  ['spleen',-1,-.037,[.0896,1.1543,-.0448]],
  ['liver',1,.021,[-.0928,1.1494,-.0337]],
  ['kidneys',-1,.036,[.0623,1.1202,-.0391]],
  ['colon',1,.035,[-.0814,.9972,-.0045]]
]
export const rearLabels={
  all:organs,organs,
  skeleton:[
    ['skull',1,-.03,[-.0464,1.6525,-.0938]],
    ['scapula',-1,-.065,[.1003,1.3519,-.0764]],
    ['ribs',1,-.049,[-.0786,1.2565,-.09]],
    ['humerus',-1,.035,[.1944,1.2077,-.0408]],
    ['spine',1,-.04,[-.0019,1.1113,-.0691]],
    ['forearm',1,.058,[-.252,1.0081,-.0184]],
    ['pelvis',-1,.04,[.0882,.977,-.0348]],
    ['hands',-1,.028,[.2633,.836,.0176]],
    ['femur',1,.06,[-.0984,.6723,-.0199]],
    ['shin',1,.05,[-.077,.3133,-.0221]],
    ['feet',-1,-.05,[.0995,.0472,-.0234]]
  ],
  muscles:[
    ['deltoid',1,-.065,[-.1796,1.3709,-.0598]],
    ['back',-1,-.045,[.0507,1.2997,-.0961]],
    ['upperarm',1,.053,[-.1974,1.2127,-.0769]],
    ['thigh',1,.05,[-.0875,.6913,-.0805]],
    ['calf',-1,-.05,[.1148,.3432,-.0494]]
  ],
  vessels:[
    ['aorta',-1,-.095,[.0183,1.2429,-.0249]],
    ['arteries',1,-.05,[-.1827,1.2437,-.0374]],
    ['veins',-1,.062,[.1889,1.1494,-.0362]]
  ]
}

// Split overlapping 40 px touch targets halfway along their wider separation.
// Keep the visible landmark and its connector at the original mesh point.
export function markerInsets(point,markers){
  const inset=[0,0,0,0]
  for(const other of markers){
    if(other===point)continue
    const x=other.x-point.x,y=other.y-point.y
    const distance=Math.max(Math.abs(x),Math.abs(y))
    if(distance>=40)continue
    const edge=Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0)
    inset[edge]=Math.max(inset[edge],20-distance/2)
  }
  return inset
}

// Aim at the sac above the narrow outlet on the female reference.
export const femaleBladder=[0,.95,.02]
