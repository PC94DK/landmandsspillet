import { useState } from 'react';
import { generateCalendarTrack, MONTH_BANDS, PROPERTIES, FORESTS } from './boardData';
import './App.css';

const CALENDAR_DAYS = generateCalendarTrack();
const TOP_DAYS = CALENDAR_DAYS.filter((d) => d.quarter === 'q3').reverse(); // 81 ned til 55
const OTHER_DAYS = CALENDAR_DAYS.filter((d) => d.quarter !== 'q3');
const OTHER_MONTHS = MONTH_BANDS.filter((m) => m.quarter !== 'q3');

function App() {
  const [selectedItem, setSelectedItem] = useState(null);

  return (
    <div className="board-wrapper">
      <div className="alga-board">
        
        {/* HJØRNE 1 (Nederst til venstre): 4. Kvartal */}
        <div className="corner corner-bottom-left q4-bg">
          <span>4. KVARTAL</span>
        </div>

        {/* SELVSTÆNDIGT START-FELT */}
        <div
          onClick={() => setSelectedItem("START (Felt 0)")}
          className="start-space"
        >
          <span>START</span>
        </div>

        {/* HJØRNE 2 (Nederst til højre): 1. Kvartal */}
        <div className="corner corner-bottom-right q1-bg">
          <span>1. KVARTAL</span>
        </div>

        {/* HJØRNE 3 (Øverst til højre): 2. Kvartal */}
        <div className="corner corner-top-right q2-bg">
          <span>2. KVARTAL</span>
        </div>

        {/* HJØRNE 4 (Øverst til venstre): 3. Kvartal - samme kvadratiske størrelse som de 3 andre hjørner */}
        <div className="corner corner-top-left q3-bg">
          <span>3. KVARTAL</span>
        </div>

        {/* ØVERSTE RÆKKE (3. Kvartal: September, August, Juli + dag 81 ned til 55 fordelt jævnt uden tomt felt) */}
        <div className="top-quarter-bar q3-bg">
          <div className="top-months">
            <span>SEPTEMBER</span>
            <span>AUGUST</span>
            <span>JULI</span>
          </div>
          <div className="top-days">
            {TOP_DAYS.map((item) => (
              <div
                key={item.day}
                onClick={() => setSelectedItem(`Dag ${item.day} (${item.month})`)}
                className={`top-day-cell ${item.day === 72 || item.day === 63 ? 'month-divider-right' : ''}`}
                title={`Dag ${item.day} - ${item.month}`}
              >
                <span className={`day-number ${item.isRed ? 'red-day' : ''}`}>
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* DE ØVRIGE 9 MÅNEDSBÅND (1., 2. og 4. kvartal) */}
        {OTHER_MONTHS.map((m) => (
          <div
            key={m.name}
            className={`month-band ${m.quarter}-bg side-${m.side}`}
            style={{
              gridRow: m.row,
              gridColumn: m.col,
            }}
          >
            <span>{m.name}</span>
          </div>
        ))}

        {/* DE ØVRIGE 81 KALENDERFELTER (1., 2. og 4. kvartal) */}
        {OTHER_DAYS.map((item) => (
          <div
            key={item.day}
            onClick={() => setSelectedItem(`Dag ${item.day} (${item.month})`)}
            className={`day-cell ${item.quarter}-bg ${item.isMonthStart ? 'month-divider' : ''}`}
            style={{
              gridRow: item.row,
              gridColumn: item.col,
            }}
            title={`Dag ${item.day} - ${item.month}`}
          >
            <span className={`day-number ${item.isRed ? 'red-day' : ''}`}>
              {item.day}
            </span>
          </div>
        ))}

        {/* MIDTEN AF BRÆTTET: Landskabet */}
        <div className="inland-map">
          <div className="properties-grid">
            {PROPERTIES.map((prop) => (
              <div
                key={prop.id}
                onClick={() => setSelectedItem(`${prop.name} (${prop.fields.map(f => f.toLocaleString()).join(' / ')})`)}
                className={`property-card cat-${prop.category}`}
              >
                <div className="property-header">
                  <span className="house-icon">
                    {prop.category === 'slot' ? '🏰' : prop.category === 'herregaard' ? '🏛️' : prop.category === 'bondegaard' ? '🏡' : '🏠'}
                  </span>
                  <strong>{prop.name}</strong>
                </div>
                <div className="property-fields">
                  {prop.fields.map((val, idx) => (
                    <div key={idx} className="field-plot">
                      {(val / 1000)}k
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="forests-row">
            {FORESTS.map((forest) => (
              <div
                key={forest.id}
                onClick={() => setSelectedItem(`Skovlod: ${forest.value.toLocaleString()} kr.`)}
                className="forest-badge"
              >
                🌲 {forest.value.toLocaleString()}
              </div>
            ))}
          </div>

          {selectedItem && (
            <div className="inspect-banner">
              Valgt: <strong>{selectedItem}</strong>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;
