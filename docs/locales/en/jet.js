export const articles={
  fan:{
    name:'Fan',subtitle:'Two paths for incoming air',
    body:'The broad blades at the front accelerate incoming air. Follow the turquoise streaks through the large outer channel. That air bypasses the hot core and provides much of the thrust in a high-bypass turbofan.\n\nAir closer to the center enters a smaller passage leading to the compressor. A shaft running through the engine lets a turbine near the back drive the fan.',
    source:'NASA Glenn · Turbofan thrust',
    url:'https://www.grc.nasa.gov/WWW/K-12/airplane/turbfan.html',
    related:['compressor','turbine','nozzle']
  },
  compressor:{
    name:'Compressor',subtitle:'Raising air pressure in stages',
    body:'Look for rows of silver blades behind the fan. The rotors add energy to the air, and fixed vanes called stators redirect it for the next row. Slowing the flow in widening passages raises its static pressure.\n\nThe blades become shorter toward the combustor. As the air becomes denser, a smaller passage can carry the same mass each second at a similar speed.',
    source:'NASA Glenn · Axial compressors',
    url:'https://www.grc.nasa.gov/WWW/K-12/VirtualAero/BottleRocket/airplane/caxial.html',
    related:['fan','combustor']
  },
  combustor:{
    name:'Combustor',subtitle:'Adding energy to compressed air',
    body:'The orange chambers sit between two sets of rotating blades. Fuel mixes with compressed air and burns continuously. The hot gas leaving these chambers flows toward the turbine.\n\nThis example uses a ring of individual chambers. Turn the model to see their arrangement around the central shaft. Other engines use a single continuous ring-shaped chamber.',
    source:'NASA Glenn · Combustor',
    url:'https://www.grc.nasa.gov/www/k-12/VirtualAero/BottleRocket/airplane/burner.html',
    related:['compressor','turbine']
  },
  turbine:{
    name:'Turbine',subtitle:'Power for two shafts',
    body:'As hot gas expands through the turbine, it turns the blades and supplies mechanical power. The blades nearest the orange chambers drive the compressor. The later rows drive the large front fan.\n\nThese assemblies can spin at different speeds because one shaft runs inside the other. The model simplifies the shaft connections and slows both assemblies down.',
    source:'NASA Glenn · Power turbine',
    url:'https://www.grc.nasa.gov/www/k-12/airplane/powturb.html',
    related:['combustor','fan','nozzle']
  },
  nozzle:{
    name:'Nozzle',subtitle:'Accelerating the exhaust',
    body:'The silver cone at the back sits inside the core nozzle. The hot gas flows through the gap around the cone. As the gas expands through the nozzle, some of its remaining energy becomes directed motion.\n\nThe yellow streaks indicate the core exhaust. The cooler bypass air leaves through a separate opening farther forward. Both streams contribute to the thrust.',
    source:'NASA Glenn · Nozzles',
    url:'https://www.grc.nasa.gov/WWW/K-12/VirtualAero/BottleRocket/airplane/nozzle.html',
    related:['turbine','fan']
  }
}
