import { Check } from 'lucide-react';

/** Simple progress tracker. `steps` = [{key,label}], `current` = key of the active step. */
export default function Steps({ steps, current }) {
  const idx = steps.findIndex((s) => s.key === current);
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={s.key} className={i < idx ? 'done' : i === idx ? 'current' : ''}>
          <span className="dot">{i < idx ? <Check size={12} /> : i + 1}</span>
          <span className="step-label">{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
