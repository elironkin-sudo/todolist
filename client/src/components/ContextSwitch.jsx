import { CONTEXTS } from '../constants.js';

export default function ContextSwitch({ value, onChange }) {
  return (
    <div className="switch" role="group" aria-label="הקשר">
      {Object.entries(CONTEXTS).map(([key, label]) => (
        <button
          key={key}
          type="button"
          data-context={key}
          aria-pressed={key === value}
          onClick={() => key !== value && onChange(key)}
        >
          <span className="dot" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
