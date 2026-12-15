import { useState } from 'react';

const PIP_POSITIONS = {
  1: '4'.split(',').map(Number),
  2: '2,6'.split(',').map(Number),
  3: '2,4,6'.split(',').map(Number),
  4: '0,2,6,8'.split(',').map(Number),
  5: '0,2,4,6,8'.split(',').map(Number),
  6: '0,2,3,5,6,8'.split(',').map(Number),
};

function DiceFace({ value, className }) {
  const pips = PIP_POSITIONS[value] || [];
  return (
    <div className={`dice-face ${className}`}>
      {Array.from({ length: 9 }).map((_, idx) => (
        <span key={idx} className={pips.includes(idx) ? 'pip' : ''} />
      ))}
    </div>
  );
}

// Eksakt 3D-vinkel for hver side (1-6)
const BASE_ROTATIONS = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

export function Dice3D({ value, onRoll, disabled, playerColor, extraRoll }) {
  const [isRolling, setIsRolling] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  const handleClick = () => {
    if (disabled || isRolling) return;
    setIsRolling(true);
    setSpinCount((c) => c + 1);
    onRoll();

    // Lad terningen ligge på brættet i 1,1 sek., så man tydeligt kan se slaget, før den glider tilbage
    setTimeout(() => {
      setIsRolling(false);
    }, 1100);
  };

  const currentVal = value || 1;
  const target = BASE_ROTATIONS[currentVal];
  // Tilføj 2 hele omdrejninger (720 grader) pr. kast, så den altid lander på præcis det rigtige tal!
  const extraSpin = spinCount * 720;
  const cubeTransform = `rotateX(${target.x + extraSpin}deg) rotateY(${target.y + extraSpin}deg)`;

  return (
    <div
      className={`dice-stage ${isRolling ? 'rolling-on-board' : ''} ${disabled ? 'dice-disabled' : ''}`}
      onClick={handleClick}
      title={disabled ? 'Vent til brikken er færdig' : 'Klik på terningen for at slå!'}
    >
      <div
        className="cube"
        style={{ transform: cubeTransform }}
      >
        <DiceFace value={1} className="face-front" />
        <DiceFace value={6} className="face-back" />
        <DiceFace value={2} className="face-right" />
        <DiceFace value={5} className="face-left" />
        <DiceFace value={3} className="face-top" />
        <DiceFace value={4} className="face-bottom" />
      </div>

     
    </div>
  );
}
