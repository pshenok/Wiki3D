export const articles = {
  "sun": {
    "name": "Sun gear",
    "subtitle": "18 teeth · Input",
    "body": "The small gold gear at the center drives all three planets. The tiny gold mark on the shaft helps you count revolutions.\n\nWatch one of the teal pins. The sun makes four turns while the pin goes around the center just once. This reduction depends on the tooth counts of the sun and the stationary outer ring.",
    "source": "Applied Mechanics · Jönköping University",
    "url": "https://mechanics.ju.se/MachineElements/planetary-gears.html",
    "related": [
      "carrier",
      "planets",
      "ring"
    ]
  },
  "planets": {
    "name": "Planet gears",
    "subtitle": "Three moving axes",
    "body": "Follow the gold dot on one of the silver gears. It circles the teal pin while the pin itself travels around the sun.\n\nEach planet touches the sun on one side and the fixed ring on the other. The planet spins in the opposite direction to the sun as the moving carrier takes it around the center.",
    "source": "Applied Mechanics · Jönköping University",
    "url": "https://mechanics.ju.se/MachineElements/planetary-gears.html",
    "related": [
      "sun",
      "carrier"
    ]
  },
  "carrier": {
    "name": "Carrier",
    "subtitle": "4 to 1 reduction",
    "body": "The three arms on the back of the gear set join the planet pins to a common output shaft. Each planet can rotate freely on its pin.\n\nWith the ring fixed, the reduction ratio is one plus the ring tooth count divided by the sun tooth count. Here that gives 1 + 54 ÷ 18 = 4. The carrier turns in the same direction as the input.",
    "source": "Applied Mechanics · Jönköping University",
    "url": "https://mechanics.ju.se/MachineElements/planetary-gears.html",
    "related": [
      "planets",
      "ring"
    ]
  },
  "ring": {
    "name": "Ring gear",
    "subtitle": "54 teeth · Fixed",
    "body": "The teeth of the outer ring face inward. Look for a bolt on the blue rim and watch the planet gears roll past it.\n\nThe sun and planets have 18 teeth each. To span the sun plus one planet on each side, the ring needs 18 + 2 × 18 = 54 teeth of the same pitch.",
    "source": "Applied Mechanics · Jönköping University",
    "url": "https://mechanics.ju.se/MachineElements/planetary-gears.html",
    "related": [
      "sun",
      "planets"
    ]
  }
}
