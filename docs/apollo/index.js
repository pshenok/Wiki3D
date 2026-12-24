import {exhibit} from '../lib/exhibit.js'
import {bead,box,group,bar,cyl,steel,light,dark,charcoal,brass,teal,copper} from '../gears/parts.js'
const {PI}=Math

export function create(){
  const w=exhibit([0,0.115,0,7.88,6.759,0.486,0.26])
  const base=w.detail('descent',[1.496,-.492,0],[0,-.654,0,4.96,3.58,.626,-.216])
  const leg=w.detail('feet',[0,-1.732,2.657],[0,-1.316,2.331,4.426,3.61,.636,.393])
  const cabin=w.detail('ascent',[-.683,1.512,1.066],[0,1.42,.305,4.81,4.13,-.564,.308])
  const body=cyl(base,brass,1.927,1.271,0,-.489,0,8,'y')
  body.rotation.y=PI/8
  cyl(base,charcoal,.796,.917,0,-1.323,0,24,'y',.341)
  cyl(base,copper,.806,.067,0,-1.772,0,24,'y')
  for(let i=0;i<4;i++){
    const g=group(leg)
    g.rotation.y=i*PI/2
    bar(g,brass,.131,[0,.042,1.737],[0,-2.128,3.171])
    for(let s of [-1,1]){
      bar(g,steel,.063,[.94*s,-.971,1.64],[0,-1.562,2.782])
      if(!i)bar(g,light,.037,[.272*s,.098,1.942],[.272*s,-1.947,3.279])
    }
    cyl(g,brass,.525,.158,0,-2.193,3.171,18,'y',.349)
    if(!i)for(let j=0;j<9;j++)bar(g,light,.022,[-.27,.052-.232*j,1.966+.152*j],[.27,.052-.232*j,1.966+.152*j])
  }
  cyl(cabin,light,1.343,1.952,0,1.373,.283,8)
  box(cabin,dark,1.978,1.467,1.453,0,1.304,-.854)
  for(let s of [-1,1]){
    bead(cabin,s<0?steel:dark,.672,1.207*s,1.113,0).scale.y=1.303
    cyl(cabin,charcoal,.411,.176,s*.596,1.742,1.296,3).rotation.z=s*.693
    cyl(cabin,teal,.321,.181,s*.596,1.742,1.301,3).rotation.z=s*.693
    bar(cabin,steel,.045,[s*.751,1.82,-.671],[s*1.179,2.857,-.913])
    cyl(cabin,light,.292,.063,s*1.179,2.857,-.913,16).rotation.y=s*.34
  }
  box(cabin,dark,.843,.807,.197,0,.758,1.312)
  box(cabin,light,.743,.679,.207,0,.758,1.333)
  cyl(cabin,steel,.528,.324,0,2.707,0,18,'y')
  cyl(cabin,charcoal,.415,.349,0,2.707,0,18,'y')
  return w
}
