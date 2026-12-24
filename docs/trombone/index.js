import * as T from '../lib/three.module.min.js'
import {group,mesh,paint,cyl,bar,trim,dark,brass,copper} from '../gears/parts.js'

export function create(){
  const root=new T.Group(),gold=paint(0xfbb03c,.721,.214),silver=paint(0xe6f4fb,.749,.139)
  const bell=group(root,[.414,1.96,-.37]),slide=group(root,[2.64,-.506,.431]),mouthpiece=group(root,[-2.334,.167,.401])
  // Profile coordinates are [distance along X, radius].
  function turn(g,m,profile,y,z){
    const geo=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),59).rotateZ(-Math.PI/2)
    m=m.clone();m.side=T.DoubleSide
    return mesh(g,m,geo,0,y,z)
  }
  function bend(g,r,fn){
    const curve=new T.CatmullRomCurve3(Array.from({length:51},(_,i)=>new T.Vector3(...fn(Math.PI*i/50))))
    mesh(g,gold,new T.TubeGeometry(curve,52,r,18))
  }
  turn(mouthpiece,silver,[[-2.724,.193],[-2.663,.219],[-2.524,.198],[-2.429,.131],[-2.17,.105],[-1.879,.073]],.21,.44)
  trim(mouthpiece,silver,.216,.038,-2.706,.21,.44).rotation.y=Math.PI/2
  cyl(mouthpiece,dark,.112,.026,-2.464,.21,.44,28,'x')
  for(const y of [.21,-.558]){
    bar(mouthpiece,silver,.081,[-2.105,y,.44],[1.351,y,.44],22)
    bar(slide,gold,.107,[-1.578,y,.44],[2.702,y,.44],26)
    for(const x of [-1.575,2.639])cyl(slide,copper,.138,.169,x,y,.44,28,'x')
  }
  bend(slide,.106,a=>[2.7+.384*Math.sin(a),-.174+.384*Math.cos(a),.44])
  bar(slide,gold,.074,[-1.443,.21,.44],[-1.443,-.558,.44])
  bar(mouthpiece,gold,.076,[-1.92,.21,.44],[-1.92,-.558,.44])
  bar(bell,gold,.091,[-3.009,-.558,.44],[-2.069,-.558,.44])
  bend(bell,.096,a=>[-3.008-.944*Math.sin(a),.316-.874*Math.cos(a),.014+.426*Math.cos(a)])
  turn(bell,gold,[[-3.013,.093],[-1.833,.106],[-.824,.137],[-.247,.177],[.191,.241],[.394,.295],
    [.552,.377],[.673,.492],[.764,.647],[.823,.817],[.852,1.007]],1.19,-.412)
  trim(bell,brass,1.008,.036,.858,1.19,-.412,88).rotation.y=Math.PI/2
  bar(bell,gold,.07,[-2.023,-.558,.44],[-2.023,1.19,-.412])
  bar(bell,gold,.067,[-3.002,-.558,.44],[-3.002,1.19,-.412])
  cyl(bell,copper,.195,.151,-3.003,.316,.014)
  cyl(bell,brass,.149,.171,-3.003,.316,.014)
  function update(t=0){slide.position.x=1.191*(1-Math.cos(t*1.17))}
  function view(id,aspect=1){
    const [x,y,z,size,yaw,pitch,ratio=1]=({
      all:[.525,.707,.057,11.226,.608,.259,1.892],
      slide:[slide.position.x+.564,-.141,.44,5.994,.27,.229,1.789],
      mouthpiece:[-2.44,.147,.44,1.861,-.924,.234],
      bell:[.322,1.207,-.378,3.245,1.216,.273]
    })[id||'all']
    return {center:[x,y,z],span:size/Math.min(ratio,Math.max(1,aspect)),yaw,pitch}
  }
  update()
  return {root,targets:{mouthpiece,slide,bell},update,view}
}
