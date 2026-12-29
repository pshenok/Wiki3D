export const articles = {
  "switch": {
    "name": "Switch points",
    "subtitle": "Two marks, one memory",
    "body": "Hysteresis means a switch keeps its previous state inside a gap between two marks instead of flipping at one sharp line. Turning off at an upper mark and back on at a lower mark stops repeated switching whenever temperature drifts back and forth near a target.\n\nWatch the gold contact above each room. The red column switches the heater off at the upper mark, then falls all the way to the lower mark before the heater switches back on again.\n\nSame heater and room size. Two blue arrows mean twice the heat loss of one. The loss is constant over a narrow temperature range. Time is compressed and switching is instant.",
    "source": "University of Illinois · Thermal Management, §1.1",
    "url": "https://courses.physics.illinois.edu/phys524/fa2023/phys524_units/5/Cooling_ThermalManagement.pdf#page=6",
    "related": [
      "mild",
      "cold"
    ]
  },
  "mild": {
    "name": "Mild day",
    "subtitle": "Heat comes in faster than it leaves",
    "body": "A room warms up whenever its heater supplies energy faster than heat leaks outdoors. Part of that output replaces lost energy, and the rest raises the room temperature. Once the heater switches off, heat keeps escaping and the room drifts cooler.\n\nIn the left room, one blue arrow shows gentle heat loss. Reset and step twice to watch the red column hit the upper mark and the heater turn dark, letting the room slowly cool back down.",
    "source": "OpenStax · University Physics, 1.4",
    "url": "https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry",
    "related": [
      "switch",
      "cold"
    ]
  },
  "cold": {
    "name": "Colder day",
    "subtitle": "Longer runs at the same power",
    "body": "A colder room loses heat faster, so a heater running at the same fixed power has less leftover energy per second to warm the air. It must therefore stay switched on longer to climb back to the upper mark.\n\nAfter two steps from reset, compare both heaters. The right room loses twice as much heat, marked by two blue arrows, so its heater is still glowing—yet at the same brightness and power. It runs two thirds of each cycle versus one third on the mild day.\n\nWhy use two marks? A gap avoids rapid switching near one value.",
    "source": "University of Illinois · Thermal Management, §1.1",
    "url": "https://courses.physics.illinois.edu/phys524/fa2023/phys524_units/5/Cooling_ThermalManagement.pdf#page=6",
    "related": [
      "switch",
      "mild"
    ]
  }
}
