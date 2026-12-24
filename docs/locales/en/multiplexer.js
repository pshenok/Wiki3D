export const articles = {
  "data": {
    "name": "Data inputs",
    "subtitle": "Four independent bits",
    "body": "The left column reads 1, 0, 1, 0 from top to bottom. One bright lamp marks the selected row. The lit indicator follows the selection even when the data value in that row is zero.\n\nThese input values stay fixed while the address changes. A circuit could change any of them independently. Only the selected value determines the current output.",
    "source": "MIT · Multiple Inputs, Single Output",
    "url": "https://pcb.mit.edu/lectures/slides/IAP2026PCBClassLecture04.pdf#page=15",
    "related": [
      "select",
      "output"
    ]
  },
  "select": {
    "name": "Select lines",
    "subtitle": "Two bits choose a row",
    "body": "The two small digits below the chip give the address, with the higher place on the left. The gold numeral on the chip shows that same address in decimal.\n\nCounting from zero, address 10 in binary means row 2, the third input from the top. Two control bits give exactly four possible selections.",
    "source": "MIT · Multiple Inputs, Single Output",
    "url": "https://pcb.mit.edu/lectures/slides/IAP2026PCBClassLecture04.pdf#page=15",
    "related": [
      "data",
      "output"
    ]
  },
  "output": {
    "name": "Single output",
    "subtitle": "A copy of one input",
    "body": "Follow the line from the chip to the large digit. It copies the bit from the row with the bright indicator. When the address changes from 10 to 11, the output changes from 1 to 0.\n\nSeveral input rows may contain the same value. Reading the output alone therefore does not generally identify which row was selected.",
    "source": "MIT · Multiple Inputs, Single Output",
    "url": "https://pcb.mit.edu/lectures/slides/IAP2026PCBClassLecture04.pdf#page=15",
    "related": [
      "data",
      "select"
    ]
  }
}
