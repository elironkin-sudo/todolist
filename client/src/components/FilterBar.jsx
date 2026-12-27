import { DUE_FILTERS, PRIORITY_FILTERS, SORTS, STATUS_FILTERS } from '../constants.js';
import SelectField from './SelectField.jsx';

export default function FilterBar({ filters, onChange, showStatus, sort, onSortChange, onClear }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  return (
    <section className={showStatus ? 'card filters' : 'card filters no-status'} aria-label="סינון ומיון">
      <div className="field">
        <label htmlFor="search">חיפוש</label>
        <input
          id="search"
          type="search"
          placeholder="חיפוש משימות..."
          value={filters.search}
          onChange={(e) => set('search')(e.target.value)}
        />
      </div>
      {showStatus && (
        <SelectField label="סטטוס" options={STATUS_FILTERS} value={filters.status} onChange={set('status')} />
      )}
      <SelectField label="עדיפות" options={PRIORITY_FILTERS} value={filters.priority} onChange={set('priority')} />
      <SelectField label="תאריך יעד" options={DUE_FILTERS} value={filters.due} onChange={set('due')} />
      <SelectField label="מיון" options={SORTS} value={sort} onChange={onSortChange} />
      <button type="button" className="button" onClick={onClear}>
        נקה סינון
      </button>
    </section>
  );
}
