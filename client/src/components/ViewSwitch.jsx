import { VIEWS } from '../constants.js';

export default function ViewSwitch({ value, onChange }) {
  return (
    <div className="switch view-switch" role="group" aria-label="תצוגה">
      {Object.entries(VIEWS).map(([key, label]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}
