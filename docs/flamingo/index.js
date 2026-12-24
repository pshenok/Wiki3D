import {bird,ink} from '../lib/avian.js'
export function create(){
  const {detail,egg,face,bill,fold,legs,tube,finish}=bird(1.13,0.18)
  const neck=detail('neck',0,1.6,.63,3.54)
  const beak=detail('bill',0,2.28,1.84,2.31)
  const stilts=detail('legs',0,-1.65,-.12,4.08,.83)
  const pink=0xff87a3,blush=0xffbdc6,rose=0xeb4364
  egg(neck,pink,.105,-.23,.65,.712,1.343,.12)
  egg(neck,ink,-.1,-1.233,.386,.226,.703,.18)
  fold(neck,.06,-.479,.49,1.28,.16,rose,pink)
  tube(neck,[[0,.19,.68],[0,.96,1.15],[0,1.814,.421],[0,2.56,.612],[0,2.695,1.124]],t=>.149+.133*(1-t)**4,pink,54,16)
  face(beak,2.68,1.21,.375,blush)
  bill(beak,1.41,.665,t=>[2.61-.197*t,.218-.039*t,.206,.156],blush,pink)
  tube(beak,[[0,2.47,1.936],[0,2.352,2.102],[0,1.91,2.26],[0,1.827,2.211]],t=>.189*(1-t**3),ink,29,16)
  legs(stilts,0xed687b,.232,-.38,-.065,-3.417,.182,true)
  return finish()
}
