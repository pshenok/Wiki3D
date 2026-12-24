export const articles = {
  "control": {
    "name": "Control unit",
    "subtitle": "Coordinating an instruction",
    "body": "Watch the row of gold indicators. Each one represents a stage of the example. The first stands for decoding an instruction to add two values.\n\nA control unit coordinates which values move and which operation takes place. The four lights are a guide to the story, independent of any particular processor design.",
    "source": "University of Hawaiʻi · Computer architecture",
    "url": "https://courses.ics.hawaii.edu/ReviewICS332/morea/020_ComputerArchitecture/ics332_computerarchitecture.pdf#page=21",
    "related": [
      "registers",
      "bus"
    ]
  },
  "registers": {
    "name": "Registers",
    "subtitle": "Values close to the operation",
    "body": "Look at the three small displays. The first two hold 2 and 3. The third starts empty and receives 5 after the addition.\n\nA register is a small storage location inside a processor. The model displays ordinary digits so that you can read the values at a glance.",
    "source": "University of Hawaiʻi · Computer architecture",
    "url": "https://courses.ics.hawaii.edu/ReviewICS332/morea/020_ComputerArchitecture/ics332_computerarchitecture.pdf#page=21",
    "related": [
      "alu",
      "control"
    ]
  },
  "alu": {
    "name": "Arithmetic logic unit",
    "subtitle": "Where the numbers meet",
    "body": "Find the blue block with the plus sign. It represents the arithmetic logic unit, often abbreviated ALU. During the third step, the result of adding 2 and 3 appears beside the sign.\n\nAn ALU can perform arithmetic and logic operations. The control unit determines which operation to apply to the inputs.",
    "source": "University of Hawaiʻi · Computer architecture",
    "url": "https://courses.ics.hawaii.edu/ReviewICS332/morea/020_ComputerArchitecture/ics332_computerarchitecture.pdf#page=21",
    "related": [
      "bus",
      "registers"
    ]
  },
  "bus": {
    "name": "Data paths",
    "subtitle": "Moving operands and results",
    "body": "The paths at the bottom represent connections between storage and computation. Watch the dots move toward the arithmetic unit as the inputs are read.\n\nAfter the addition the dots travel back toward the result register. Each dot indicates a transfer, without specifying the number of wires or bits.",
    "source": "University of Hawaiʻi · Computer architecture",
    "url": "https://courses.ics.hawaii.edu/ReviewICS332/morea/020_ComputerArchitecture/ics332_computerarchitecture.pdf#page=21",
    "related": [
      "control",
      "alu"
    ]
  }
}
