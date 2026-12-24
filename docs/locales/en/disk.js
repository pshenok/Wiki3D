export const articles = {
  "platter": {
    "name": "Magnetic platter",
    "subtitle": "Tracks on a disk",
    "body": "Look for circular tracks around the center of the platter. The gold ring marks one track. The radial lines illustrate how a track can be divided into sectors.\n\nA magnetic coating stores the information. The broad lines are visual guides. A real drive packs many more tracks onto each surface.",
    "source": "Stanford CS111 · Magnetic disks",
    "url": "https://web.stanford.edu/~ouster/cs111-spring24/lectures/disks/",
    "related": [
      "spindle",
      "actuator"
    ]
  },
  "spindle": {
    "name": "Spindle",
    "subtitle": "Turning the platter stack",
    "body": "Follow a dark fastener on the central hub as it goes around. The two disks rotate about the same shaft and sweep together through the same angle.\n\nWhen a head is on the correct track it may still have to wait for the desired sector to rotate into reach. This delay is called rotational latency.",
    "source": "Stanford CS111 · Magnetic disks",
    "url": "https://web.stanford.edu/~ouster/cs111-spring24/lectures/disks/",
    "related": [
      "head",
      "platter"
    ]
  },
  "head": {
    "name": "Read/write head",
    "subtitle": "Following a track",
    "body": "Look for the small dark block near the end of the arm. The head reads and changes magnetic information on a passing surface.\n\nThe clearance is enlarged to make the head visible. Watch how turning the arm changes the distance between the head and the center of the disk.",
    "source": "Stanford CS111 · Magnetic disks",
    "url": "https://web.stanford.edu/~ouster/cs111-spring24/lectures/disks/",
    "related": [
      "actuator",
      "spindle"
    ]
  },
  "actuator": {
    "name": "Actuator",
    "subtitle": "Seeking a track",
    "body": "Find the pivot beside the platters. The actuator moves the arm in an arc to position the head above a chosen track.\n\nThe time spent reaching a track is called seek time. The disk can keep turning throughout that movement.",
    "source": "Stanford CS111 · Magnetic disks",
    "url": "https://web.stanford.edu/~ouster/cs111-spring24/lectures/disks/",
    "related": [
      "platter",
      "head"
    ]
  }
}
