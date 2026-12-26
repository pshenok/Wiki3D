const {sin,cos}=Math
// Each red cell has an unbroken rim and two shallow central depressions.
export function redCell(angle,q){
  const r=.49*Math.abs(sin(angle))
  const h=.099*cos(angle)*(1+3.11*sin(angle)**2)
  return [r*cos(q),r*sin(q),h]
}
