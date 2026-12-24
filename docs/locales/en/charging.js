export const articles = {
  "resistance": {
    "name": "Series resistor",
    "subtitle": "What limits the initial surge?",
    "body": "Follow the upper terminal to the striped resistor. At the moment of connection the uncharged capacitor has zero voltage, leaving the full supply voltage across the resistor.\n\nThe initial current equals supply voltage divided by resistance. Increasing resistance reduces that current and stretches the charging process over more time.",
    "source": "OpenStax · University Physics II, 10.5",
    "url": "https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits",
    "related": [
      "storage",
      "curve"
    ]
  },
  "storage": {
    "name": "Charge buildup",
    "subtitle": "The rising voltage",
    "body": "Watch the row of lights on the red plate. Each additional increment takes longer because less voltage remains across the series resistor as the capacitor charges.\n\nThe stored charge equals capacitance times capacitor voltage. With the supply held steady, the voltage tends toward the supply value and current approaches zero.",
    "source": "OpenStax · University Physics II, 10.5",
    "url": "https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits",
    "related": [
      "resistance",
      "curve"
    ]
  },
  "curve": {
    "name": "One time constant",
    "subtitle": "A pair of complementary curves",
    "body": "The vertical gold line marks the product of resistance and capacitance, called the time constant. The rising curve has reached about 63 percent of its final voltage there.\n\nThe falling curve shows current relative to its initial value. About 37 percent remains after one time constant. After five, the charging current has fallen below one percent.",
    "source": "OpenStax · University Physics II, 10.5",
    "url": "https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits",
    "related": [
      "resistance",
      "storage"
    ]
  }
}
