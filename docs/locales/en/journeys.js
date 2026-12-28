// Each prompt appears alongside its article. Keep prompts in stop order.
export const journeys={
  label:'Journeys', guide:'Guided journey', start:'Start journey', resume:'Resume', replay:'Start again',
  question:'Quick check', finish:'Quick check', back:'Back', next:'Next', stop:'Stop', stops:'stops', of:'of',
  complete:'Completed', retry:'Try again', all:'All journeys', contents:'View stops', partOf:'Explore this journey',
  done:'Journey complete', allDone:'You’ve completed every journey on this device!', onward:'Next journey', view:'View journey', active:'In progress',
  intro:'Follow a question across several models. Pick up where you left off on this device.',
  vision:{
    title:'How we see',
    description:'Follow light from a prism to the eye, then trace a signal along a nerve cell.',
    prompts:[
      'Trace the colors back to one beam. When that light enters your eye, which part adjusts its focus?',
      'Find the curved surfaces of the lens. Light travels through it toward a layer at the back of the eye.',
      'This is where light becomes a signal. Look for the point where the nerve leaves the eye.',
      'The optic nerve bundles the long fibers of many cells. Zoom in on just one of those fibers next.',
      'Start at the cell body and find the branching tips at the far end. Select Close-up to isolate the axon.'
    ],
    quiz:{
      ask:'Which part of the eye converts light into signals that travel toward the brain?',
      choices:['Lens','Retina','Optic nerve'],correct:1,
      hints:['The lens focuses light. Look farther back in the eye.','Photoreceptors in the retina respond to light. The optic nerve carries signals toward the brain.','The nerve carries signals that have already started in a light-sensitive layer.']
    }
  },
  wind:{
    title:'From wind to motion',
    description:'Trace the path from a turning blade to electricity and back to a spinning shaft.',
    prompts:[
      'Watch the blade tips travel around the hub. Their motion turns a shaft inside the turbine.',
      'Compare the speeds of the two gears. Another way to change shaft speed uses gears that orbit a central gear.',
      'Follow the dot on one gear as it spins and circles the center. Now return to the turbine to see what its gears drive.',
      'The spinning shaft helps generate electricity. What would happen if we supplied electricity to a motor instead?',
      'Trace the copper winding around the core. Here the electrical input produces motion.'
    ],
    quiz:{
      ask:'In the turbine gearbox, a 30-tooth gear drives a 15-tooth gear. How many turns does the smaller gear make for one full turn of the larger one?',
      choices:['Half a turn','One turn','Two turns'],correct:2,
      hints:['The smaller gear turns faster. Count how many groups of 15 fit into 30.','Equal speeds would require the same number of teeth.','Thirty teeth pass the contact point. That moves the 15-tooth gear through two full turns.']
    }
  },
  shadow:{
    title:'Inside an eclipse',
    description:'Stand in the Moon’s shadow and see why a solar eclipse looks different from place to place.',
    prompts:[
      'Imagine looking toward this light source from Earth. What happens when the Moon passes between the two?',
      'Rotate the scene to line up the three bodies. Notice the two regions of shadow behind the Moon.',
      'Follow the central shadow toward Earth. Inside it, the Moon hides the entire disk of the Sun.',
      'Move to the wider shadow. From here, part of the bright disk remains visible.',
      'Press Step to follow the dark spot. When a gold dot disappears into the shadow, what would someone there see?'
    ],
    quiz:{
      ask:'Where on Earth would you see a total solar eclipse in this model?',
      choices:['Inside the umbra','In the penumbra','Outside both shadows'],correct:0,
      hints:['The umbra is the part of the Moon’s shadow where it completely covers the Sun’s bright disk.','In the penumbra, the Moon covers only part of the disk.','Outside the shadow, the Moon does not cover the Sun. Look for the darkest region.']
    }
  },
  breath:{
    title:'A single breath',
    description:'Follow oxygen through the lungs and heart to the folds inside a cell.',
    prompts:[
      'Use In body to see how the lungs fit around the heart. Oxygen passes from inhaled air into blood.',
      'Find the vessels at the top. One circuit carries blood to the lungs and the other delivers oxygen to tissues.',
      'Change scale and count the atoms in one oxygen molecule. Next, look inside a cell that uses it.',
      'Find the folds in the inner membrane. Oxygen plays a role in the process that produces ATP here.'
    ],
    quiz:{
      ask:'What do the folds in the inner membrane of a mitochondrion provide?',
      choices:['More space to store air','More surface for proteins involved in ATP production','A route for blood to flow through the cell'],correct:1,
      hints:['The lungs exchange gases. The folds inside a mitochondrion serve another purpose.','The folds pack a large membrane area into a small volume. Energy-converting proteins sit in this membrane.','Blood travels through vessels. These much smaller folds sit inside cells.']
    }
  },
  magma:{
    title:'Rock in motion',
    description:'Trace molten rock from deep inside Earth to a cooling lava flow.',
    prompts:[
      'Compare the thickness of the mantle with the crust. Only a small part of the mantle melts to form magma.',
      'Find the glowing pocket within the crust. Which route connects this pocket to the surface?',
      'Follow the passage through the cone. The material gets a new name when it reaches the surface.',
      'Trace a flow down the flank. Once it cools, the rock becomes part of Earth’s outer shell.',
      'Zoom back out to see the thin shell that holds the entire landscape you just explored.'
    ],
    quiz:{
      ask:'What determines when flowing magma is called lava?',
      choices:['It starts to glow','It cools inside a reservoir','It reaches the surface'],correct:2,
      hints:['Molten rock can glow underground too. Think about its location.','Inside the reservoir the molten material is still magma.','Molten rock underground is magma. When it erupts onto the surface, it is called lava.']
    }
  },
  leaf:{
    title:'Sunlight to sugar',
    description:'Zoom from the Sun into a leaf and find where the carbon in plant sugars comes from.',
    prompts:[
      'Light carries energy from the Sun to Earth. In a leaf, tiny green structures capture some of that energy.',
      'Look for stacks inside the chloroplast. Light supplies energy, but the carbon in sugars has to come from elsewhere.',
      'Find the carbon atom between two oxygen atoms. A plant takes in this gas through tiny openings in its leaves.',
      'The oxygen a plant releases during photosynthesis comes from water. Count the atoms in the molecule it releases.'
    ],
    quiz:{
      ask:'Which molecule supplies the carbon a plant uses to make sugars during photosynthesis?',
      choices:['Carbon dioxide','Oxygen','Water'],correct:0,
      hints:['The carbon in carbon dioxide becomes part of the sugars a plant makes.','An oxygen molecule contains only oxygen atoms. Look for a molecule with a carbon atom.','Water contains hydrogen and oxygen. The plant also takes in a gas from the air.']
    }
  },
  hearing: {
    "title": "How we hear",
    "description": "Follow a sound wave from a vibrating speaker to the cells that turn motion into a nerve signal.",
    "prompts": [
      "Press Step to move the gold cone. Compare it with the gray frame. Which part stays still?",
      "Follow the gold dot for eight steps. Does it travel to the right with the crowded bands of blue dots?",
      "Find the white rim around the blue membrane. Press Step and watch the first bone. Does it move with the rim or with the center?",
      "Follow the chain of three tiny bones. The last one presses against a window in the inner ear.",
      "Inside the spiral, moving fluid bends tiny structures on sensory hair cells. What leaves the spiral?",
      "Press Step to follow the bright blue ring along the yellow nerve. Is the electrical signal moving toward the spiral or away from it?"
    ],
    "quiz": {
      "ask": "Where do sensory hair cells turn a sound vibration into an electrical signal?",
      "choices": [
        "Eardrum",
        "Middle ear bones",
        "Cochlea"
      ],
      "correct": 2,
      "hints": [
        "The eardrum vibrates and sets a tiny bone in motion. Follow the movement farther in.",
        "The bones pass movement to a fluid-filled spiral in the inner ear.",
        "Hair cells in the cochlea respond to movement. Their electrical signals lead to impulses in the auditory nerve."
      ]
    }
  },
  flight: {
    "title": "What drives a jet fan?",
    "description": "Trace two streams of air through a turbofan and find the shaft that powers its largest blades.",
    "prompts": [
      "Wind turns these blades. Now look at a machine that turns blades to push air.",
      "Follow the outer stream past the core. Then find the narrower passage near the center of the fan.",
      "Look at the rows of blades behind the fan. As pressure rises, the space the air needs shrinks.",
      "Locate the ring of orange chambers. Hot gas flows out toward a second set of blades.",
      "Trace the shaft from the later turbine stages back toward the fan. Where does the gas go next?",
      "Find the yellow streaks behind the central cone. Compare this exhaust with the cooler air flowing around it."
    ],
    "quiz": {
      "ask": "Which part sends mechanical power back to the fan through a shaft?",
      "choices": [
        "Turbine",
        "Combustor",
        "Nozzle"
      ],
      "correct": 0,
      "hints": [
        "Expanding gas turns the turbine. A shaft carries that rotation to the fan.",
        "Fuel burns here. Look just downstream for the rotating part.",
        "The nozzle accelerates the exhaust. Look for blades upstream of the nozzle."
      ]
    }
  },
  structure: {
    "title": "One element, three forms",
    "description": "Start with a geometric solid and see how carbon can form a rigid framework, sheets or a hollow cage.",
    "prompts": [
      "Count the corners of this solid. Imagine placing one neighbor at each corner around an atom in the center.",
      "Follow the four bonds outward. Can you see the same arrangement around a carbon atom in diamond?",
      "Find the central blue atom and count its nearest neighbors. Now compare it with a single sheet of graphite.",
      "Turn the layers edge-on. Inside one layer, each carbon atom has three bonded neighbors.",
      "Look for five-sided rings among the six-sided ones. Together they let the surface curve into a closed cage."
    ],
    "quiz": {
      "ask": "In which structure does each interior carbon atom bond to four neighbors?",
      "choices": [
        "Graphite",
        "Diamond",
        "C₆₀ fullerene"
      ],
      "correct": 1,
      "hints": [
        "In the plane of a graphite sheet, each carbon bonds to three neighbors.",
        "Four bonds point toward the corners of a tetrahedron and continue in all three dimensions.",
        "Each carbon in the cage has three neighbors. Look for the tetrahedral framework."
      ]
    }
  },
  light: {
    "title": "Why the Moon changes shape",
    "description": "Follow energy out of the Sun and see how an orbit changes our view of the Moon’s bright side.",
    "prompts": [
      "Start in the bright core. Nuclear fusion supplies energy that travels toward the surface.",
      "Follow a point as it changes direction. Energy crosses this dense layer in many short steps.",
      "Trace a loop of moving plasma. Rising and sinking material transports energy toward the surface.",
      "Most of the sunlight we see comes from here. Follow it to a small world orbiting Earth.",
      "Compare the direction of sunlight with the line from Earth to the Moon. Watch that angle change.",
      "Look from Earth as a crescent grows. How much of the illuminated half do you see at full moon?"
    ],
    "quiz": {
      "ask": "What causes the usual sequence of lunar phases?",
      "choices": [
        "Earth’s shadow sweeps across the Moon",
        "The Sun brightens and dims each month",
        "Our view of the Moon’s sunlit half changes"
      ],
      "correct": 2,
      "hints": [
        "Earth’s shadow reaches the Moon during a lunar eclipse. Watch how the Moon moves throughout an ordinary orbit.",
        "Watch the direction of the incoming light. It stays almost the same as the Moon goes around Earth.",
        "At full moon we see almost all the illuminated half. At new moon it faces away from us."
      ]
    }
  },
  growth: {
    "title": "A bean wakes up",
    "description": "Watch a root emerge, find the seed’s food reserves and look inside the cells of a new leaf.",
    "prompts": [
      "Find the brown covering. Watch where it opens as the embryo begins to grow.",
      "Look inside the coat for two thick halves. Their reserves support growth before the leaves open.",
      "Follow the first root downward. Notice where smaller side roots begin to branch off.",
      "Look above the seed leaves. The first true leaves begin to unfold at the top of the shoot.",
      "Find the green structures inside this example of a plant cell. They capture light energy for photosynthesis."
    ],
    "quiz": {
      "ask": "What feeds the young bean before its leaves can supply enough sugar?",
      "choices": [
        "Reserves in the cotyledons",
        "Soil taken in through the seed coat",
        "Sunlight stored in the first root"
      ],
      "correct": 0,
      "hints": [
        "The thick seed leaves hold food reserves that support the embryo as it grows.",
        "The seed coat protects the embryo. Look at the paired structures just inside it.",
        "The first root takes up water. Look for food stored inside the seed."
      ]
    }
  },
  ratios: {
    "title": "Counting turns",
    "description": "Compare a bicycle chain with a clock’s gears. Find out how one turn can become two or just a fraction.",
    "prompts": [
      "Find the gold mark on the large wheel and follow it for one turn. How many teeth pass the chain?",
      "Track one orange link between the two wheels. Each tooth advances the chain by one pitch.",
      "Watch the rear mark while the front wheel turns once. The smaller wheel has half as many teeth.",
      "Compare the small pinion with the large gear. What happens to speed when a smaller gear drives a larger one?",
      "Watch this hand cross the marks. One full turn of the minute hand takes one displayed hour.",
      "In that same hour the shorter hand moves just one hour mark. Count the marks around the dial."
    ],
    "quiz": {
      "ask": "The chainring has 32 teeth and the rear sprocket has 16. How often does the rear sprocket turn in one full crank revolution?",
      "choices": [
        "Half a turn",
        "Two turns",
        "One turn"
      ],
      "correct": 1,
      "hints": [
        "Compare how much chain passes in 32 teeth with the amount needed to travel around 16 teeth.",
        "The chain advances 32 pitches. At 16 teeth per revolution, that gives two full turns.",
        "Both wheels move the same length of chain, but the smaller wheel needs fewer links for one turn."
      ]
    }
  },
  counting: {
    "title": "How computers add",
    "description": "Go from the rods of an abacus to two tiny signals that can add a pair of bits.",
    "prompts": [
      "Move one rod left in your mind. A digit now counts ten times as much. What happens in binary?",
      "Read the weights from right to left. Look for the first number that needs two lamps to write.",
      "Advance until both inputs are lit. The XOR output goes dark. Where does the answer go?",
      "Read the single sum bit when both inputs are one. One bit alone cannot hold the value two.",
      "Read the gold carry before the sum bit. Together they spell 10 in binary.",
      "Look for the plus sign. A processor can link many small adders together to handle several bits at once."
    ],
    "quiz": {
      "ask": "If both inputs of a half adder are one, what are the carry and sum bits, in that order?",
      "choices": [
        "01",
        "11",
        "10"
      ],
      "correct": 2,
      "hints": [
        "That is a single unit. Count both inputs.",
        "That would be two plus one. The XOR output is dark.",
        "The carry is one and the sum is zero. Together they represent two."
      ]
    }
  },
  arches: {
    "title": "Why arches stand",
    "description": "Follow the push of a stone arch from a single wedge to the outside of a cathedral.",
    "prompts": [
      "Trace the seams between the wedges. The stones press against each other along the curve.",
      "The arch pushes out at its feet. Look at the heavy supports that resist that thrust.",
      "Look for a pier between two arches. At that pier, the two arches push in opposite directions.",
      "Rotate until you can see one level of arches above another. Follow a support down the façade.",
      "Find a curved support spanning an open space outside the wall. Where does it deliver the thrust?"
    ],
    "quiz": {
      "ask": "What helps a flying buttress keep a high wall stable?",
      "choices": [
        "It transfers sideways thrust to an outer pier.",
        "It hangs the roof from the windows.",
        "It removes the weight of the vault."
      ],
      "correct": 0,
      "hints": [
        "The stone arch carries the push across a gap to a sturdy pier.",
        "The openings admit light. Look outside for a solid support.",
        "The weight remains. Follow the load to the ground."
      ]
    }
  },
  pixels: {
    "title": "Where yellow comes from",
    "description": "Zoom into a picture to find the red and green lights behind a patch of yellow.",
    "prompts": [
      "Choose one tiny square in the island scene. Imagine making it large enough to see its separate lights.",
      "Name the three narrow strips. Can you find a dedicated yellow one?",
      "Use Step until just red and green are lit. Compare the two strips with the single color below.",
      "The mixture reaches light-sensitive cells here. Consider how the image would look from farther away."
    ],
    "quiz": {
      "ask": "Which pair of lights makes yellow on this display?",
      "choices": [
        "Green and blue",
        "Red and green",
        "Red and blue"
      ],
      "correct": 1,
      "hints": [
        "That combination appears cyan.",
        "With the blue channel off, red and green together produce yellow.",
        "That pair makes magenta. Try a different partner for red."
      ]
    }
  },
  keys: {
    "title": "Under a piano key",
    "description": "Follow one keystroke to a moving string, then see how the motion stops.",
    "prompts": [
      "Watch the ends of the long key. As the player presses one end down, where does the other go?",
      "Notice the gap that opens just after the hammer strikes. The string can now vibrate freely.",
      "Follow the length of the string between its supports. What stays in place as it moves?",
      "Look at the simplest standing wave. Compare the motion halfway along the string with the motion at either end.",
      "Return to the mechanism. Find the pad that comes back into contact with the string after the key is released."
    ],
    "quiz": {
      "ask": "Which part ends the vibration after the key comes up with the sustain pedal released?",
      "choices": [
        "Hammer",
        "Key pivot",
        "Damper"
      ],
      "correct": 2,
      "hints": [
        "The hammer starts the vibration and bounces away.",
        "The pivot lets the key rock. Look for a part that touches the string.",
        "The damper touches the string and absorbs energy from its motion."
      ]
    }
  },
  pairs: {
    "title": "Two worlds, one orbit center",
    "description": "Use Pluto and Charon to find the point that a pair of stars also has in common.",
    "prompts": [
      "Compare the size of the moon with its partner. Can you spot motion in both worlds?",
      "Follow the cross between the two bodies. Pluto itself takes a small trip around that point.",
      "Watch the facing marks as the pair goes around. Both worlds turn to keep the same faces together.",
      "Find the white point between the stars. Which star follows the smaller orbit?",
      "Watch the graph when a star crosses in front of its partner. See whether both dips are equally deep."
    ],
    "quiz": {
      "ask": "What lies at the center of both orbits in a two-body system?",
      "choices": [
        "The shared center of mass",
        "The center of the smaller object",
        "Always the midpoint between them"
      ],
      "correct": 0,
      "hints": [
        "Both bodies travel around the barycenter.",
        "The smaller body itself moves around the shared point.",
        "The midpoint works for equal masses. A larger mass shifts the balance point toward it."
      ]
    }
  },
  oxygen: {
    "title": "Across a breath",
    "description": "Travel from a branching airway to a red blood cell on the other side of a very thin wall.",
    "prompts": [
      "Trace an airway into a lung. Repeated branching leads to much smaller passages.",
      "Follow the narrow tube toward the cluster of air spaces.",
      "Rotate around the cluster. How does dividing the space into many pockets affect its surface area?",
      "Look for the network that hugs the air spaces. Blood here passes close to the air you inhaled.",
      "Trace oxygen across the barrier. Carbon dioxide can move back toward the air.",
      "Find the flattened cells with a dip on each side. Hemoglobin inside them carries most of the oxygen."
    ],
    "quiz": {
      "ask": "Which structure brings flowing blood closest to air in the lungs?",
      "choices": [
        "Bronchus",
        "Alveolar capillary",
        "Trachea"
      ],
      "correct": 1,
      "hints": [
        "The bronchus carries air into a lung.",
        "The fine blood vessel lies against the thin wall of an air space.",
        "The trachea carries air before the airway divides."
      ]
    }
  },
  underground: {
    "title": "Where the rain goes",
    "description": "Leave a rain cloud and follow one possible path to a flowing well.",
    "prompts": [
      "Watch the drops reach the hillside. Some rain runs downhill, and some soaks into the ground.",
      "Look around the fine roots. Water can enter openings between grains and move through the soil.",
      "Find where the blue band reaches the hillside. Water can enter the rock here.",
      "Trace the layer just above the blue band. It slows the escape of water on the way downhill.",
      "Watch the water level inside the narrow pipe. Here the pressure is high enough for water to spill out."
    ],
    "quiz": {
      "ask": "Where does water enter the buried aquifer in this cutaway?",
      "choices": [
        "Through the well outlet",
        "At the exposed band on the hillside",
        "From a pump below the rock"
      ],
      "correct": 1,
      "hints": [
        "This outlet releases water. Look higher on the hill.",
        "Rain enters the permeable layer in the recharge area.",
        "No pump is shown. Follow the blue layer up the slope."
      ]
    }
  },
  probability: {
    "title": "Why the middle fills up",
    "description": "Follow a ball down seven rows of pegs and find its possible paths in Pascal’s triangle.",
    "prompts": [
      "Count the rows from top to bottom. Each peg offers two possible directions.",
      "Count the right turns along one path. Now imagine the same turns in a different order.",
      "Which slot catches a ball that turns left every time? How many other paths reach it?",
      "Read down an outer edge of the triangle. There is only one way to choose the same side at every step.",
      "Compare the two middle numbers in the last row with the numbers at either end.",
      "Compare the bars with the last row of numbers. Many sequences of left and right turns reach each middle bin."
    ],
    "quiz": {
      "ask": "Why are the middle bins taller after all 128 routes are traced?",
      "choices": [
        "More routes reach the middle.",
        "The middle bins catch larger balls.",
        "The last peg always sends the ball inward."
      ],
      "correct": 0,
      "hints": [
        "Many orders of left and right turns lead to the same middle slot.",
        "The ball is the same size on each route. Count paths instead.",
        "At each peg both directions remain possible."
      ]
    }
  },
  pollination: {
    "title": "A grain of pollen",
    "description": "Travel between a flower and a worker bee to see how pollen can reach another flower.",
    "prompts": [
      "Find the structure that produces pollen at the end of a slender stalk.",
      "Look for the pollen baskets on the hind legs. Other loose grains can hitch a ride on hairs around the body.",
      "Imagine a loose grain brushing off onto a different flower. This is the surface where it can land.",
      "Trace the route a pollen tube can take down the style.",
      "Find the ovules inside the swollen base. A fertilized ovule can develop into a seed.",
      "Look at the outer layer of a mature seed. It helps protect the embryo within."
    ],
    "quiz": {
      "ask": "Which part of a flower receives the pollen?",
      "choices": [
        "Ovary",
        "Anther",
        "Stigma"
      ],
      "correct": 2,
      "hints": [
        "The ovary holds the ovules at the base of the flower.",
        "Anthers produce the grains. Look for their destination.",
        "A compatible grain can germinate on the stigma and grow a pollen tube."
      ]
    }
  },
  carbonchain: {
    "title": "From chains to networks",
    "description": "Follow carbon skeletons through bends and branches, then look for a way back along another chain.",
    "prompts": [
      "Trace a path through all four carbon atoms. Each inner carbon has two carbon neighbors.",
      "Look for one carbon connected to three other carbons. The same four atoms can form a fork.",
      "Zoom out in scale. Each bead now represents a length of polymer backbone. Can you trace it end to end?",
      "Turn onto a gold arm. How many routes lead back from its tip to the main chain?",
      "Find a path that uses two red bridges and returns to its starting point without retracing a step."
    ],
    "quiz": {
      "ask": "Which feature ties neighboring polymer chains together here?",
      "choices": [
        "A bend in the backbone",
        "A cross-link",
        "A free end"
      ],
      "correct": 1,
      "hints": [
        "The same chain can bend without touching any others.",
        "The red links connect sites on different chains and limit how freely they can slide.",
        "A free end does not bridge the gap to the next strand."
      ]
    }
  },
  lift: {
    "title": "Balancing a load",
    "description": "Compare what holds up a bridge, a crane and an elevator as their loads move.",
    "prompts": [
      "Watch the outer end of the bridge lift. Find the short section on the other side of the pivot.",
      "Which way does the weight move as the long span rises?",
      "Look across the mast toward the short end of the crane. The blocks there help oppose the turning effect of a load.",
      "Trace the rope over the wheel. Notice the opposite movements on either side.",
      "Compare the height of the counterweight with that of the car throughout one trip."
    ],
    "quiz": {
      "ask": "Which way does the elevator counterweight move as the car travels up?",
      "choices": [
        "Down",
        "Up",
        "It stays still"
      ],
      "correct": 0,
      "hints": [
        "As one side of the rope shortens, the other side lengthens.",
        "Look at the two sides of the wheel. They travel in opposite directions.",
        "The wheel stays at one height. The weight moves with its side of the rope."
      ]
    }
  },
  waterpower: {
    "title": "Water turns a wheel",
    "description": "Follow falling water from a channel to a turning shaft and see how a pair of pulleys can carry that motion.",
    "prompts": [
      "Follow the falling stream until it reaches the rim. Look at which pockets fill first.",
      "Compare the pockets on the descending side with those on the rising side. Where is the extra weight?",
      "Find the shaft at the center. Imagine fixing a pulley to its end to drive a second machine.",
      "Trace the path of the belt as the driver pulls it around the loop.",
      "Compare the motion of the straight sections of belt on either side.",
      "Watch one turn of each pulley. A smaller circumference means less belt is needed for a complete turn."
    ],
    "quiz": {
      "ask": "If a belt moves both pulleys without slipping, which pulley turns more times per minute?",
      "choices": [
        "The larger one",
        "Both always turn equally fast",
        "The smaller one"
      ],
      "correct": 2,
      "hints": [
        "A larger rim needs more belt to pass before it completes a turn.",
        "The rims share a linear speed. Count revolutions separately.",
        "The same length of belt goes around the smaller circumference more times."
      ]
    }
  },
  bows: {
    "title": "Making a rainbow",
    "description": "Shrink a rainbow to the size of one raindrop and follow the sunlight inside.",
    "prompts": [
      "Start with the combined white beam. The glass separates colors that are already present in the light.",
      "Find the line perpendicular to the surface. It is the reference for measuring the direction of a ray.",
      "Follow the white ray into the spherical drop. Look at the slight spread in directions inside.",
      "Count the changes in direction at the back of the drop. The rays we follow stay in the water here.",
      "Trace the outgoing colors. Compare their spacing here with the narrow fan at the entry point."
    ],
    "quiz": {
      "ask": "How many internal reflections are in the path that makes a primary rainbow?",
      "choices": [
        "None",
        "One",
        "Two"
      ],
      "correct": 1,
      "hints": [
        "Look for the sharp turn on the far side of the drop.",
        "The ray reflects once between entering and leaving the water.",
        "Two internal reflections can produce the secondary bow."
      ]
    }
  },
  stormcloud: {
    "title": "Building a thunderstorm",
    "description": "Watch a rising puff of air build a storm tower and spread out above the rain.",
    "prompts": [
      "Find the dots leaving the sea. Water vapor is one ingredient of a growing cloud.",
      "Notice the level base under the rounded tops. Rising air cools until droplets form.",
      "Follow the rising gold markers into the tower. What happens when the drops grow heavy?",
      "Watch the rain and the blue path beside it. The air spreads along the ground.",
      "Look back up to the crest. Compare its shape with the much narrower tower below it."
    ],
    "quiz": {
      "ask": "Which feature shows the top of the storm spreading sideways?",
      "choices": [
        "Anvil",
        "Downdraft",
        "Cloud base"
      ],
      "correct": 0,
      "hints": [
        "Stable air near the top of the troposphere limits further ascent, so air spreads outward.",
        "The downdraft moves down and spreads near the surface.",
        "Look well above the base, at the wide cap."
      ]
    }
  },
  wings: {
    "title": "One wing, two worlds",
    "description": "Compare an owl in the air with a penguin underwater, from individual feathers to the shape of a wing.",
    "prompts": [
      "Start with the stiff center of a single feather. Find the finer structures that extend from it.",
      "Look along the broad surface supported by the shaft. Now imagine many feathers overlapping.",
      "Find the longer feathers near the wing tips. Compare the length and shape of this wing with the next one.",
      "Watch the short, stiff flipper move from the shoulder. Here a bird uses its wings in water.",
      "Move to the other pair of limbs. Look for the thin webs and compare them with the smooth flipper."
    ],
    "quiz": {
      "ask": "Which parts propel a penguin through the water during underwater flight?",
      "choices": [
        "Its bill",
        "Its tail feathers",
        "Its flippers"
      ],
      "correct": 2,
      "hints": [
        "The bill is used to catch prey. Look at the shoulders.",
        "The tail helps with control. Find the limbs that sweep through the water.",
        "Penguin wings form stiff flippers that push against the water."
      ]
    }
  },
  measure: {
    "title": "Three ways to tell time",
    "description": "Compare a moving shadow, a falling stream of sand and the repeating swing inside a clock.",
    "prompts": [
      "Find the edge that casts a shadow on the dial.",
      "Follow the direction of the shadow. Imagine the same dial after sunset.",
      "Find the narrow opening that controls the stream between the two chambers.",
      "Compare the levels. This instrument shows time passing over a particular interval.",
      "Find the wheel that rocks back and forth. Its repeating motion gives a clock a way to count regular intervals."
    ],
    "quiz": {
      "ask": "Which instrument uses the changing direction of a shadow?",
      "choices": [
        "Hourglass",
        "Sundial",
        "Mechanical clock"
      ],
      "correct": 1,
      "hints": [
        "An hourglass depends on grains passing through the neck.",
        "The Sun’s apparent motion changes where the shadow falls.",
        "The clock here counts regular oscillations."
      ]
    }
  },
  aircraft: {
    "title": "Three ways to rise",
    "description": "Compare how a balloon, an airplane and a helicopter get off the ground.",
    "prompts": [
      "Find the opening above the burner. Follow the heat into the air inside the balloon.",
      "Look at how much room the envelope takes up. The balloon displaces a large volume of surrounding air.",
      "Trace the airflow through an engine. Its thrust helps move the airplane forward.",
      "Look down at the broad surfaces that move through the air as the airplane travels.",
      "Watch the rotation. Each blade travels through the air even when the cabin is hovering."
    ],
    "quiz": {
      "ask": "How can a helicopter keep air moving over its blades while hovering?",
      "choices": [
        "The rotor keeps spinning.",
        "The cabin heats the air inside it.",
        "The whole craft must move forward."
      ],
      "correct": 0,
      "hints": [
        "A blade travels around the shaft even when the craft stays over one spot.",
        "Heating trapped air is the principle used by a hot-air balloon.",
        "Look at which part keeps moving while the cabin stays in place."
      ]
    }
  },
  levers: {
    "title": "Where is the pivot?",
    "description": "Locate the turning point in a pair of scissors, a wheelbarrow and a moving bridge.",
    "prompts": [
      "Trace one handle toward the opposite blade. Find the point where the two halves meet.",
      "Compare the distances from the joint to your fingers and to a cut close to the joint.",
      "Now the pivot is at one end. Look for the point the tray turns around when the handles rise.",
      "Find the load between the axle and the handles. What changes if the load moves closer to the wheel?",
      "Locate the joint at the end of the span. Watch what happens on both sides of that joint."
    ],
    "quiz": {
      "ask": "What reduces the upward force needed at the handles of a level wheelbarrow with the same load?",
      "choices": [
        "Moving the load toward the handles",
        "Doubling the load",
        "Moving the load toward the wheel"
      ],
      "correct": 2,
      "hints": [
        "That puts the weight farther from the axle and increases its turning effect.",
        "Extra weight increases the turning effect at the same position.",
        "A shorter distance from the load to the axle reduces the turning effect of the weight."
      ]
    }
  },
  shadows: {
    "title": "Finding a hidden planet",
    "description": "Use a solar eclipse nearby to understand a dip in the light of a distant star.",
    "prompts": [
      "Notice how the Moon blocks a patch of the Sun when viewed from the right place. Imagine observing a smaller, more distant crossing.",
      "Treat the entire bright disk as one light source. Its brightness before the crossing gives us a reference level.",
      "Pause as the planet enters the disk. Compare the area it hides now with the area hidden halfway across.",
      "Watch the marker move through the dip. Which part of the crossing produces the lowest reading?",
      "Now both objects emit light. Compare the depths of the two dips as the stars take turns passing in front."
    ],
    "quiz": {
      "ask": "On the uniform disk, what happens to the depth of a central transit if the planet’s radius is halved?",
      "choices": [
        "It falls to one quarter.",
        "It falls to one half.",
        "It stays the same."
      ],
      "correct": 0,
      "hints": [
        "The blocked area scales with the square of radius. Half the radius gives one quarter of the area.",
        "The width halves, and so does the height of the silhouette.",
        "The planet now covers less of the stellar surface."
      ]
    }
  },
  parity: {
    "title": "A triangle made of bits",
    "description": "Build a pattern using one logic operation, then find it again in a triangle of numbers.",
    "prompts": [
      "Pause when both inputs are on. Compare the result with the case where just one input is on.",
      "Begin with the single gold square. Imagine all the empty spaces to its left and right as zeros.",
      "Move down one row. Check the tile below the seed and its two neighbors using only the diagonal inputs.",
      "Find the two threes. They are both odd. Will the tile below them be odd or even?",
      "The tile is six. Two odd numbers have produced an even sum, just as two ones produced a zero with XOR.",
      "Return to the larger triangle. Count small copies of the outline that you can see inside it."
    ],
    "quiz": {
      "ask": "In Rule 90, what happens when the two diagonal inputs are both on?",
      "choices": [
        "The cell switches on.",
        "The cell is off.",
        "The cell keeps its old value."
      ],
      "correct": 1,
      "hints": [
        "Exactly one input must be on to light this cell.",
        "Two equal inputs give an XOR output of zero.",
        "Only the two diagonal neighbors determine the result."
      ]
    }
  },
  tinyfruit: {
    "title": "Where is the fruit?",
    "description": "Look for a single dry fruit on a dandelion and a whole collection of them on a strawberry.",
    "prompts": [
      "Locate the ovary and the ovules it contains. Keep the distinction between the container and its contents in mind.",
      "Follow the enlarged specimen down to the ridged brown body. A single seed lies inside its wall.",
      "Trace the fine bristles above the fruit. Consider what the wind carries away when this unit detaches.",
      "Rotate toward the outer surface. Each little oval has something in common with the brown dandelion fruit.",
      "Look into the cut. Which tissue makes up most of the juicy part?"
    ],
    "quiz": {
      "ask": "What is one little yellow oval on the outside of the strawberry?",
      "choices": [
        "A pollen grain",
        "A bare seed",
        "A tiny dry fruit containing a seed"
      ],
      "correct": 2,
      "hints": [
        "Pollen reaches the flower earlier in the plant’s life cycle.",
        "There is another layer around that seed.",
        "Each achene has its own fruit wall surrounding the seed."
      ]
    }
  },
  turning: {
    "title": "From a circle to a line",
    "description": "Compare a crank and a spring as two ways of producing a repeating straight-line motion.",
    "prompts": [
      "Follow a point at the edge of the turning disk. Watch its horizontal position change.",
      "When the pin reaches the far right, which way is it moving at that instant?",
      "Watch how the slot lets the pin travel up and down while the frame moves sideways.",
      "Now watch the block pass its center mark. Look for the point where its speed is greatest.",
      "Pause at the end of a stroke. Compare the turquoise bar with the gold one."
    ],
    "quiz": {
      "ask": "In the spring model, when does the block have its greatest kinetic energy?",
      "choices": [
        "At maximum compression",
        "As it crosses equilibrium",
        "At maximum extension"
      ],
      "correct": 1,
      "hints": [
        "At this turning point the block is briefly stationary.",
        "The block is moving fastest and the spring has its equilibrium length.",
        "The block pauses here before moving back."
      ]
    }
  },
  imaging: {
    "title": "Why the image flips",
    "description": "Trace a ray through a tiny opening, then see how a lens forms an image inside an eye.",
    "prompts": [
      "Start at the tip of the upright arrow. Trace the red path toward the middle wall.",
      "Look where the red and gold paths cross. Neither ray bends here.",
      "Find the red tip on the screen. Compare its height with the base of the projected arrow.",
      "Compare the pinhole with a wider lens. Notice how rays from the same point can take different paths and still meet.",
      "Look inside the eye for the light-sensitive surface where focused rays arrive."
    ],
    "quiz": {
      "ask": "Why is the pinhole image inverted?",
      "choices": [
        "Rays from opposite ends cross at the opening.",
        "The screen turns the light around.",
        "The rays reflect off the wall."
      ],
      "correct": 0,
      "hints": [
        "The rays continue straight after crossing, reversing their vertical order.",
        "The image is already inverted when the rays reach the screen.",
        "The selected rays pass through the hole without touching the wall."
      ]
    }
  },
  oceanmoons: {
    "title": "Oceans under ice",
    "description": "Compare a cutaway of Europa with the jets that escape from Enceladus.",
    "prompts": [
      "Turn the opening away. Follow a dark line on the bright shell. What might be hidden underneath?",
      "Turn the opening back into view. Find the blue layer between ice and rock. Its depth is an estimate.",
      "Move to a moon of Saturn. Look for the region where fresh ice can return to the surface.",
      "Turn the south pole toward you. Trace the long fractures across the ice.",
      "Follow the particles outward from those fractures. What can a passing spacecraft sample?"
    ],
    "quiz": {
      "ask": "Which observation gives a spacecraft access to material from beneath the ice of Enceladus?",
      "choices": [
        "Long shadows on Europa",
        "Jets of ice and vapor",
        "A bright surface alone"
      ],
      "correct": 1,
      "hints": [
        "These moons orbit different planets. Look for material leaving Enceladus.",
        "The jets carry water and ice grains from vents connected to the ocean.",
        "Brightness tells us about reflection. Look for something that escapes the surface."
      ]
    }
  },
  workshop: {
    "title": "From grip to gauge",
    "description": "Find the same screw motion in a bench vise and a measuring instrument.",
    "prompts": [
      "Follow one knob around the shaft. Which part of the vise moves along a straight line?",
      "Compare the moving plate with the fixed jaw. Imagine measuring the space between them.",
      "Find the anvil at the end of the frame. It gives the instrument a fixed reference face.",
      "Watch the spindle approach the anvil. A screw links this motion to a rotation.",
      "Follow one graduation past the reference line. Think about how much of a full turn has passed."
    ],
    "quiz": {
      "ask": "What determines the spindle travel in one full turn?",
      "choices": [
        "The width of the frame",
        "The diameter of the handle",
        "The lead of the screw"
      ],
      "correct": 2,
      "hints": [
        "The frame supports the measuring faces. Look at the moving parts.",
        "A wide handle can help you turn the screw. Its thread sets the travel.",
        "The lead is the axial advance per revolution. The thimble divides that travel into smaller increments."
      ]
    }
  },
  paths: {
    "title": "Two questions for a network",
    "description": "Compare the fewest hops to one destination with the least total cost to connect every site.",
    "prompts": [
      "Start at vertex 0 and count its immediate neighbors. The drawing makes some edges look longer.",
      "Use Step to see which waiting vertex is processed next. Watch when 4 first joins the line.",
      "Find the gold path in the last frame. Count edges from 0 to 6.",
      "Now the digits are on the links. Trace the two cheapest connections first.",
      "Pause on the red link. Can you already reach its other end?",
      "At the end, count how many links connect the five hubs."
    ],
    "quiz": {
      "ask": "Why is the link marked 3 skipped?",
      "choices": [
        "Its ends are already connected",
        "It is the most expensive link",
        "The search reached vertex 3"
      ],
      "correct": 0,
      "hints": [
        "The two cheaper edges already join its endpoints. Adding it would make a cycle.",
        "There are larger costs on the right. Trace the left triangle.",
        "The badges on this graph label costs. Follow links 1 and 2."
      ]
    }
  },
  bodystrings: {
    "title": "Beyond the string",
    "description": "Trace three ways a vibrating string can set a larger surface in motion.",
    "prompts": [
      "Find the four strings and follow them from the tailpiece toward the fingerboard.",
      "View the bridge from the side. Find where it touches the top plate.",
      "Look for the point where the guitar strings meet the saddle. How does its shape differ?",
      "Trace the outline of the soundboard. Compare its surface area with that of a string.",
      "Follow a harp string to its lower end. Look for the broad surface under the whole row.",
      "Turn the harp to see the depth of the soundbox behind that surface."
    ],
    "quiz": {
      "ask": "Which violin part carries string vibration directly to the top plate?",
      "choices": [
        "The tuning peg",
        "The bridge",
        "The fingerboard"
      ],
      "correct": 1,
      "hints": [
        "Pegs change string tension. Look closer to the sound holes.",
        "The strings pass over the bridge, whose feet rest on the top plate.",
        "Players stop strings against this surface. Look for the small upright arch."
      ]
    }
  },
  twist: {
    "title": "Can one end turn?",
    "description": "Compare a twist of ethane with the two arrangements around a double bond.",
    "prompts": [
      "Look along the central bond until the two sets of three arms alternate.",
      "Line up the two centers again. Count how many arms are now visible from the front.",
      "Follow one teal arm as it passes an orange one. No atom has changed partners.",
      "Find the two rods between the carbon centers. How might their bond restrict motion?",
      "Roll the molecule over. Keep track of both green atoms relative to the central line.",
      "Compare the two green positions with the preceding model."
    ],
    "quiz": {
      "ask": "What does rotating the entire cis molecule do to its two chlorine atoms?",
      "choices": [
        "It puts them on opposite sides",
        "It attaches both to one carbon",
        "It keeps them on the same side"
      ],
      "correct": 2,
      "hints": [
        "A change in viewing angle leaves the internal arrangement unchanged.",
        "Changing the neighbors would require a change in connectivity.",
        "The two atoms turn together. Their relationship to the double bond is preserved."
      ]
    }
  },
  swimmers: {
    "title": "Five ways to swim",
    "description": "Compare paddling, tail strokes and jets of water, from a crab to a manatee.",
    "prompts": [
      "Find the last pair of legs. What gives them a wider surface to press against the water?",
      "Follow the segmented abdomen to its fan. Which way does the lobster go when it snaps its tail underneath?",
      "Find the space behind the eyes. Imagine the mantle squeezing water out through the funnel.",
      "Watch the two halves close. Identify the muscle that forces water out of the gap.",
      "Turn the tail toward you. Watch its up-and-down stroke and compare the outline with the crab’s paddles."
    ],
    "quiz": {
      "ask": "Which pair moves by forcing water out of a cavity?",
      "choices": [
        "Blue crab and lobster",
        "Squid and scallop",
        "Manatee and blue crab"
      ],
      "correct": 1,
      "hints": [
        "Look at their external paddles and fan. Which animals squeeze a water-filled space?",
        "The squid contracts its mantle and the scallop closes its shell. Each action produces a jet.",
        "These animals use broad surfaces to push water. Look for an enclosed space."
      ]
    }
  },
  shutoff: {
    "title": "Closing a pipe",
    "description": "Follow a pump outlet and compare four ways a valve can block a passage.",
    "prompts": [
      "Watch the ball rise on the discharge stroke. What keeps the liquid from returning on the next stroke?",
      "Find the ring that receives the swinging disk. Look along the pipe toward it.",
      "Watch the disk move as the forward flow weakens. Now compare a plate that slides.",
      "Trace the lower edge as the gate rises. Look through the opening when it reaches the top.",
      "Look down the pipe while the lever turns. Where does the passage through the sphere go?",
      "Turn the disk edge on. Even fully open, which part still crosses the stream?"
    ],
    "quiz": {
      "ask": "Which of these closures responds directly to the direction of flow without an operator turning a handle?",
      "choices": [
        "Swing check valve",
        "Ball valve with a lever",
        "Handwheel gate valve"
      ],
      "correct": 0,
      "hints": [
        "Forward flow can lift the flap. Reverse pressure presses it against its seat.",
        "The bored sphere turns with its lever. Find a closure that swings freely.",
        "The rising gate needs a turn of its handwheel. Look for a hinge."
      ]
    }
  },
  sway: {
    "title": "When towers move",
    "description": "From foundations in Pisa to a suspended steel mass in Taipei, distinguish a permanent lean from a temporary sway.",
    "prompts": [
      "Look down from the first platform to see how the supports spread toward the ground.",
      "Compare a line around the base with the ground. How does a small tilt affect the top?",
      "Switch to the upper floors of Taipei 101. Find the mass that can move relative to its surroundings.",
      "Trace one cable up to its fixed end. How does its angle change during a swing?",
      "Choose two opposing cylinders. Watch one shorten while the other lengthens."
    ],
    "quiz": {
      "ask": "What do the cylinders attached to the suspended mass do?",
      "choices": [
        "Hold the tower permanently upright",
        "Keep the cables rigid",
        "Dissipate energy as the mass moves"
      ],
      "correct": 2,
      "hints": [
        "This device responds to motion. It does not correct settlement of a foundation.",
        "The mass must be free to swing. Look at the rods near the floor.",
        "Resistance inside the hydraulic dampers converts part of the motion into heat."
      ]
    }
  },
  flux: {
    "title": "A voltage from motion",
    "description": "Find out when a moving magnet gives a zero reading, then see how two coils share a changing field.",
    "prompts": [
      "Follow one loop around the opening. Imagine a magnetic field passing through it.",
      "Watch the two ends of the trip. What happens to the needle when the magnet stops?",
      "Look for another zero reading near the middle of the trip. Is the magnet stationary there?",
      "Follow the rectangular core. Here an alternating input changes the flux without moving the windings.",
      "Count six teal turns and compare them with the twelve copper turns on the other side."
    ],
    "quiz": {
      "ask": "At the center of the magnet’s crossing, why does the model show zero induced voltage?",
      "choices": [
        "The flux is momentarily at a maximum and its rate of change is zero",
        "The magnet has stopped",
        "Copper stops conducting there"
      ],
      "correct": 0,
      "hints": [
        "The flux curve levels off at its peak. Induced voltage follows the rate of change.",
        "The magnet moves fastest near the center. Consider what the flux is doing.",
        "The wire stays conductive. Follow the change in the magnetic field."
      ]
    }
  },
  diodes: {
    "title": "From a wave to pulses",
    "description": "Trace an alternating input through a diode, then see how a capacitor can hold charge between peaks.",
    "prompts": [
      "Count the grid divisions between successive crests. Notice where the signal crosses zero.",
      "Use Step to swap the polarity. Which state narrows the central band?",
      "Look for the moving marker on the diode. Which part of the upper wave is passing through?",
      "Find the flat intervals between the lower peaks. Imagine a device supplying current during those gaps.",
      "Watch charge accumulate on the plate. This model isolates the charging part of the process."
    ],
    "quiz": {
      "ask": "Which part of a sine wave reaches the load in this ideal half-wave example?",
      "choices": [
        "Both halves with their signs reversed",
        "Only the positive half",
        "Only the negative half"
      ],
      "correct": 1,
      "hints": [
        "Compare each trough with the lower trace. The diode blocks one half of each cycle.",
        "The positive crests remain and the negative troughs are replaced by zero.",
        "That would require reversing the orientation of the diode."
      ]
    }
  },
  gearreduction: {
    "title": "Slower with each turn",
    "description": "Follow shaft markings through two gear stages and compare them with a worm drive.",
    "prompts": [
      "Count the teeth passing the contact point in one revolution of the small gear.",
      "Rotate the model to separate the two gears on the central shaft. Compare their angles as they turn.",
      "Check the outer shafts. Which direction does the last gear turn after two meshes?",
      "Follow the helical ridge from one end to the other. How many separate threads can you find?",
      "Watch the mark on the wheel as the worm completes a turn. How much has the wheel advanced?"
    ],
    "quiz": {
      "ask": "Each stage halves the input speed. How many turns of the first shaft give one turn of the last?",
      "choices": [
        "Two",
        "Three",
        "Four"
      ],
      "correct": 2,
      "hints": [
        "That accounts for one stage. The second stage halves the speed again.",
        "The two ratios multiply. Trace two input turns and see what remains.",
        "Two turns give one turn of the middle shaft. Two of those give one turn of the output."
      ]
    }
  },
  legload: {
    "title": "From hip to heel",
    "description": "Trace the bones that carry a standing person’s weight toward the ground.",
    "prompts": [
      "Find the cup that receives the rounded head of the thigh bone.",
      "Follow the narrow neck from the ball toward the shaft.",
      "Find the two rounded surfaces at the other end of the same bone.",
      "Compare the broad top of the tibia with the slender bone beside it.",
      "Look between the ankle bones for the next link in the chain.",
      "Rotate under the foot to see what supports the talus from below."
    ],
    "quiz": {
      "ask": "Which bone reaches from the hip to the knee?",
      "choices": [
        "Talus",
        "Femur",
        "Tibia"
      ],
      "correct": 1,
      "hints": [
        "The talus sits in the ankle.",
        "The femoral head fits the hip socket and its lower end meets the tibia.",
        "The tibia reaches from the knee to the ankle."
      ]
    }
  },
  tailtools: {
    "title": "Tails, spikes and clubs",
    "description": "Compare the outlines of three dinosaur tails from above.",
    "prompts": [
      "Follow the long chain from its thick base toward its narrow tip.",
      "Sight along the back to find where the plates end.",
      "Count the pointed structures projecting out from the tail.",
      "Compare the low armor with the taller plates you just saw.",
      "Turn the tail toward you to see its broad, heavy end."
    ],
    "quiz": {
      "ask": "Which animal had a large bony knob at the end of its tail?",
      "choices": [
        "Ankylosaurus",
        "Stegosaurus",
        "Diplodocus"
      ],
      "correct": 0,
      "hints": [
        "The end of the armored tail forms a club.",
        "Look again for the separate spikes.",
        "The long tail narrows toward the tip."
      ]
    }
  },
  sunpower: {
    "title": "Power far from home",
    "description": "Find out how spacecraft collect energy as sunlight grows weaker.",
    "prompts": [
      "Pick out the flat panels on either side of the telescope.",
      "Count the broad wings around the central body and look for their cell grids.",
      "Find the finned cylinders that can generate electricity far from sunlight.",
      "Compare the curved radio reflector with the earlier flat arrays."
    ],
    "quiz": {
      "ask": "What supplies the heat for Voyager’s generators?",
      "choices": [
        "Focused light from the dish",
        "Radioactive decay",
        "Friction in spinning wings"
      ],
      "correct": 1,
      "hints": [
        "The dish directs radio signals.",
        "Thermocouples use a temperature difference sustained by radioactive decay.",
        "The fins help release waste heat."
      ]
    }
  },
  distanceaxis: {
    "title": "How far from the axis?",
    "description": "See how distance changes both leverage and the inertia of a spinning bar.",
    "prompts": [
      "Locate the axis through the support.",
      "Measure from the pivot to each downward arrow using the beam markings.",
      "Compare one disk three units away with three disks one unit away.",
      "Watch two weights approach the middle together.",
      "Compare the turning speed with the weights in and out."
    ],
    "quiz": {
      "ask": "What happens to one point mass’s contribution to rotational inertia if its radius doubles?",
      "choices": [
        "It doubles",
        "It stays constant",
        "It quadruples"
      ],
      "correct": 2,
      "hints": [
        "A moment arm doubles, but inertia depends on the square of radius.",
        "Keeping mass constant still leaves the distance free to change.",
        "The contribution is mass times radius squared."
      ]
    }
  },
  wavepaths: {
    "title": "What travels with a wave?",
    "description": "Follow individual markers from a pulse to an earthquake and an ocean wave.",
    "prompts": [
      "Press Step and compare the white dot on the top line with the traveling crest.",
      "Press Step. How do the gaps beside the gold column change as the white dot moves?",
      "Compare the white dot with the arrow. Does the dot move along the arrow or across it?",
      "Press Step and watch the seabed under the gold arrow. What happens to the water above the white line?",
      "Press Step to follow the crest toward shore. How does its height above the white line change?"
    ],
    "quiz": {
      "ask": "In which example do markers move back and forth parallel to the direction of travel?",
      "choices": [
        "The P wave",
        "The S wave shown here",
        "The upper pulse on the string"
      ],
      "correct": 0,
      "hints": [
        "The moving compression brings successive markers closer together.",
        "The middle strip shows transverse shear.",
        "The crest travels horizontally while the white dot moves vertically."
      ]
    }
  },
  writteninrock: {
    "title": "A shell in the rock record",
    "description": "Read the layers that protect a shell and the erosion that reveals it.",
    "prompts": [
      "Follow falling grains to the ridges of the shell.",
      "Track a single bed around the edge of the rock.",
      "Imagine removing the shell and filling the hollow it leaves.",
      "Find the bed that wears back faster than the layer above it.",
      "Look for the edge of the beds still covering part of the fossil layer."
    ],
    "quiz": {
      "ask": "What would produce a raised cast of the shell?",
      "choices": [
        "Leaving the impression empty",
        "Melting the entire outcrop",
        "Filling the mold with material that hardens"
      ],
      "correct": 2,
      "hints": [
        "An empty impression is a mold.",
        "Melting would destroy the impression.",
        "The new material takes the shape recorded by the mold."
      ]
    }
  },
  slicematch: {
    "title": "Does a wider hole leave less?",
    "description": "Compare equal-height rings cut from different spheres.",
    "prompts": [
      "Find the gold disk and note its height.",
      "Compare the area of that disk with the one in the straight stack.",
      "Turn the narrow opening toward you and inspect the wall thickness.",
      "Follow the moving circles to see how the area of a horizontal slice changes.",
      "Compare the gold rims with those of the first ring."
    ],
    "quiz": {
      "ask": "Which observation explains why the rings have equal volumes?",
      "choices": [
        "Their outside radii agree",
        "Corresponding slices have equal area throughout the same height",
        "All three bores are the same size"
      ],
      "correct": 1,
      "hints": [
        "The largest sphere has the widest bore.",
        "The equal areas accumulate over the same height.",
        "Compare the gold rims to see three different opening sizes."
      ]
    }
  },
  billshapes: {
    "title": "What can a bill do?",
    "description": "Compare the working edges of bills that probe, filter or scoop.",
    "prompts": [
      "Look along the slender bill to judge how far it reaches beyond the head.",
      "Turn the tip from a top view to a side view.",
      "Find the bend and imagine the head tipped over for feeding.",
      "Look below the lower jaw for space that can expand."
    ],
    "quiz": {
      "ask": "Which bird sweeps a broad flattened tip through shallow water?",
      "choices": [
        "Hummingbird",
        "Pelican",
        "Roseate spoonbill"
      ],
      "correct": 2,
      "hints": [
        "Its slender bill reaches deep into flowers.",
        "Its distinctive feature here is the expandable pouch.",
        "The flattened tip sweeps a wide strip while the bird feels for prey."
      ]
    }
  },
  metalmoves: {
    "title": "Where does the metal go?",
    "description": "Watch stock change thickness, length and curvature in five forming processes.",
    "prompts": [
      "Look down on the work as the upper block descends.",
      "Follow the markers on the thinner outgoing sheet.",
      "Compare the radius of the rod with the radius of the billet.",
      "Track the edge that feeds material into the cup.",
      "Find what restrains the sheet at both ends."
    ],
    "quiz": {
      "ask": "For the same volume, how long is a round rod with half the original radius?",
      "choices": [
        "Four times as long",
        "Twice as long",
        "Half as long"
      ],
      "correct": 0,
      "hints": [
        "The cross-sectional area drops to one quarter.",
        "The area changes with the square of the radius.",
        "Making a section thinner requires more length to hold the same volume."
      ]
    }
  },
  pressurestory: {
    "title": "Why does gas push back?",
    "description": "Move from one bouncing particle to the pressure in a cylinder.",
    "prompts": [
      "Find a bend in the trail and identify the wall that caused it.",
      "Think about the combined effect of many tiny impacts.",
      "Follow the needle while the piston compresses the gas.",
      "Check which part stays in place while the dots change color."
    ],
    "quiz": {
      "ask": "What happens to ideal gas pressure when volume halves at fixed temperature and gas amount?",
      "choices": [
        "It halves",
        "It doubles",
        "It stays fixed"
      ],
      "correct": 1,
      "hints": [
        "The particles now encounter the boundaries more often.",
        "The product of pressure and volume stays fixed under these conditions.",
        "Holding temperature steady still allows pressure to change with volume."
      ]
    }
  },
  graphorders: {
    "title": "Which node comes next?",
    "description": "Compare a queue, a stack and three ways to record a tree walk.",
    "prompts": [
      "Read the row of vertices waiting to be explored.",
      "Watch the rightmost entry disappear when a branch finishes.",
      "Locate the root in the output row.",
      "Wait for the left subtree to finish before 4 appears.",
      "Notice which digit appears last."
    ],
    "quiz": {
      "ask": "Which traversal records each node after both of its subtrees?",
      "choices": [
        "Preorder",
        "Inorder",
        "Postorder"
      ],
      "correct": 2,
      "hints": [
        "Preorder records the parent first.",
        "Inorder places the parent between the two subtrees.",
        "Postorder finishes both children before recording the parent."
      ]
    }
  },
  doublecurves: {
    "title": "Can straight lines make a curve?",
    "description": "Follow generators through a tower, a saddle and a spiral ramp.",
    "prompts": [
      "Trace one straight ruling from end to end.",
      "Find a turquoise rod that runs level through the middle.",
      "View the crossing blue family from the side.",
      "Watch the moving bar sweep from one level to another.",
      "Follow an endpoint as the bar turns."
    ],
    "quiz": {
      "ask": "What path does the outer end of the rising bar trace?",
      "choices": [
        "A helix",
        "A horizontal circle",
        "A straight vertical line"
      ],
      "correct": 0,
      "hints": [
        "The endpoint rises while rotating at a fixed radius.",
        "The endpoint changes height during every turn.",
        "The endpoint moves around the axis as it rises."
      ]
    }
  },
  crystalcity: {
    "title": "A crystal you can walk through",
    "description": "Read a Brussels landmark as a model of a cubic cell.",
    "prompts": [
      "Locate two opposite corners along the vertical axis.",
      "Separate edge tubes from those leading inward.",
      "Find the sphere that sits at the center of the cube.",
      "Compare the central site with a body-centered lattice.",
      "Count the nearest corners around the gold site and notice the two colors."
    ],
    "quiz": {
      "ask": "How many cube corners surround the central site?",
      "choices": [
        "Four",
        "Eight",
        "Six"
      ],
      "correct": 1,
      "hints": [
        "Four corners form just one square face.",
        "Four corners in front and four behind make eight.",
        "Six is the number of faces of the cube."
      ]
    }
  },
  earlyimages: {
    "title": "An image in a box",
    "description": "Compare how a camera receives light and a lantern projects it.",
    "prompts": [
      "Look down the tube toward the camera body.",
      "Watch the two boxes change the distance from the lens to the back.",
      "Identify the surface that records the image.",
      "Find the light source behind the picture.",
      "Track the picture as it moves into the light path.",
      "Locate the lens that sends the image toward a screen."
    ],
    "quiz": {
      "ask": "Which part carries the picture before the lantern projects it?",
      "choices": [
        "The chimney",
        "The lens",
        "The slide"
      ],
      "correct": 2,
      "hints": [
        "The chimney carries hot gases upward.",
        "The lens focuses light passing through the picture.",
        "A transparent picture moves between the lamp and projection lens."
      ]
    }
  },
  leafwater: {
    "title": "From soil to sky",
    "description": "Follow water through a root, a stem and a microscopic opening in a leaf.",
    "prompts": [
      "Find the thin extensions behind the root tip that increase the area in contact with moist soil.",
      "Locate the blue water-conducting tubes on the inner side of a bundle.",
      "Trace the route through a leaf vein.",
      "Watch the paired cells change shape.",
      "Follow the gap through which water vapor can leave."
    ],
    "quiz": {
      "ask": "Which structure changes the width of the opening?",
      "choices": [
        "Root hairs",
        "Guard cells",
        "The central pith"
      ],
      "correct": 1,
      "hints": [
        "Root hairs increase the area for absorption.",
        "The two cells bow apart or come together as their water content changes.",
        "Pith occupies the middle of the stem."
      ]
    }
  },
  proteinroute: {
    "title": "A package inside a cell",
    "description": "Track the compartments a secreted protein passes through on its way out of a cell.",
    "prompts": [
      "Find the region where parts of ribosomes are assembled.",
      "Look for ribosomes on the outer face of the folded membrane.",
      "Find the space inside where a newly made secretory protein can enter.",
      "Locate the receiving face of the Golgi stack.",
      "Look for small carriers leaving the shipping side.",
      "Imagine a carrier fusing with this boundary and releasing its contents."
    ],
    "quiz": {
      "ask": "Which side of the Golgi receives traffic from the endoplasmic reticulum?",
      "choices": [
        "The cis face",
        "The trans face",
        "The nucleolus"
      ],
      "correct": 0,
      "hints": [
        "The cis face receives arriving carriers.",
        "The trans face sorts cargo for onward movement.",
        "The nucleolus lies inside the nucleus."
      ]
    }
  },
  needletoear: {
    "title": "From a groove to an ear",
    "description": "Trace a mechanical vibration from a record player into the air and on to the eardrum.",
    "prompts": [
      "Watch how the platter carries a groove past a fixed location.",
      "Find the point where the moving groove drives the reproducer.",
      "Follow the widening passage toward the room.",
      "Watch a compression move through the air.",
      "Follow one marked particle through a full cycle.",
      "Press Step to see how the blue membrane passes the vibration to the first bone."
    ],
    "quiz": {
      "ask": "What does the marked particle do as the wave passes?",
      "choices": [
        "Travels all the way to the ear",
        "Remains perfectly still",
        "Oscillates near its starting point"
      ],
      "correct": 2,
      "hints": [
        "The disturbance travels much farther than one particle.",
        "Look again as a compression passes the marker.",
        "The particle moves back and forth as the disturbance advances."
      ]
    }
  },
  wetair: {
    "title": "Where does a cloud form?",
    "description": "Compare three paths to condensation over water and mountains.",
    "prompts": [
      "Look for the heat and moisture rising from open water.",
      "Follow the air toward the downwind shore.",
      "Watch the wind pass over a ridge and rise again farther along.",
      "Compare the moving air with the position of the lens.",
      "Trace cool air toward the lowest part of the valley.",
      "Identify where cloud droplets meet the ground."
    ],
    "quiz": {
      "ask": "How can a lens-shaped cloud stay in place in moving air?",
      "choices": [
        "Droplets form and evaporate as air crosses the wave",
        "The mountain stops the air completely",
        "The cloud is attached to the ground"
      ],
      "correct": 0,
      "hints": [
        "New droplets form near the crest while others evaporate downwind.",
        "Trace the markers passing through the region.",
        "The cloud can be suspended well above the ridge."
      ]
    }
  },
  orbitmap: {
    "title": "Which orbit fits the job?",
    "description": "Compare coverage of Earth with a distant observing position for Webb.",
    "prompts": [
      "Find the inclined path with the shortest circuit.",
      "Turn the turquoise orbit until you can see both poles in its plane.",
      "Track the line above a single surface marker.",
      "Find the loop beyond Earth on the side away from the Sun.",
      "Inspect the layers that separate the warmer side of Webb from the telescope."
    ],
    "quiz": {
      "ask": "Which track can remain directly above a fixed point on Earth?",
      "choices": [
        "The polar orbit",
        "The circular geostationary orbit",
        "A loop around L2"
      ],
      "correct": 1,
      "hints": [
        "Earth rotates beneath a polar orbit.",
        "This equatorial orbit follows the same rotation as Earth.",
        "L2 lies far beyond Earth in the direction away from the Sun."
      ]
    }
  },
  cargopath: {
    "title": "How does cargo get out?",
    "description": "Compare the openings and supports used for boxes, grain and loose rock.",
    "prompts": [
      "Look down the straight gaps between rows of containers.",
      "Watch the panels clear the opening above the hold.",
      "Compare the shape of loose cargo with a rectangular container.",
      "Follow the inclined faces to the bottom of the railcar.",
      "Find the openings through which loose material drops.",
      "Compare the motion of the entire truck body with a bottom gate."
    ],
    "quiz": {
      "ask": "Which feature directs material to a bottom gate without tilting the whole vehicle?",
      "choices": [
        "A raised bridge",
        "A hatch cover",
        "Sloping hopper walls"
      ],
      "correct": 2,
      "hints": [
        "The bridge gives the crew a view over cargo.",
        "A cover protects the hold from above.",
        "Gravity draws the loose load down the inclined sides."
      ]
    }
  },
  islandwater: {
    "title": "What surrounds a lagoon?",
    "description": "Compare a sandy island with coral structures at three stages of island subsidence.",
    "prompts": [
      "Find the shore that receives the incoming waves.",
      "Look across the protected bay toward the mainland.",
      "Compare the pale reef edge with the base of the island.",
      "Identify the band of water between land and reef.",
      "Look through the rim and check what remains above water in the middle."
    ],
    "quiz": {
      "ask": "Which form can persist after the central volcanic island sinks below sea level?",
      "choices": [
        "An atoll",
        "A river delta",
        "A fresh lava dome"
      ],
      "correct": 0,
      "hints": [
        "A ring of reef can surround a lagoon.",
        "A river builds a delta by depositing sediment.",
        "A new mound of lava is a volcanic feature."
      ]
    }
  },
  reeds: {
    "title": "What sets the air vibrating?",
    "description": "Compare a single reed, a double reed and a flute opening.",
    "prompts": [
      "Find the strip beneath the mouthpiece.",
      "Look for two blades facing each other.",
      "Trace the passage where the long tube doubles back.",
      "Find the edge where a player directs a jet of air.",
      "Compare the cups here with the mechanism on the saxophone.",
      "Trace the linkage from a key to a pad."
    ],
    "quiz": {
      "ask": "Which instrument in this group uses two reeds together?",
      "choices": [
        "Saxophone",
        "Bassoon",
        "Flute"
      ],
      "correct": 1,
      "hints": [
        "The saxophone uses one reed at its mouthpiece.",
        "The blades form a double reed.",
        "Air blows across an edge on the flute."
      ]
    }
  },
  digestion:{
    title:'Follow a bite',
    description:'Follow a bite of apple from your teeth to your intestines. Where do most nutrients leave the food?',
    prompts:[
      'Turn the molar. How do the bumps on top help crush an apple?',
      'Press Step to move the jaw. Which row of teeth moves as you chew?',
      'Press Step. How does the squeeze behind the bite help it move?',
      'Find the narrow entrance at the top. Below it, muscles mix the softened apple with acid and enzymes.',
      'Most nutrients pass through the wall of these coils.',
      'Try Together. The wider tube absorbs water.'
    ],
    quiz:{
      ask:'Where does your body absorb most of the nutrients from the apple?',
      choices:['Stomach','Small intestine','Large intestine'],
      correct:1,
      hints:[
        'The stomach churns the food and mixes it with digestive juices. Follow the mixture into the coils.',
        'The small intestine absorbs most nutrients through its wall. The remaining material moves on to the large intestine.',
        'The large intestine takes up more water. Look one stop earlier for the coils where most nutrients enter the body.'
      ]
    }
  },
  boatuphill: {
    title:'How does a boat go uphill?',
    description:'Watch a boat rise inside a canal lock. Find out what lifts it and predict when the gates will open.',
    prompts:[
      'Press Step until the yellow arrows appear. Do the gold edges swing apart while the boat is still rising or after it stops?',
      'Water enters a lock through separate passages. Press Step to move this example valve. As the gold plate rises, which part of the opening clears first?',
      'Press Step a few times. Watch the blue waterline move along the scale beside the middle block. When the water rises, does more of the block go underwater?',
      'Press Step and watch the white stripe on the red hull. As the boat rises, does the water cover the stripe or stay at its lower edge?',
      'Use Step to raise the boat halfway. Which gates will open next? Step again until the water on both sides of those gates lines up.'
    ],
    quiz:{
      ask:'The boat is going uphill. When can the upper gates swing open?',
      choices:['As soon as the lower gates close','When the water inside reaches the upper water level','When the cabin roof reaches the tops of the posts'],
      correct:1,
      hints:[
        'Closing the lower gates lets the chamber fill. Watch the gap between the two water levels shrink.',
        'The boat rises with the surface. Once the water levels match across the upper gates, the water pushes equally from both sides.',
        'A taller cabin would reach the posts sooner. Compare the water surfaces on either side of the gates instead.'
      ]
    }
  }
}
