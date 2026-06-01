import { useState, useEffect } from 'react';

interface TimerProps {
  minutes: number;
  label?: string;
}

export default function Timer({ minutes, label = 'Promo' }: TimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full"
      style={{
        background: 'linear-gradient(135deg, #ff6b00, #ef4444)',
        color: '#fff',
      }}
    >
      <span>⚡ {label}</span>
      <span>
        {mm}:{ss}
      </span>
    </div>
  );
}
