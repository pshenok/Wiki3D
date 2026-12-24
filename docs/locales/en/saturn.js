const source='NASA Science'
const url='https://science.nasa.gov/saturn/facts/'
export const articles = {
  saturn: {
    name: 'Saturn',
    subtitle: 'A banded gas giant',
    body: 'Turn the globe until the rings look like a line. You can now see the cloud bands running roughly parallel to the equator. Storms and fast winds shape these bands.\n\nMost of Saturn is hydrogen and helium. A spacecraft descending into its clouds would encounter increasing pressure and heat, with no solid surface to land on.',
    source, url, related: ['rings','titan','mimas']
  },
  rings: {
    name: 'Rings',
    subtitle: 'Ice in orbit',
    body: 'Turn the rings from a tilted view to an edge-on view. The main rings are typically only about 10 m thick, even though they span a vast distance.\n\nCountless pieces of ice and rock follow their own orbits. Look for the wide dark gap near the outer edge. This is the Cassini Division, which separates the A and B rings.',
    source, url, related: ['saturn','enceladus']
  },
  titan: {
    name: 'Titan',
    subtitle: 'Rain and rivers of methane',
    body: 'The orange haze hides the surface of Saturn’s largest moon. Sunlight breaks apart molecules in the upper atmosphere, setting off reactions that create this haze.\n\nOn the ground, the temperature is around −179 °C. Methane can fall as rain, carve channels and collect in lakes. Its role in the landscape resembles the role of water on Earth.',
    source, url:'https://science.nasa.gov/saturn/moons/titan/facts/', related: ['enceladus','saturn']
  },
  enceladus: {
    name: 'Enceladus',
    subtitle: 'An ocean under ice',
    body: 'Look at the south pole of this icy moon. Jets carry water vapor and tiny grains of ice through cracks in the frozen surface. A global ocean lies beneath the shell.\n\nMuch of this material falls back as snow. Some escapes into orbit around Saturn, supplying the faint E ring far beyond the bright rings in this model.',
    source, url:'https://science.nasa.gov/saturn/moons/enceladus/', related:['rings','titan','mimas']
  },
  mimas: {
    name: 'Mimas',
    subtitle: 'Herschel crater',
    body: 'Find the widest bowl on the moon. Herschel crater spans about 130 km, roughly one third of the diameter of Mimas. A peak rises from the middle of the crater floor.\n\nThe collision that carved this basin may have nearly split the moon apart. The model emphasizes the rim and central peak. The smaller craters are illustrative.',
    source, url:'https://science.nasa.gov/saturn/moons/mimas/', related:['enceladus','saturn']
  }
}
