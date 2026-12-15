import { generateCalendarTrack, MONTH_BANDS, PROPERTIES, FORESTS } from './boardData';
import './App.css';

const CALENDAR_DAYS = generateCalendarTrack();
const TOP_DAYS = CALENDAR_DAYS.filter((d) => d.quarter === 'q3').reverse();
const OTHER_DAYS = CALENDAR_DAYS.filter((d) => d.quarter !== 'q3');
const OTHER_MONTHS = MONTH_BANDS.filter((m) => m.quarter !== 'q3');

function BuildingIllustration({ category }) {
  if (category === 'husmandssted') {
    return (
      <svg className="building-svg" viewBox="0 0 80 54">
        <polygon points="12,26 40,8 68,26" fill="#c0392b" stroke="#78281f" strokeWidth="2" />
        <rect x="52" y="10" width="6" height="12" fill="#922b21" />
        <rect x="16" y="26" width="48" height="22" fill="#e74c3c" stroke="#78281f" strokeWidth="1.5" />
        <rect x="35" y="34" width="10" height="14" fill="#f5cba7" />
        <rect x="22" y="32" width="8" height="8" fill="#fef9e7" stroke="#78281f" strokeWidth="1" />
        <rect x="50" y="32" width="8" height="8" fill="#fef9e7" stroke="#78281f" strokeWidth="1" />
      </svg>
    );
  }

  if (category === 'bondegaard') {
    return (
      <svg className="building-svg" viewBox="0 0 96 60">
        <polygon points="10,24 48,6 86,24" fill="#a93226" stroke="#641e16" strokeWidth="2" />
        <rect x="14" y="24" width="68" height="18" fill="#fdfefe" stroke="#7f8c8d" strokeWidth="1.5" />
        <rect x="24" y="28" width="8" height="8" fill="#d4efdf" stroke="#5d6d7e" strokeWidth="1" />
        <rect x="44" y="28" width="8" height="14" fill="#784212" />
        <rect x="64" y="28" width="8" height="8" fill="#d4efdf" stroke="#5d6d7e" strokeWidth="1" />
        <rect x="10" y="38" width="22" height="16" fill="#f2f4f4" stroke="#7f8c8d" strokeWidth="1.5" />
        <rect x="64" y="38" width="22" height="16" fill="#f2f4f4" stroke="#7f8c8d" strokeWidth="1.5" />
      </svg>
    );
  }

  if (category === 'herregaard') {
    return (
      <svg className="building-svg" viewBox="0 0 110 64">
        <polygon points="14,26 55,6 96,26" fill="#34495e" stroke="#1c2833" strokeWidth="2" />
        <polygon points="42,26 55,14 68,26" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="18" y="26" width="74" height="24" fill="#f7dc6f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="8" y="34" width="16" height="22" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="86" y="34" width="16" height="22" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="50" y="36" width="10" height="14" fill="#7e5109" />
        <rect x="26" y="32" width="7" height="9" fill="#fef9e7" />
        <rect x="37" y="32" width="7" height="9" fill="#fef9e7" />
        <rect x="66" y="32" width="7" height="9" fill="#fef9e7" />
        <rect x="77" y="32" width="7" height="9" fill="#fef9e7" />
      </svg>
    );
  }

  return (
    <svg className="building-svg slot-svg" viewBox="0 0 120 76">
      <polygon points="12,24 22,4 32,24" fill="#2c3e50" />
      <polygon points="88,24 98,4 108,24" fill="#2c3e50" />
      <rect x="14" y="24" width="16" height="42" fill="#f5b7b1" stroke="#922b21" strokeWidth="1.5" />
      <rect x="90" y="24" width="16" height="42" fill="#f5b7b1" stroke="#922b21" strokeWidth="1.5" />
      <polygon points="48,20 60,2 72,20" fill="#2c3e50" />
      <rect x="30" y="28" width="60" height="38" fill="#fadbd8" stroke="#922b21" strokeWidth="1.5" />
      <rect x="52" y="20" width="16" height="46" fill="#f5b7b1" stroke="#922b21" strokeWidth="1.5" />
      <path d="M 54 66 L 54 52 A 6 6 0 0 1 66 52 L 66 66 Z" fill="#641e16" />
      <rect x="36" y="35" width="8" height="10" fill="#fef9e7" />
      <rect x="76" y="35" width="8" height="10" fill="#fef9e7" />
      <rect x="36" y="50" width="8" height="10" fill="#fef9e7" />
      <rect x="76" y="50" width="8" height="10" fill="#fef9e7" />
    </svg>
  );
}
function App() {
  return (
    <div className="board-wrapper">
      <div className="alga-board">
        <div className="corner corner-bottom-left q4-bg">
          <span>4. KVARTAL</span>
        </div>

        <div className="start-space">
          <span>START</span>
        </div>

        <div className="corner corner-bottom-right q1-bg">
          <span>1. KVARTAL</span>
        </div>

        <div className="corner corner-top-right q2-bg">
          <span>2. KVARTAL</span>
        </div>

        <div className="corner corner-top-left q3-bg">
          <span>3. KVARTAL</span>
        </div>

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

        {OTHER_DAYS.map((item) => (
          <div
            key={item.day}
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

        <div className="inland-map">
          <svg className="landscape-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">
            <defs>
              <filter id="grass-texture" x="0%" y="0%" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" seed="12" result="noise" />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.25
                          0 0 0 0 0.45
                          0 0 0 0 0.15
                          0 0 0 0.14 0"
                  in="noise"
                  result="coloredNoise"
                />
                <feComposite operator="in" in2="SourceGraphic" />
              </filter>

              <radialGradient id="lake-water" cx="45%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#5dade2" />
                <stop offset="65%" stopColor="#2e86c1" />
                <stop offset="92%" stopColor="#1b4f72" />
                <stop offset="100%" stopColor="#d5c49b" />
              </radialGradient>

              <linearGradient id="river-water" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1b4f72" />
                <stop offset="25%" stopColor="#2e86c1" />
                <stop offset="50%" stopColor="#5dade2" />
                <stop offset="75%" stopColor="#2e86c1" />
                <stop offset="100%" stopColor="#1b4f72" />
              </linearGradient>

              <radialGradient id="meadow-base" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stopColor="#7cb342" />
                <stop offset="60%" stopColor="#689f38" />
                <stop offset="100%" stopColor="#558b2f" />
              </radialGradient>
            </defs>

            <rect width="1000" height="1000" fill="url(#meadow-base)" />
            <ellipse cx="260" cy="240" rx="340" ry="260" fill="#8bc34a" opacity="0.35" />
            <ellipse cx="760" cy="720" rx="350" ry="280" fill="#558b2f" opacity="0.35" />
            <ellipse cx="750" cy="220" rx="260" ry="210" fill="#9ccc65" opacity="0.3" />
            <rect width="1000" height="1000" fill="#33691e" filter="url(#grass-texture)" />
            <g strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path
                d="M 110 135 Q 340 95, 520 98 Q 700 95, 895 135 Q 925 320, 915 470 Q 925 680, 885 845 Q 700 765, 520 755 Q 340 765, 135 845 Q 95 680, 105 470 Q 95 320, 110 135 Z"
                stroke="#6b5b3e"
                strokeWidth="20"
                opacity="0.7"
              />
              <path
                d="M 105 405 Q 320 425, 550 450 Q 730 435, 915 415"
                stroke="#6b5b3e"
                strokeWidth="18"
                opacity="0.7"
              />
              <path
                d="M 520 98 Q 545 275, 550 450 Q 555 605, 520 755"
                stroke="#6b5b3e"
                strokeWidth="18"
                opacity="0.7"
              />
              <path
                d="M 110 160 L 160 190 M 105 425 L 160 440 M 115 675 L 200 680 M 175 830 L 220 885 M 370 428 L 370 325 M 470 98 L 470 162 M 780 112 L 780 192 M 650 442 L 650 350 M 915 435 L 800 475 M 900 675 L 820 680 M 825 825 L 780 900 M 520 755 L 520 805 M 550 450 L 550 505"
                stroke="#6b5b3e"
                strokeWidth="14"
                opacity="0.7"
              />

              <path
                d="M 110 135 Q 340 95, 520 98 Q 700 95, 895 135 Q 925 320, 915 470 Q 925 680, 885 845 Q 700 765, 520 755 Q 340 765, 135 845 Q 95 680, 105 470 Q 95 320, 110 135 Z"
                stroke="#d6c59c"
                strokeWidth="14"
              />
              <path
                d="M 105 405 Q 320 425, 550 450 Q 730 435, 915 415"
                stroke="#d6c59c"
                strokeWidth="13"
              />
              <path
                d="M 520 98 Q 545 275, 550 450 Q 555 605, 520 755"
                stroke="#d6c59c"
                strokeWidth="13"
              />
              <path
                d="M 110 160 L 160 190 M 105 425 L 160 440 M 115 675 L 200 680 M 175 830 L 220 885 M 370 428 L 370 325 M 470 98 L 470 162 M 780 112 L 780 192 M 650 442 L 650 350 M 915 435 L 800 475 M 900 675 L 820 680 M 825 825 L 780 900 M 520 755 L 520 805 M 550 450 L 550 505"
                stroke="#d6c59c"
                strokeWidth="9"
              />

              <path
                d="M 110 135 Q 340 95, 520 98 Q 700 95, 895 135 Q 925 320, 915 470 Q 925 680, 885 845 Q 700 765, 520 755 Q 340 765, 135 845 Q 95 680, 105 470 Q 95 320, 110 135 Z"
                stroke="#b09c72"
                strokeWidth="2.5"
                strokeDasharray="18 14"
                opacity="0.75"
              />
              <path
                d="M 105 405 Q 320 425, 550 450 Q 730 435, 915 415"
                stroke="#b09c72"
                strokeWidth="2.5"
                strokeDasharray="16 12"
                opacity="0.75"
              />
            </g>

            <path
              d="M 275 0 C 265 160, 275 310, 320 420 C 370 520, 415 550, 385 680 C 355 810, 365 910, 380 1000"
              fill="none"
              stroke="#c2b280"
              strokeWidth="42"
              strokeLinecap="round"
            />
            <path
              d="M 275 0 C 265 160, 275 310, 320 420 C 370 520, 415 550, 385 680 C 355 810, 365 910, 380 1000"
              fill="none"
              stroke="url(#river-water)"
              strokeWidth="34"
              strokeLinecap="round"
            />
            <path
              d="M 275 40 C 268 180, 278 310, 322 420 C 372 520, 412 550, 383 680 C 355 810, 366 910, 379 980"
              fill="none"
              stroke="#aed6f1"
              strokeWidth="2"
              strokeDasharray="14 22"
              opacity="0.65"
            />

            <ellipse cx="468" cy="635" rx="39" ry="51" fill="#c2b280" />
            <ellipse cx="468" cy="635" rx="35" ry="47" fill="url(#lake-water)" />
            <ellipse cx="462" cy="625" rx="16" ry="22" fill="none" stroke="#aed6f1" strokeWidth="1.5" opacity="0.5" />

            <ellipse cx="675" cy="615" rx="45" ry="35" fill="#c2b280" />
            <ellipse cx="675" cy="615" rx="41" ry="31" fill="url(#lake-water)" />
            <ellipse cx="668" cy="610" rx="20" ry="13" fill="none" stroke="#aed6f1" strokeWidth="1.5" opacity="0.5" />
            <g transform="translate(270, 111) rotate(-5)">
              <rect x="-26" y="-11" width="52" height="26" rx="4" fill="#0d2b42" opacity="0.45" />
              <rect x="-28" y="-14" width="8" height="28" rx="2" fill="#7f8c8d" stroke="#34495e" strokeWidth="1.5" />
              <rect x="20" y="-14" width="8" height="28" rx="2" fill="#7f8c8d" stroke="#34495e" strokeWidth="1.5" />
              <rect x="-24" y="-11" width="48" height="22" rx="2" fill="#9c5a2b" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="-16" y1="-11" x2="-16" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="-8" y1="-11" x2="-8" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="8" y1="-11" x2="8" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="16" y1="-11" x2="16" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <rect x="-25" y="-13" width="50" height="3.5" rx="1" fill="#6e3b17" stroke="#3b1c08" strokeWidth="1" />
              <rect x="-25" y="9.5" width="50" height="3.5" rx="1" fill="#6e3b17" stroke="#3b1c08" strokeWidth="1" />
            </g>

            <g transform="translate(321, 425) rotate(7)">
              <rect x="-26" y="-11" width="52" height="26" rx="4" fill="#0d2b42" opacity="0.45" />
              <rect x="-28" y="-14" width="8" height="28" rx="2" fill="#7f8c8d" stroke="#34495e" strokeWidth="1.5" />
              <rect x="20" y="-14" width="8" height="28" rx="2" fill="#7f8c8d" stroke="#34495e" strokeWidth="1.5" />
              <rect x="-24" y="-11" width="48" height="22" rx="2" fill="#9c5a2b" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="-16" y1="-11" x2="-16" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="-8" y1="-11" x2="-8" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="8" y1="-11" x2="8" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="16" y1="-11" x2="16" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <rect x="-25" y="-13" width="50" height="3.5" rx="1" fill="#6e3b17" stroke="#3b1c08" strokeWidth="1" />
              <rect x="-25" y="9.5" width="50" height="3.5" rx="1" fill="#6e3b17" stroke="#3b1c08" strokeWidth="1" />
            </g>

            <g transform="translate(366, 775) rotate(-14)">
              <rect x="-26" y="-11" width="52" height="26" rx="4" fill="#0d2b42" opacity="0.45" />
              <rect x="-28" y="-14" width="8" height="28" rx="2" fill="#7f8c8d" stroke="#34495e" strokeWidth="1.5" />
              <rect x="20" y="-14" width="8" height="28" rx="2" fill="#7f8c8d" stroke="#34495e" strokeWidth="1.5" />
              <rect x="-24" y="-11" width="48" height="22" rx="2" fill="#9c5a2b" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="-16" y1="-11" x2="-16" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="-8" y1="-11" x2="-8" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="8" y1="-11" x2="8" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <line x1="16" y1="-11" x2="16" y2="11" stroke="#4a2311" strokeWidth="1.5" />
              <rect x="-25" y="-13" width="50" height="3.5" rx="1" fill="#6e3b17" stroke="#3b1c08" strokeWidth="1" />
              <rect x="-25" y="9.5" width="50" height="3.5" rx="1" fill="#6e3b17" stroke="#3b1c08" strokeWidth="1" />
            </g>

            <g stroke="#2e5a1c" strokeWidth="1.5" strokeLinecap="round">
              <path d="M 432 645 L 429 633 M 436 647 L 436 631 M 440 645 L 443 634" />
              <path d="M 712 622 L 710 610 M 716 624 L 716 608 M 720 622 L 723 611" />
              <path d="M 304 295 L 301 283 M 308 297 L 308 281 M 312 295 L 315 284" />
            </g>

            <g transform="translate(672, 616) rotate(-15)">
              <ellipse cx="0" cy="0" rx="11" ry="4.5" fill="#a0522d" stroke="#4a2311" strokeWidth="1.2" />
              <line x1="-4" y1="-3" x2="-4" y2="3" stroke="#5c2d0c" strokeWidth="1.5" />
              <line x1="3" y1="-3" x2="3" y2="3" stroke="#5c2d0c" strokeWidth="1.5" />
              <line x1="-1" y1="-8" x2="1" y2="8" stroke="#d7ccc8" strokeWidth="1.2" />
            </g>

            <g transform="translate(595, 650)">
              <ellipse cx="0" cy="0" rx="8" ry="4.5" fill="#ffffff" stroke="#2c3e50" strokeWidth="1" />
              <circle cx="-2" cy="-1" r="2" fill="#2c3e50" />
              <circle cx="3" cy="1" r="1.8" fill="#2c3e50" />
              <circle cx="8" cy="-1" r="2.8" fill="#ffffff" stroke="#2c3e50" strokeWidth="1" />
            </g>
            <g transform="translate(618, 668) scale(-1, 1)">
              <ellipse cx="0" cy="0" rx="7.5" ry="4" fill="#ffffff" stroke="#2c3e50" strokeWidth="1" />
              <circle cx="-1" cy="0" r="2.2" fill="#6e2c00" />
              <circle cx="7.5" cy="-1" r="2.5" fill="#ffffff" stroke="#2c3e50" strokeWidth="1" />
            </g>

            <g transform="translate(320, 610)">
              <circle cx="0" cy="0" r="4.5" fill="#f8f9f9" stroke="#7f8c8d" strokeWidth="1" />
              <circle cx="4.5" cy="-1" r="2" fill="#2c3e50" />
            </g>
            <g transform="translate(334, 624)">
              <circle cx="0" cy="0" r="4" fill="#f8f9f9" stroke="#7f8c8d" strokeWidth="1" />
              <circle cx="-4" cy="-1" r="1.8" fill="#2c3e50" />
            </g>

            <g transform="translate(430, 520) rotate(12)">
              <rect x="-7" y="-5" width="14" height="10" rx="3" fill="#f1c40f" stroke="#b7950b" strokeWidth="1.2" />
              <line x1="-2" y1="-5" x2="-2" y2="5" stroke="#b7950b" strokeWidth="1" />
              <line x1="3" y1="-5" x2="3" y2="5" stroke="#b7950b" strokeWidth="1" />
            </g>
            <g transform="translate(730, 535) rotate(-18)">
              <rect x="-7" y="-5" width="14" height="10" rx="3" fill="#f1c40f" stroke="#b7950b" strokeWidth="1.2" />
              <line x1="-2" y1="-5" x2="-2" y2="5" stroke="#b7950b" strokeWidth="1" />
              <line x1="3" y1="-5" x2="3" y2="5" stroke="#b7950b" strokeWidth="1" />
            </g>

            <g>
              <circle cx="235" cy="295" r="13" fill="#2e7d32" />
              <circle cx="231" cy="291" r="9" fill="#43a047" />
              <circle cx="315" cy="705" r="14" fill="#2e7d32" />
              <circle cx="311" cy="701" r="10" fill="#43a047" />
              <circle cx="855" cy="310" r="13" fill="#2e7d32" />
              <circle cx="851" cy="306" r="9" fill="#43a047" />
              <circle cx="645" cy="710" r="12" fill="#2e7d32" />
              <circle cx="641" cy="706" r="8" fill="#43a047" />
              <circle cx="495" cy="365" r="6" fill="#388e3c" />
              <circle cx="503" cy="368" r="5" fill="#4caf50" />
              <circle cx="415" cy="715" r="6" fill="#388e3c" />
              <circle cx="145" cy="340" r="5" fill="#4caf50" />
              <circle cx="850" cy="760" r="6" fill="#388e3c" />
            </g>
                        {/* EKSTRA DETALJER OPPE TIL HØJRE (MELLEM BONDEGÅRD OG HERREGÅRD) */}
            <g>
              {/* Løvtræ og busk ved stien */}
              <circle cx="625" cy="165" r="13" fill="#2e7d32" />
              <circle cx="621" cy="161" r="9" fill="#43a047" />
              <circle cx="642" cy="175" r="6" fill="#388e3c" />

              {/* To brune heste på engen */}
              <g transform="translate(590, 225)">
                <ellipse cx="0" cy="0" rx="8.5" ry="4" fill="#8d4925" stroke="#4a2311" strokeWidth="1" />
                <circle cx="8" cy="-2" r="2.6" fill="#8d4925" stroke="#4a2311" strokeWidth="1" />
                <line x1="-8" y1="0" x2="-12" y2="3" stroke="#3b1c08" strokeWidth="1.5" />
              </g>
              <g transform="translate(615, 240) scale(-1, 1)">
                <ellipse cx="0" cy="0" rx="8" ry="3.8" fill="#a0522d" stroke="#4a2311" strokeWidth="1" />
                <circle cx="7.5" cy="-2" r="2.5" fill="#a0522d" stroke="#4a2311" strokeWidth="1" />
                <line x1="-8" y1="0" x2="-11" y2="3" stroke="#3b1c08" strokeWidth="1.5" />
              </g>

              {/* Høballer ved herregården */}
              <g transform="translate(665, 200) rotate(18)">
                <rect x="-7" y="-5" width="14" height="10" rx="3" fill="#f1c40f" stroke="#b7950b" strokeWidth="1.2" />
                <line x1="-2" y1="-5" x2="-2" y2="5" stroke="#b7950b" strokeWidth="1" />
                <line x1="3" y1="-5" x2="3" y2="5" stroke="#b7950b" strokeWidth="1" />
              </g>
            </g>

          </svg>

          {FORESTS.map((forest) => (
            <div
              key={forest.id}
              className="map-forest"
              style={{ left: `${forest.x}%`, top: `${forest.y}%` }}
            >
              <svg className="forest-svg" viewBox="0 0 90 48">
                <circle cx="24" cy="28" r="16" fill="#1e8449" />
                <circle cx="64" cy="28" r="16" fill="#196f3d" />
                <circle cx="44" cy="20" r="19" fill="#239b56" />
                <polygon points="14,34 22,12 30,34" fill="#145a32" />
                <polygon points="58,34 66,10 74,34" fill="#145a32" />
              </svg>
              <span className="forest-price-tag">{forest.value.toLocaleString()}</span>
            </div>
          ))}

          {PROPERTIES.map((prop) => (
            <div
              key={prop.id}
              className="property-cluster"
              style={{ left: `${prop.x}%`, top: `${prop.y}%` }}
            >
              {prop.fields.map((field, idx) => (
                <div
                  key={idx}
                  className={`organic-field soil-${field.soil}`}
                  style={{
                    transform: `translate(${field.dx}px, ${field.dy}px) rotate(${field.rot}deg)`,
                  }}
                >
                  <span style={{ transform: `rotate(${-field.rot}deg)` }}>
                    {field.value.toLocaleString()}
                  </span>
                </div>
              ))}

              <div
                onClick={() => {}}
                className={`building-anchor cat-${prop.category}`}
              >
                {prop.labelAbove && (
                  <span className="building-label label-top">{prop.name}</span>
                )}
                <BuildingIllustration category={prop.category} />
                {!prop.labelAbove && (
                  <span className="building-label">{prop.name}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
