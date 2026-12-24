import * as T from '../lib/three.module.min.js'
import {group,mesh,box,cyl,trim,bar,circle,paint,gear,dark,steel,light,charcoal,brass,copper,teal,tau} from '../gears/parts.js'

const shell=paint(0xdae8f2,.16,.40),edge=paint(0x87a8c1,.34)
const red=paint(0xe43c3c,.23),enamel=paint(0x1886b6,.36)
const axis=1.27, hubY=1.31

// A rounded root blends into a twisted, cambered airfoil with a narrow tip.
// Dimensions exaggerate the nacelle and the mechanical parts for visibility.
function blade(){
  const points=[],white=[],signal=[]
  // Radius, chord, half thickness, twist in degrees and sweep.
  const sections=[
    [.55,.37,.185,23,0],[.80,.37,.185,23,0],[1.02,.42,.161,22,0],
    [1.37,.66,.113,21,-.04],[1.61,.76,.105,20,-.08],[2.28,.705,.09,16,-.094],
    [3.49,.53,.067,10,-.106],[4.55,.38,.044,6,-.11],[5.04,.311,.035,4,-.112],
    [5.05,.309,.035,4,-.112],[5.32,.27,.031,3,-.114],[5.33,.267,.031,3,-.114],
    [5.62,.228,.025,2,-.116],[5.63,.224,.025,2,-.116],[6.03,.17,.019,1,-.117],
    [6.10,.1,.014,1,-.117],[6.13,.012,.002,1,-.117]
  ]
  const steps=24
  for(const [i,[y,w,h,degrees,sweep]] of sections.entries()){
    const twist=degrees*Math.PI/180
    const indices=(i===10||i>=14)?signal:white
    for(let j=0;j<steps;j++){
      const a=tau*j/steps, u=Math.cos(a),v=Math.sin(a)
      const x=.5*w*u, z=h*v*(1-(i>2?.55:0)*u)+.063*w*(1-u*u)
      points.push(x*Math.cos(twist)-z*Math.sin(twist)+sweep,y,x*Math.sin(twist)+z*Math.cos(twist))
      if(i){
        const k=i*steps+j,l=i*steps+(j+1)%steps
        indices.push(k-steps,k,l,k-steps,l,l-steps)
      }
    }
  }
  const complete=new T.BufferGeometry()
  complete.setAttribute('position',new T.Float32BufferAttribute(points,3))
  complete.setIndex([...white,...signal])
  complete.computeVertexNormals()
  return [white,signal].map(indices=>{
    const result=complete.clone()
    result.setIndex(indices)
    return result
  })
}

