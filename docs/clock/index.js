// Skeleton clock with a four-mesh model train. A rear cutaway reveals the
// first stage. The oscillator is illustrative, separate from the wheel train.
import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,box,cyl,plate,gear,trim,annulus,circle,steel,light,dark,charcoal,brass,copper,teal,tau} from '../gears/parts.js'
const gilt=paint(0xeac07e,.58,.28),gold=paint(0xc68645,.58,.29)
const midnight=paint(0x142a46,.48,.36),gunmetal=paint(0x394c62,.57,.34)
const blue=paint(0x1c7899,.52,.28),coral=paint(0xff553b,.24,.27)
const ruby=paint(0x9e2138,.33,.22),lum=paint(0xa4fff0,.11,.34)

function casework(g){
  const wall=group(g,null,0,0,-.16)
  annulus(wall,gunmetal,3.95,4.54,1.48,0,.075)
  for(const z of [-.518,.53])trim(wall,gilt,4.526,.067,0,0,z,104)
  annulus(wall,gold,3.78,4.518,.142,.69,.04)
  annulus(wall,midnight,3.628,4.341,.229,.68,.025)
  trim(wall,gilt,4.396,.055,0,0,.763,108)
  trim(wall,gilt,3.63,.029,0,0,.762,98)
  trim(wall,steel,3.97,.051,0,0,-.67,88)
  circle(60,4.167,(x,y,a,i)=>{
    const mark=group(wall,null,0,0,.803)
    mark.rotation.z=a
    if(i%5){
      box(mark,light,.146,.028,.018,4.167,0,0)
    }else{
      const width=i%15?.13:.19
      for(const v of i===15?[-.105,.105]:[0]){
        const w=i===15?.13:width
        box(mark,gilt,.535,w,.086,3.977,v,0)
        box(mark,lum,.348,w*.53,.031,3.976,v,.046)
      }
    }
  })
  cyl(g,gold,.32,.53,4.658,0,-.154,28,'x')
  cyl(g,gunmetal,.46,.33,4.914,0,-.154,28,'x')
  for(let i=0;i<4;i++)cyl(g,gilt,.473,.038,4.815+i*.081,0,-.154,28,'x')
  cyl(g,blue,.338,.082,5.073,0,-.154,28,'x')
  // The back plate doubles as a dark backdrop for the open dial.
  const back=group(g)
  cyl(back,midnight,4.132,.119,0,0,-.997,92)
  for(let i=0;i<5;i++)trim(back,gunmetal,3.061+i*.164,.018,0,0,-.927,94)
  circle(12,3.546,(x,y,a,i)=>{
    cyl(back,i%3===0?brass:steel,.1,.045,x,y,-.89,14)
    box(back,midnight,.114,.033,.026,x,y,-.864).rotation.z=a+.62
  },Math.PI/12)
  return back
}

function makeHand(parent,length,width,z,mat,inlay){
  const g=group(parent,[0,length*.84,0],0,0,z)
  const s=new T.Shape()
  s.moveTo(-width*.60,-.435)
  s.lineTo(-width,.276)
  s.lineTo(-width*.71,length-.375)
  s.lineTo(0,length)
  s.lineTo(width*.71,length-.375)
  s.lineTo(width,.276)
  s.lineTo(width*.60,-.435)
  s.closePath()
  plate(g,mat,s,.091,0,0,0,.014,-.014)
  box(g,midnight,width*1.197,length-.857,.03,0,(length-.013)*.5,.054)
  box(g,inlay,width*.678,length-1.012,.029,0,(length-.007)*.5,.078)
  return g
}

function oscillator(parent){
  const block=group(parent,[0,-.872,.14],.03,-2.588,.04)
  const wheel=group(block)
  annulus(wheel,gilt,.766,.908,.112)
  trim(wheel,brass,.897,.036,0,0,.026)
  circle(12,.828,(x,y,a,i)=>{
    cyl(wheel,i?gunmetal:coral,.043,.136,x,y,0,10)
    if(i%4===0)box(wheel,blue,.783,.107,.071,.46*Math.cos(a),.46*Math.sin(a),-.045).rotation.z=a
  })
  cyl(wheel,steel,.139,.198)
  cyl(wheel,ruby,.082,.055,0,0,.115,16)
  // Wind a ribbon into a spiral. The rim end stays pinned while the inner
  // end follows the wheel, so the spring changes curvature in each swing.
  const spiral=new T.BufferGeometry()
  const samples=160,points=new T.BufferAttribute(new Float32Array(6*(samples+1)),3)
  const indices=[]
  for(let i=0;i<samples;i++)indices.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)
  spiral.setAttribute('position',points)
  spiral.setIndex(indices)
  const ink=light.clone()
  ink.side=T.DoubleSide
  mesh(block,ink,spiral)
  cyl(block,copper,.053,.137,.676,0,.086,12)
  const animate=t=>{
    const angle=1.33*Math.sin(4.8*t)
    wheel.rotation.z=angle
    for(let i=0;i<=samples;i++){
      const k=i/samples,a=(1-k)*(5*tau+angle),r=.117+.559*k
      points.setXYZ(2*i,r*Math.cos(a),r*Math.sin(a),.093)
      points.setXYZ(2*i+1,(r+.023)*Math.cos(a),(r+.023)*Math.sin(a),.093)
    }
    points.needsUpdate=true
    spiral.computeVertexNormals()
  }
  return {block,animate}
}

