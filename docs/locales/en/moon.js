const source='NASA Science · Moon Phases'
const url='https://science.nasa.gov/moon/moon-phases/'
export const articles={
  sunlight:{
    name:'Sunlight',
    subtitle:'The Sun is off to the right',
    body:'Follow the gold arrows toward Earth. Press Step until the Moon sits between Earth and the Sun. The middle ray stops at the bright side of the Moon. The white dashed line shows where you would look from Earth. Which side would you see?\n\nExcept during a lunar eclipse, sunlight illuminates roughly half the Moon. As the Moon circles Earth, the illuminated hemisphere stays on the side facing the Sun.',
    source,url,related:['phases','earth']
  },
  earth:{
    name:'Earth',
    subtitle:'Where you stand matters',
    body:'Earth is the viewing point for the familiar lunar phases. At new moon the sunlit side of the Moon faces away from us. At full moon most of that same bright hemisphere faces us.\n\nReturn to the overview. The dotted line from Earth points toward the Moon. Select Moon phases to follow that line of sight through a complete cycle.',
    source,url,related:['phases','orbit']
  },
  phases:{
    name:'Moon phases',
    subtitle:'A month in 24 seconds',
    body:'This view follows the Moon from the direction of Earth. Use Step to visit eight phases in a 24-second cycle. When you pause, the percentage tells you how much of the disk looks sunlit from Earth. First and last quarter both show 50%. Which side is bright each time?\n\nThe growing part of the cycle is called waxing, and the shrinking part is waning. The same craters stay in view because the Moon turns once on its axis per orbit. After rotating, use Reset view to see the same phase from Earth again.',
    source,url,related:['orbit','sunlight','earth']
  },
  orbit:{
    name:'Orbit',
    subtitle:'Two ways to measure a month',
    body:'Press Step. The orange ring marks where the Moon was one step ago. Follow the orange arc to the Moon. How many steps bring it back to the same spot?\n\nOne trip around Earth relative to distant stars takes about 27.3 days. But by then Earth has also moved around the Sun. The Moon must travel a little farther to return to the same alignment with the Sun.\n\nThis diagram keeps the sunlight direction fixed. One circuit represents the longer cycle of about 29.5 days from new moon to new moon. The eight dots mark equal steps around a simplified circular path.',
    source,url,related:['phases','earth']
  }
}