export function create(){
  const root=new T.Group()
  const tower=group(root,[.2,-4.6,-.41],0,0,-.82)
  const machine=group(root,null,0,hubY,0)
  const nacelle=group(machine,[-.7,1.13,-2.85])
  const gearbox=group(machine,[.25,.27,-.79])
  const generator=group(machine,[.51,.66,-2.48])
  const blades=group(machine,[0,3.55,0],0,0,axis)
  const drive=group(gearbox), fast=group(gearbox,null,0,.675,0)
  const rotor=group(generator,null,0,.675,0)

  // The rotor can yaw with the upper assembly, independent of the tower.
  cyl(tower,shell,.57,8.23,0,-3.73,0,56,'y',.356)
  cyl(tower,steel,1.19,.21,0,-7.905,0,64,'y',1.09)
  cyl(tower,dark,1.22,.11,0,-8.067,0,64,'y')
  cyl(tower,enamel,.611,.45,0,-7.48,0,56,'y',.574)
  cyl(tower,edge,.751,.192,0,-7.73,0,48,'y')
  circle(14,.657,(x,z)=>cyl(tower,brass,.041,.076,x,-7.62,z,6,'y'))
  for(const y of [-5.81,-3.77,-1.65]){
    const radius=.57-(y+7.845)*.214/8.23
    cyl(tower,edge,radius+.014,.049,0,y,0,48,'y')
  }
  box(tower,edge,.121,.89,.545,.54,-7.14,0)
  box(tower,dark,.13,.793,.458,.55,-7.14,0)
  box(tower,brass,.09,.067,.15,.616,-7.12,.13)
  cyl(tower,dark,.526,.18,0,.298,0,40,'y')
  cyl(tower,teal,.572,.115,0,.422,0,40,'y')

  // The near wall and roof are removed to expose the drivetrain.
  box(nacelle,edge,1.62,.29,3.98,0,-.736,-1.334)
  box(nacelle,enamel,1.667,.112,4.02,0,-.623,-1.334)
  box(nacelle,shell,.146,1.89,3.96,-.738,.36,-1.33)
  box(nacelle,shell,.224,.134,3.96,-.689,1.245,-1.33)
  box(nacelle,teal,.114,.06,3.9,-.694,1.336,-1.33)
  box(nacelle,shell,1.54,1.83,.154,0,.348,-3.212)
  box(nacelle,shell,1.54,.94,.137,0,-.108,.551)
  for(let i=0;i<4;i++)box(nacelle,edge,.054,1.6,.05,-.605,.27,-.213-i*.808)
  for(let i=0;i<6;i++)box(nacelle,dark,.076,.061,.291,.736,-.77,-2.99+i*.38)
  cyl(nacelle,dark,.421,.31,0,0,.669)
  cyl(nacelle,teal,.341,.141,0,0,.823)
  cyl(nacelle,steel,.283,.094,0,0,.923)
  bar(nacelle,steel,.046,[-.55,1.21,-3.03],[-.55,1.73,-3.03])
  cyl(nacelle,red,.098,.111,-.55,1.768,-3.03,16,'y')

  // One 30-tooth gear drives a 15-tooth pinion, with a 2:1 speed increase.
  const slowCog=group(drive,null,0,0,-.96)
  const fastCog=group(fast,null,0,0,-.96)
  gear(slowCog,brass,30,.03,.324,.172)
  gear(fastCog,light,15,.03,.324,.106)
  cyl(drive,steel,.143,2.29,0,0,-.046)
  cyl(drive,copper,.229,.36,0,0,-.96)
  cyl(fast,steel,.124,1.08,0,0,-1.209)
  cyl(fast,teal,.148,.346,0,0,-.96)
  circle(5,.32,(x,y)=>cyl(slowCog,dark,.048,.029,x,y,.168,10))
  for(const z of [.203,-.524]){
    cyl(gearbox,enamel,.29,.223,0,0,z)
    box(gearbox,dark,.47,.46,.25,0,-.329,z)
    trim(gearbox,light,.207,.046,0,0,z+.121,24)
  }
  for(const z of [-1.451,-2.981]){
    box(generator,dark,.416,1.14,.134,0,.049,z)
    cyl(generator,enamel,.52,.143,0,.675,z)
    trim(generator,light,.438,.039,0,.675,z+.058)
  }
  cyl(rotor,dark,.252,1.70,0,0,-2.368)
  cyl(rotor,brass,.312,.117,0,0,-1.639)
  box(rotor,teal,.071,.064,.131,.302,0,-1.641)
  circle(14,.407,(x,y,a)=>{
    const bar=box(generator,copper,.182,.131,1.241,x,y+.675,-2.231)
    bar.rotation.z=a
    for(const z of [-1.689,-2.74])box(generator,brass,.206,.135,.077,x,y+.675,z).rotation.z=a
  })
  for(const z of [-1.943,-2.019,-2.095,-2.171,-2.247,-2.323])trim(generator,enamel,.493,.03,0,.675,z,32)

  // Blades, pitch collars and spinner all turn together on the low-speed shaft.
  cyl(blades,steel,.535,.758,0,0,0,54)
  const [airfoil,stripes]=blade()
  for(let i=0;i<3;i++){
    const mount=group(blades)
    mount.rotation.z=i*tau/3
    cyl(mount,dark,.253,.176,0,.515,0,32,'y')
    cyl(mount,steel,.24,.197,0,.59,0,32,'y',.197)
    cyl(mount,teal,.201,.059,0,.711,0,32,'y')
    mesh(mount,shell,airfoil)
    mesh(mount,red,stripes)
  }
  cyl(blades,enamel,.598,.18,0,0,.353,48)
  const spinner=new T.SphereGeometry(.568,36,18,0,tau,0,Math.PI/2)
  const nose=mesh(blades,shell,spinner,0,0,.439)
  nose.rotation.x=Math.PI/2
  nose.scale.y=1.45

  function update(t=0){
    const angle=.16-.85*t
    blades.rotation.z=drive.rotation.z=angle
    // The mesh point is +Y on the slow wheel and -Y on the pinion.
    fast.rotation.z=rotor.rotation.z=-2*angle+Math.PI/2+Math.PI/15
    const index=Math.round(-angle/(tau/3))
    const a=index*tau/3
    blades.userData.anchor=[-3.41*Math.sin(a),3.41*Math.cos(a),0]
  }
  function view(id,aspect=1){
    if(id==='blades')return {center:[0,hubY,axis],span:13.35,yaw:.24,pitch:.092}
    if(id==='gearbox')return {center:[0,hubY+.17,-.928],span:2.398,yaw:.95,pitch:.319}
    if(id==='generator')return {center:[0,hubY+.641,-2.25],span:2.54,yaw:1.29,pitch:.403}
    if(id==='nacelle')return {center:[0,hubY+.32,-1.32],span:5.72,yaw:1.275,pitch:.398}
    if(id==='tower')return {center:[0,-3.61,-.82],span:Math.min(10.8,Math.max(6.2,aspect*10.8)),yaw:.77,pitch:.066}
    return {center:[0,-.23,.124],span:Math.max(11.7,16.66*Math.min(1,aspect)),yaw:.69,pitch:.14}
  }
  update()
  return {root,targets:{blades,nacelle,gearbox,generator,tower},update,view}
}
