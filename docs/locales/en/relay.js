export const articles = {
  "coil": {
    "name": "Electromagnet",
    "subtitle": "A control input",
    "body": "The copper wire wraps around a central metal post. Current through that winding magnetizes the core and attracts the metal arm above it.\n\nThe winding and the switched contacts belong to separate electrical paths. Mechanical movement passes the control action from one to the other.",
    "source": "Omron · General-purpose relays",
    "url": "https://www.ia.omron.com/support/guide/36/introduction.html",
    "related": [
      "arm",
      "contacts"
    ]
  },
  "arm": {
    "name": "Hinged armature",
    "subtitle": "A small tilt at the pivot",
    "body": "Find the gold pivot at the left end. The strip turns only a little, but the contact far to the right crosses a visible gap.\n\nWhen the coil is de-energized a restoring force, commonly from a spring, returns the armature. This model shows the return motion without the spring.",
    "source": "Omron · General-purpose relays",
    "url": "https://www.ia.omron.com/support/guide/36/introduction.html",
    "related": [
      "coil",
      "contacts"
    ]
  },
  "contacts": {
    "name": "Normally open contacts",
    "subtitle": "The last fraction of travel",
    "body": "Look at the two small faces on the right. The indicator changes color when the arm lands on the fixed contact. The switched path is now continuous.\n\nNormally open describes the unpowered condition of the coil. Other relay designs can open a resting connection when the coil is powered.",
    "source": "Omron · General-purpose relays",
    "url": "https://www.ia.omron.com/support/guide/36/introduction.html",
    "related": [
      "coil",
      "arm"
    ]
  }
}
