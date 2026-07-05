interface Props {
  seconds: number;
  active: boolean;
  label: string;
}

export function Clock({ seconds, active, label }: Props) {
  const m = Math.max(0, Math.floor(seconds / 60));
  const s = Math.max(0, Math.floor(seconds % 60));
  const low = seconds <= 30;
  return (
    <div className={`clock ${active ? 'clock-active' : ''} ${low ? 'clock-low' : ''}`}>
      <span className="clock-label">{label}</span>
      <span className="clock-time">
        {m}:{s.toString().padStart(2, '0')}
      </span>
    </div>
  );
}
