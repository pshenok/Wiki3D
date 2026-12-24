import {bird,white,slate} from '../lib/avian.js'
const {sqrt,exp}=Math
export function create(){
  const {detail,egg,face,bill,fold,legs,tube,finish}=bird(1.13,0.18)
  const beak=detail('bill',0,1.326,2.158,2.436,.95,.74)
  const skull=detail('head',0,1.53,.828,2.45)
  const wings=detail('wings',.62,.012,-.52,3.2)
  const pale=0xffb9ce,salmon=0xff6397,red=0xce3057
  egg(wings,pale,.03,-.32,.75,.817,1.529,.22)
  egg(wings,0xf88960,-.267,-1.742,.44,.147,.58,.21)
  fold(wings,.102,-.589,.587,1.54,.27,salmon,pale)
  for(const d of [-1,1])egg(wings,red,.334,.043,.19,.23,.512,.25,d*.736)
  legs(wings,0x923d4c,.332,-.434,-.053,-2.242,.247)
  tube(skull,[[0,.32,.614],[0,1,.94],[0,1.379,.467],[0,1.78,.887]],t=>.389-.187*t,white)
  face(skull,1.742,1,.333,0xb4cc89,0xbc2930)
  bill(beak,1.182,2.132,t=>[1.695-.423*t,(.143+.109*(1-t)**4+.24*exp(-((t-.864)**2)*55))*sqrt(1-t**16),.16-.135*t,.052*(1-t**10)],0xaba390,slate)
  return finish()
}
