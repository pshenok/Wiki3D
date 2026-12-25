// User-facing messages. Keys remain stable across translations.
export const ui = {
  lang:'en', language:'Language', site:'Wiki3D — The open 3D encyclopedia',
  description:'Explore the human body, space, the natural world and machines in a connected 3D encyclopedia.',
  subjects:'Sections', search:'Search Wiki3D', searchHint:'Search across all sections', saved:'Bookmarks', help:'Help and credits',
  controls:'Model controls', canvas:'Drag to rotate. Use the arrow keys to turn, Shift plus an arrow key to move, and plus or minus to zoom. Space toggles playback or rotation.',
  playing:'Playing', paused:'Paused', rotating:'Rotating', rotationPaused:'Rotation paused',
  stepKey:'Press the period key to advance one step.',
  layers:'Model layers', articles:'Articles', all:'All articles', zoomIn:'Zoom in', zoomOut:'Zoom out',
  full:'Full body', torso:'Upper body', reset:'Reset view', fullScreen:'Full screen', exit:'Exit full screen',
  rotate:'Rotate', play:'Play', pause:'Pause', labels:'Labels', context:'In body', home:'Overview',
  close:'Close', save:'Add bookmark', remove:'Remove bookmark', temporary:'Storage unavailable. Changes may be lost when you leave this page.',
  how:'How it works', related:'Related articles', more:'In other topics', source:'Source',
  empty:'No bookmarks yet', emptyHint:'Open an article and select the bookmark next to its title. Bookmarks stay in this browser.',
  none:'No matches', noneHint:'Try “heart”, “Saturn” or “water”.', error:'Could not load the model. Reload the page to try again.',
  layersList:{all:'Overview',organs:'Organs',skeleton:'Skeleton',muscles:'Muscles',vessels:'Blood vessels'},
  short:{brain:'Brain', small:'Small intestine', colon:'Large intestine',mandible:'Jaw', deltoid:'Deltoid', upperarm:'Upper arm',
    chest:'Pectorals',abs:'Abs',forearm:'Forearm',hands:'Hand', feet:'Foot',calf:'Calf',shin:'Shin',femur:'Femur', thigh:'Thigh',back:'Back'},
  human:{tab:'Human body',compact:'Body',title:'Human body',field:'Anatomy'},
  solar:{tab:'Solar System',compact:'Space',title:'Solar System',field:'Astronomy',note:'Sizes and distances are illustrative. One Earth year takes 96 seconds.'},
  molecules:{tab:'Molecules',compact:'Molecules',title:'Molecules',field:'Chemistry',note:'The spheres represent atoms. The rods show the bonds between them.',
    legend:{H:'Hydrogen',C:'Carbon',O:'Oxygen',N:'Nitrogen'}},
  engine:{tab:'Engine',compact:'Engine',title:'Four-stroke engine',field:'Engineering',note:'A single cylinder in slow motion. Follow the piston through two turns of the crankshaft.',
    phases:['Intake', 'Compression', 'Power stroke', 'Exhaust']},
  tips:[
    'Drag the model to turn it. Use the scroll wheel or pinch to zoom. Hold Shift while dragging or use two fingers to move the view.',
    'Pick an object or label to open its article. Select Overview to return to the model, or Explore to browse all topics. Search works across subjects.',
    'In Human body, move the model up to see the legs or select Full body. Select In body on an article to see where a structure sits.',
  ],
  keys:'Keyboard', keyboard:'Use the arrow keys to rotate, + and − to zoom, / to search, 0 to reset the view and Esc to return. With the model focused, hold Shift and press an arrow key to pan. Press Space to toggle playback or rotation. On models with a Step button, press the period key (.) to advance one step.',
  about:'About Wiki3D', aboutText:'Wiki3D is a visual encyclopedia. The models are simplified for learning. Anatomy uses selected structures from an adult male reference. The heartbeat is illustrative. Planet sizes, positions and distances are schematic. Engine motion is slowed down. Biological, geological and mechanical models are schematic. Molecular models show bonds and geometry at different display scales.',
  credits:'Materials and licenses',
  creditLines:[
    'BodyParts3D © The Database Center for Life Science, adapted by <a href="https://github.com/MervinR07/open-anatomy-3d">open-anatomy-3d</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. <a href="lib/credits.txt">Upstream attribution</a>.',
    'Lung lobes and head surface from <a href="https://github.com/Z-Anatomy/Models-of-human-anatomy">Z-Anatomy</a> by Gauthier Kervyn, Marcin Zielinski and contributors, based on BodyParts3D, via a <a href="https://github.com/SeemaBansal1/3d-human-body-anatomy">web conversion</a>. We adapted meshes, alignment, colors, lighting and materials. The combined <a href="model.bin" download>anatomy model</a> and its renders are available under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.',
    'Land outlines from <a href="https://www.naturalearthdata.com/">Natural Earth</a>. Orbital periods from <a href="https://ssd.jpl.nasa.gov/planets/phys_par.html">NASA JPL</a>.',
    '<a href="lib/three.txt">Three.js</a> · <a href="lib/MIT.txt">meshoptimizer</a> · <a href="lib/lucide.txt">Lucide</a> · <a href="fonts/OFL.txt">Manrope</a>'
  ]
}