function train(parent){
  const g=group(parent,[2.86,.635,-.23])
  const distance=2.046
  function wheel(x,y,z,n,other,mat){
    const unit=2*distance/(n+other),r=n*unit*.50
    const m=group(g,null,x,y,z)
    const small=n<20
    gear(m,mat,n,unit,.123,small?r*.49:r*.829)
    if(small)cyl(m,mat,r*.61,.101)
    else{
      cyl(m,mat,.267,.156)
      circle(6,.52*r,(u,v,a,i)=>{
        box(m,mat,.78*r,.099,.092,u,v,0).rotation.z=a
        cyl(m,i?dark:coral,.044,.128,u*1.717,v*1.717,0,10)
      })
      trim(m,mat,r*.822,.026,0,0,.039,68)
    }
    return m
  }
  function reduction(angle,z,a,b,c,d,first,second){
    const x=distance*Math.cos(angle),y=distance*Math.sin(angle)
    const pinion=wheel(0,0,z,a,b,steel)
    const counter=wheel(x,y,z,b,a,first)
    const driver=wheel(x,y,z+.208,c,d,steel)
    const output=wheel(0,0,z+.208,d,c,second)
    cyl(g,dark,.114,.579,x,y,z+.091)
    for(const face of [-1,1]){
      const k=z+.099+face*.302
      cyl(g,gilt,.187,.084,x,y,k,20)
      cyl(g,ruby,.108,.105,x,y,k,16)
    }
    return rotation=>{
      pinion.rotation.z=rotation
      const turn=angle+Math.PI+((angle-rotation)*a-Math.PI)/b
      driver.rotation.z=counter.rotation.z=turn
      output.rotation.z=angle+((angle+Math.PI-turn)*c-Math.PI)/d
      return output.rotation.z
    }
  }
  const seconds=reduction(Math.PI-.144,-.707,12,72,8,80,gilt,blue)
  const minutes=reduction(.192,-.271,14,42,12,48,steel,gold)
  cyl(g,steel,.148,1.56,0,0,-.082,24)
  cyl(g,midnight,.215,.367,0,0,.147,24)
  return {g,rotate:turn=>minutes(seconds(turn))}
}

export function create(){
  const root=new T.Group()
  const movement=train(root),back=casework(movement.g)
  const oscillatorPart=oscillator(root)
  const hour=makeHand(root,2.49,.182,.342,gilt,light)
  const minute=makeHand(root,3.429,.125,.519,steel,lum)
  const second=group(root,[0,3.062,0],0,0,.684)
  box(second,coral,.058,4.307,.049,0,1.397,0)
  trim(second,coral,.138,.035,0,-.869,0,28)
  cyl(second,midnight,.232,.133)
  cyl(second,gilt,.168,.162)
  cyl(second,ruby,.097,.191)
  function update(t=0,id=''){
    const seconds=10*3600+9*60+24+5*t
    const phase=-tau*seconds/60
    second.rotation.z=phase
    minute.rotation.z=phase/60
    hour.rotation.z=phase/720
    movement.rotate(phase)
    oscillatorPart.animate(t)
    back.visible=id!=='gears'
  }
  function view(id){
    if(id==='gears')return {center:[0,.12,-.371],span:8.16,yaw:Math.PI-.234,pitch:.219}
    if(id==='balance')return {center:[.03,-2.588,.072],span:2.72,yaw:.12,pitch:-.21}
    if(id==='hour')return {center:[-1.04*Math.sin(hour.rotation.z),1.04*Math.cos(hour.rotation.z),.392],span:5.16,yaw:.18,pitch:.197}
    if(id==='minute')return {center:[-1.22*Math.sin(minute.rotation.z),1.22*Math.cos(minute.rotation.z),.506],span:6.32,yaw:-.175,pitch:.09}
    if(id==='second')return {center:[0,0,.513],span:8.25,yaw:.013,pitch:.043}
    return {center:[.166,0,0],span:10.61,yaw:.327,pitch:.237}
  }
  update()
  return {root,targets:{hour,minute,second,gears:movement.g,balance:oscillatorPart.block},update,view}
}
