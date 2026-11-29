import { useEffect, useState } from 'react';
import { Icon } from './Icons';

const DOTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

interface DiceProps {
  value: number | null;
  rolling: boolean;
  disabled?: boolean;
  onRoll: () => void;
  label?: string;
}

export function Dice({ value, rolling, disabled, onRoll, label = '掷骰子' }: DiceProps) {
  const [face, setFace] = useState(value ?? 5);

  useEffect(() => {
    if (!rolling) {
      if (value) setFace(value);
      return;
    }
    const timer = window.setInterval(() => {
      setFace(1 + Math.floor(Math.random() * 6));
    }, 80);
    return () => window.clearInterval(timer);
  }, [rolling, value]);

  const dots = DOTS[face] ?? DOTS[5];

  return (
    <button
      type="button"
      className={`dice-button ${rolling ? 'is-rolling' : ''}`}
      onClick={onRoll}
      disabled={disabled || rolling}
      aria-label={label}
    >
      <span className="dice-face" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <span key={index} className={dots.includes(index) ? 'dice-dot is-on' : 'dice-dot'} />
        ))}
      </span>
      <span className="dice-label">
        {rolling ? (
          '骰子飞行中…'
        ) : (
          <>
            <Icon name="plane" size={15} />
            {label}
          </>
        )}
      </span>
      <span className="sr-only" aria-live="polite">
        {rolling ? '骰子滚动中' : value ? `骰子 ${value} 点` : ''}
      </span>
    </button>
  );
}
