import { useState } from 'react';

const PIP_POSITIONS = {
  1: '4'.split(',').map(Number),
  2: '2,6'.split(',').map(Number),
  3: '2,4,6'.split(',').map(Number),
  4: '0,2,6,8'.split(',').map(Number),
  5: '0,2,4,6,8'.split(',').map(Number),
  6: '0,2,3,5,6,8'.split(',').map(Number),
};

function DiceFace({ value, className, isGreen }) {
  const pips = PIP_POSITIONS[value] || [];
  return (
    <div className={`dice-face ${isGreen ? 'green-face' : ''} ${className}`}>
      {Array.from({ length: 9 }).map((_, idx) => (
        <span key={idx} className={pips.includes(idx) ? 'pip' : ''} />
      ))}
    </div>
  );
}

// 3D-vinkler for hvid terning (1-6)
const WHITE_ROTATIONS = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

// 3D-vinkler for grøn terning (1-3: front/back = 1, right/left = 2, top/bottom = 3)
const GREEN_ROTATIONS = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
};

export function Dice3D({ value, onRoll, disabled, variant = 'white' }) {
  const [isRolling, setIsRolling] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  const isGreen = variant === 'green';

  const handleClick = () => {
    if (disabled || isRolling) return;
    setIsRolling(true);
    setSpinCount((c) => c + 1);
    onRoll();

    setTimeout(() => {
      setIsRolling(false);
    }, 1100);
  };

  const currentVal = value || 1;
  const target = isGreen
    ? (GREEN_ROTATIONS[currentVal] || GREEN_ROTATIONS[1])
    : (WHITE_ROTATIONS[currentVal] || WHITE_ROTATIONS[1]);

  const extraSpin = spinCount * 720;
  const cubeTransform = `rotateX(${target.x + extraSpin}deg) rotateY(${target.y + extraSpin}deg)`;

  const rollClass = isRolling
    ? isGreen
      ? 'rolling-green-on-board'
      : 'rolling-on-board'
    : '';

  return (
    <div
      className={`dice-stage ${rollClass} ${disabled ? 'dice-disabled' : ''}`}
      onClick={handleClick}
      title={
        disabled
          ? 'Vent til brikken er færdig'
          : isGreen
          ? 'Klik for at slå med afgrødeterningen (1-3)'
          : 'Klik for at slå med terningen (1-6)'
      }
    >
      <div className="cube" style={{ transform: cubeTransform }}>
        {isGreen ? (
          <>
            <DiceFace value={1} className="face-front" isGreen />
            <DiceFace value={1} className="face-back" isGreen />
            <DiceFace value={2} className="face-right" isGreen />
            <DiceFace value={2} className="face-left" isGreen />
            <DiceFace value={3} className="face-top" isGreen />
            <DiceFace value={3} className="face-bottom" isGreen />
          </>
        ) : (
          <>
            <DiceFace value={1} className="face-front" />
            <DiceFace value={6} className="face-back" />
            <DiceFace value={2} className="face-right" />
            <DiceFace value={5} className="face-left" />
            <DiceFace value={3} className="face-top" />
            <DiceFace value={4} className="face-bottom" />
          </>
        )}
      </div>
    </div>
  );
}
