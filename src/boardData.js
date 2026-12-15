// Røde tal fra brættet
export const RED_DAYS = [
  7, 11, 16, 24,             // 1. kvartal (Jan-Mar)
  30, 34, 41, 47, 52,        // 2. kvartal (Apr-Jun)
  57, 61, 68, 74, 79,        // 3. kvartal (Jul-Sep)
  84, 89, 95, 102, 106       // 4. kvartal (Okt-Dec)
];

// Genererer alle 108 kalenderfelter med plads til månedsskinner langs yderkanten
export function generateCalendarTrack() {
  const days = [];

  for (let day = 1; day <= 108; day++) {
    let row, col, quarter, month;

    if (day <= 27) {
      // Nederste side (række 30, kolonne 4 til 30)
      row = 30;
      col = day + 3;
      quarter = "q1";
      month = day <= 9 ? "JANUAR" : day <= 18 ? "FEBRUAR" : "MARTS";
    } else if (day <= 54) {
      // Højre side (række 29 ned til 3, kolonne 31)
      const index = day - 27;
      row = 30 - index;
      col = 31;
      quarter = "q2";
      month = index <= 9 ? "APRIL" : index <= 18 ? "MAJ" : "JUNI";
    } else if (day <= 81) {
      // Øverste side (række 2, kolonne 30 ned til 4)
      const index = day - 54;
      row = 2;
      col = 31 - index;
      quarter = "q3";
      month = index <= 9 ? "JULI" : index <= 18 ? "AUGUST" : "SEPTEMBER";
    } else {
      // Venstre side (række 3 til 29, kolonne 2)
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
      isMonthStart: (day - 1) % 9 === 0,
    });
  }

  return days;
}

// De 12 månedsbånd langs yderkanten (hver måned spænder over 9 felter)
export const MONTH_BANDS = [
  // 1. Kvartal (Nederst - række 31)
  { name: "JANUAR", quarter: "q1", row: "31", col: "4 / 13", side: "bottom" },
  { name: "FEBRUAR", quarter: "q1", row: "31", col: "13 / 22", side: "bottom" },
  { name: "MARTS", quarter: "q1", row: "31", col: "22 / 31", side: "bottom" },

  // 2. Kvartal (Højre - kolonne 32, nedefra og op)
  { name: "APRIL", quarter: "q2", row: "21 / 30", col: "32", side: "right" },
  { name: "MAJ", quarter: "q2", row: "12 / 21", col: "32", side: "right" },
  { name: "JUNI", quarter: "q2", row: "3 / 12", col: "32", side: "right" },

  // 3. Kvartal (Øverst - række 1, højre mod venstre)
  { name: "JULI", quarter: "q3", row: "1", col: "22 / 31", side: "top" },
  { name: "AUGUST", quarter: "q3", row: "1", col: "13 / 22", side: "top" },
  { name: "SEPTEMBER", quarter: "q3", row: "1", col: "4 / 13", side: "top" },

  // 4. Kvartal (Venstre - kolonne 1, oppefra og ned)
  { name: "OKTOBER", quarter: "q4", row: "3 / 12", col: "1", side: "left" },
  { name: "NOVEMBER", quarter: "q4", row: "12 / 21", col: "1", side: "left" },
  { name: "DECEMBER", quarter: "q4", row: "21 / 30", col: "1", side: "left" },
];

// Ejendomme (Gårde) inde på landkortet
export const PROPERTIES = [
  { id: "hm1", name: "Husmandssted", category: "husmandssted", fields: [10000, 10000, 10000] },
  { id: "hm2", name: "Husmandssted", category: "husmandssted", fields: [10000, 10000, 10000] },
  { id: "hm3", name: "Husmandssted", category: "husmandssted", fields: [10000, 10000, 10000] },
  { id: "hm4", name: "Husmandssted", category: "husmandssted", fields: [10000, 10000, 20000] },
  { id: "hm5", name: "Husmandssted", category: "husmandssted", fields: [10000, 10000, 10000] },

  { id: "bg1", name: "Bondegård", category: "bondegaard", fields: [30000, 30000, 20000] },
  { id: "bg2", name: "Bondegård", category: "bondegaard", fields: [30000, 30000, 50000] },
  { id: "bg3", name: "Bondegård", category: "bondegaard", fields: [30000, 30000, 30000] },

  { id: "hg1", name: "Herregård", category: "herregaard", fields: [100000, 100000, 100000] },
  { id: "hg2", name: "Herregård", category: "herregaard", fields: [100000, 100000, 200000] },

  { id: "slot1", name: "Gods / Slot", category: "slot", fields: [300000, 300000, 500000] },
];

// Skovlodder spredt rundt på landkortet
export const FORESTS = [
  { id: "skov1", name: "Skov", value: 400000 },
  { id: "skov2", name: "Skov", value: 600000 },
  { id: "skov3", name: "Skov", value: 600000 },
  { id: "skov4", name: "Skov", value: 800000 },
  { id: "skov5", name: "Skov", value: 1000000 },
  { id: "skov6", name: "Skov", value: 1000000 },
  { id: "skov7", name: "Skov", value: 1500000 },
];
