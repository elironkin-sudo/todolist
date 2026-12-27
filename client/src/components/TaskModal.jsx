import { useLayoutEffect, useRef, useState } from 'react';
import { CONTEXTS, PRIORITIES, STATUSES } from '../constants.js';
import { validateFields } from '../utils/validation.js';
import SelectField from './SelectField.jsx';

const SAVE_ERROR = 'השמירה נכשלה. ייתכן שהאחסון בדפדפן מלא או חסום. מה שהקלדתם עדיין כאן.';
const DELETE_ERROR = 'המחיקה נכשלה, והמשימה לא נמחקה. נסו שוב.';

/** task is null when creating. onSave and onDelete return false when storage fails. */
export default function TaskModal({ task, defaultContext, onSave, onDelete, onClose }) {
  const dialogRef = useRef(null);
  const [fields, setFields] = useState(() => ({
    title: task?.title ?? '',
    description: task?.description ?? '',
    context: task?.context ?? defaultContext,
    priority: task?.priority ?? 'medium',
    dueDate: task?.dueDate ?? '',
    status: task?.status ?? 'todo',
  }));
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [confirming, setConfirming] = useState(false);

  // Closing before the element is removed lets the browser return focus to the opener.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const set = (key) => (value) => setFields((current) => ({ ...current, [key]: value }));

  function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = { ...fields, title: fields.title.trim(), dueDate: fields.dueDate || null };
    // A half-typed date reads as '' and would otherwise be dropped silently.
    if (form.elements.dueDate.validity.badInput) values.dueDate = 'incomplete';
    const found = validateFields(values);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }
    setFailure(onSave(values) ? '' : SAVE_ERROR);
  }

  const inputProps = (name) => ({
    id: `task-${name}`,
    name,
    value: fields[name],
    onChange: (e) => set(name)(e.target.value),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `task-${name}-error` : undefined,
  });
  const errorText = (name) =>
    errors[name] && (
      <p id={`task-${name}-error`} className="field-error">
        {errors[name]}
      </p>
    );

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="modal-title">{task ? 'עריכת משימה' : 'משימה חדשה'}</h2>

        <div className="field">
          <label htmlFor="task-title">כותרת (חובה)</label>
          <input type="text" dir="auto" autoComplete="off" autoFocus aria-required="true" {...inputProps('title')} />
          {errorText('title')}
        </div>
        <div className="field">
          <label htmlFor="task-description">תיאור</label>
          <textarea rows="4" dir="auto" {...inputProps('description')} />
          {errorText('description')}
        </div>
        <div className="modal-grid">
          <SelectField label="הקשר" options={CONTEXTS} value={fields.context} onChange={set('context')} />
          <SelectField label="סטטוס" options={STATUSES} value={fields.status} onChange={set('status')} />
          <SelectField label="עדיפות" options={PRIORITIES} value={fields.priority} onChange={set('priority')} />
          <div className="field">
            <label htmlFor="task-dueDate">תאריך יעד</label>
            <input type="date" max="9999-12-31" {...inputProps('dueDate')} />
            {errorText('dueDate')}
          </div>
        </div>

        <div role="alert">{failure && <p className="alert">{failure}</p>}</div>

        {confirming ? (
          <div className="confirm" role="group" aria-labelledby="confirm-text">
            <p id="confirm-text">למחוק את המשימה? אי אפשר לשחזר אותה.</p>
            <button
              type="button"
              className="button danger"
              onClick={() => setFailure(onDelete() ? '' : DELETE_ERROR)}
            >
              מחיקה סופית
            </button>
            <button type="button" className="button" autoFocus onClick={() => setConfirming(false)}>
              השארת המשימה
            </button>
          </div>
        ) : (
          <div className="modal-actions">
            <button type="submit" className="button primary">
              שמירה
            </button>
            <button type="button" className="button" onClick={onClose}>
              ביטול
            </button>
            {task && (
              <button type="button" className="button danger-text" onClick={() => setConfirming(true)}>
                מחיקה
              </button>
            )}
          </div>
        )}
      </form>
    </dialog>
  );
}
