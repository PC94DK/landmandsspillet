export const RED_DAYS = [
  7, 11, 16, 24,
  30, 37, 45, 50,
  55, 62, 67, 74, 79,
  84, 89, 94, 98, 104, 108
];

export const SOW_DAYS = [
  28, 33, 37, 41, 45, 53, 58, 63, 69, 75, 80, 81
];

export function generateCalendarTrack() {
  const days = [];

  for (let day = 1; day <= 108; day++) {
    let row, col, quarter, month;

    if (day <= 27) {
      row = 30;
      col = day + 3;
      quarter = "q1";
      month = day <= 9 ? "JANUAR" : day <= 18 ? "FEBRUAR" : "MARTS";
    } else if (day <= 54) {
      const index = day - 27;
      row = 30 - index;
      col = 31;
      quarter = "q2";
      month = index <= 9 ? "APRIL" : index <= 18 ? "MAJ" : "JUNI";
    } else if (day <= 81) {
      const index = day - 54;
      row = 2;
      col = 31 - index;
      quarter = "q3";
      month = index <= 9 ? "JULI" : index <= 18 ? "AUGUST" : "SEPTEMBER";
    } else {
      const index = day - 81;
      row = index + 2;
      col = 2;
      quarter = "q4";
      month = index <= 9 ? "OKTOBER" : index <= 18 ? "NOVEMBER" : "DECEMBER";
    }

  days.push({
      day,
      row,
      col,
      quarter,
      month,
      isRed: RED_DAYS.includes(day),
      isSow: SOW_DAYS.includes(day),
      isMonthStart: (day - 1) % 9 === 0,
    });
  }

  return days;
}

export const MONTH_BANDS = [
  { name: "JANUAR", quarter: "q1", row: "31", col: "4 / 13", side: "bottom" },
  { name: "FEBRUAR", quarter: "q1", row: "31", col: "13 / 22", side: "bottom" },
  { name: "MARTS", quarter: "q1", row: "31", col: "22 / 31", side: "bottom" },

  { name: "APRIL", quarter: "q2", row: "21 / 30", col: "32", side: "right" },
  { name: "MAJ", quarter: "q2", row: "12 / 21", col: "32", side: "right" },
  { name: "JUNI", quarter: "q2", row: "3 / 12", col: "32", side: "right" },

  { name: "JULI", quarter: "q3", row: "1", col: "22 / 31", side: "top" },
  { name: "AUGUST", quarter: "q3", row: "1", col: "13 / 22", side: "top" },
  { name: "SEPTEMBER", quarter: "q3", row: "1", col: "4 / 13", side: "top" },

  { name: "OKTOBER", quarter: "q4", row: "3 / 12", col: "1", side: "left" },
  { name: "NOVEMBER", quarter: "q4", row: "12 / 21", col: "1", side: "left" },
  { name: "DECEMBER", quarter: "q4", row: "21 / 30", col: "1", side: "left" },
];

 export const PROPERTIES = [
  // ZONE 1: Øverst til venstre
    {
    id: "hm1",
    name: "HUSMANDSSTED",
    category: "husmandssted",
    labelAbove: true,
    x: 19,
    y: 20,
    fields: [
      { value: 10000, soil: "grain", dx: 8, dy: 76, rot: -6 },
      { value: 10000, soil: "meadow", dx: 8, dy: 40, rot: 4 },
      { value: 10000, soil: "plowed", dx: -44, dy: 58, rot: -8 },
    ],
  },

  {
    id: "hm2",
    name: "HUSMANDSSTED",
    category: "husmandssted",
    labelAbove: true,
    x: 19,
    y: 46,
    fields: [
      { value: 10000, soil: "meadow", dx: 8, dy: 76, rot: 6 },
      { value: 10000, soil: "grain", dx: 8, dy: 40, rot: -5 },
      { value: 10000, soil: "plowed", dx: 54, dy: 24, rot: 10 },
    ],
  },

  // ZONE 2: Nederst til venstre
  {
    id: "bg1",
    name: "BONDEGÅRD",
    category: "bondegaard",
    labelAbove: true,
    x: 21,
    y: 67,
    fields: [
      { value: 30000, soil: "plowed", dx: 8, dy: 76, rot: -6 },
      { value: 30000, soil: "grain", dx: 8, dy: 40, rot: 4 },
      { value: 30000, soil: "meadow", dx: 56, dy: 24, rot: -10 },
    ],
  },
  {
    id: "hm3",
    name: "HUSMANDSSTED",
    category: "husmandssted",
    labelAbove: false,
    x: 23,
    y: 91,
    fields: [
      { value: 10000, soil: "grain", dx: -44, dy: -26, rot: 12 },
      { value: 10000, soil: "meadow", dx: 8, dy: -40, rot: -4 },
      { value: 10000, soil: "plowed", dx: 54, dy: -20, rot: 10 },
    ],
  },

  // ZONE 3: Øverst i midten & øverst til højre
  {
    id: "bg2",
    name: "BONDEGÅRD",
    category: "bondegaard",
    labelAbove: true,
    x: 47,
    y: 16,
    fields: [
      { value: 30000, soil: "grain", dx: -48, dy: 34, rot: 8 },
      { value: 30000, soil: "gold", dx: -48, dy: -4, rot: -6 },
      { value: 30000, soil: "meadow", dx: 8, dy: 40, rot: -10 },
    ],
  },
  {
    id: "hg1",
    name: "HERREGÅRD",
    category: "herregaard",
    labelAbove: true,
    x: 78,
    y: 19,
    fields: [
      { value: 100000, soil: "gold", dx: -56, dy: 16, rot: 10 },
      { value: 100000, soil: "plowed", dx: -4, dy: 42, rot: -4 },
      { value: 100000, soil: "grain", dx: -56, dy: 52, rot: -8 },
    ],
  },

  // DEN 4. BONDEGÅRD (Midt-højre over midterstien)
  {
    id: "bg4",
    name: "BONDEGÅRD",
    category: "bondegaard",
    labelAbove: true,
    x: 65,
    y: 34,
    fields: [
      { value: 30000, soil: "meadow", dx: -52, dy: 34, rot: 8 },
      { value: 30000, soil: "plowed", dx: -52, dy: -4, rot: -6 },
      { value: 30000, soil: "grain", dx: 6, dy: 40, rot: -8 },
    ],
  },

  // CENTRUM: SLOTTET I MIDTEN (Uden marker)
  {
    id: "slot1",
    name: "SLOT",
    category: "slot",
    labelAbove: true,
    x: 55,
    y: 52,
    fields: [],
  },

  // ZONE 4: Højre side & bunden
  {
    id: "hm4",
    name: "HUSMANDSSTED",
    category: "husmandssted",
    labelAbove: true,
    x: 80,
    y: 47,
    fields: [
      { value: 10000, soil: "meadow", dx: -50, dy: 18, rot: 8 },
      { value: 10000, soil: "grain", dx: 0, dy: 42, rot: -4 },
      { value: 10000, soil: "plowed", dx: -50, dy: 54, rot: -8 },
    ],
  },
  {
    id: "bg3",
    name: "BONDEGÅRD",
    category: "bondegaard",
    labelAbove: true,
    x: 78,
    y: 68,
    fields: [
      { value: 30000, soil: "grain", dx: -52, dy: 18, rot: 10 },
      { value: 30000, soil: "gold", dx: 0, dy: 42, rot: -3 },
      { value: 30000, soil: "meadow", dx: -52, dy: 54, rot: -8 },
    ],
  },
  {
    id: "hg2",
    name: "HERREGÅRD",
    category: "herregaard",
    labelAbove: true,
    x: 52,
    y: 80,
    fields: [
      { value: 100000, soil: "gold", dx: -54, dy: 28, rot: 8 },
      { value: 100000, soil: "grain", dx: 6, dy: 42, rot: -4 },
      { value: 100000, soil: "meadow", dx: 56, dy: 24, rot: -8 },
    ],
  },
  {
    id: "hm5",
    name: "HUSMANDSSTED",
    category: "husmandssted",
    labelAbove: false,
    x: 78,
    y: 91,
    fields: [
      { value: 10000, soil: "plowed", dx: -48, dy: -26, rot: 10 },
      { value: 10000, soil: "meadow", dx: 6, dy: -40, rot: -4 },
      { value: 10000, soil: "grain", dx: 50, dy: -22, rot: -10 },
    ],
  },
  {
    id: "hm6",
    name: "HUSMANDSSTED",
    category: "husmandssted",
    labelAbove: true,
    x: 37,
    y: 31,
    fields: [
      { value: 10000, soil: "grain", dx: 50, dy: -16, rot: -8 },
      { value: 10000, soil: "meadow", dx: 50, dy: 22, rot: 8 },
      { value: 10000, soil: "plowed", dx: 4, dy: 40, rot: -4 },
    ],
  },
];




export const FORESTS = [
  { id: "skov1", value: 800000, x: 8, y: 7 },
  { id: "skov2", value: 600000, x: 36, y: 6 },
  { id: "skov3", value: 600000, x: 68, y: 6 },
  { id: "skov4", value: 1000000, x: 93, y: 7 },
  { id: "skov5", value: 600000, x: 6, y: 56 },
  { id: "skov6", value: 1500000, x: 94, y: 56 },
  { id: "skov7", value: 400000, x: 7, y: 94 },
  { id: "skov8", value: 1000000, x: 94, y: 94 },
];
