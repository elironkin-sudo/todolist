import { useEffect, useRef, useState } from 'react';
import ContextSwitch from './components/ContextSwitch.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskList from './components/TaskList.jsx';
import TaskModal from './components/TaskModal.jsx';
import { CONTEXTS, CONTEXT_TITLES, EMPTY_FILTERS } from './constants.js';
import { useTasks } from './hooks/useTasks.js';
import { useToday } from './hooks/useToday.js';
import { loadActiveContext, saveActiveContext } from './storage/taskStorage.js';
import { filterTasks, sortTasks } from './utils/taskList.js';

const PROBLEMS = {
  corrupt:
    'הנתונים השמורים היו פגומים, ולכן הרשימה נפתחה ריקה. עותק של התוכן המקורי נשמר בדפדפן תחת taskboard.backup.',
  unavailable: 'אין גישה תקינה לאחסון בדפדפן, ולכן אי אפשר לשמור משימות. בדקו את הגדרות הדפדפן ורעננו.',
};

const countLabel = (count) => (count === 1 ? 'משימה אחת' : `${count} משימות`);

export default function App() {
  const { tasks, problem, createTask, updateTask, deleteTask } = useTasks();
  const today = useToday();
  const [context, setContext] = useState(loadActiveContext);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState('dueDate');
  const [modal, setModal] = useState(null); // null | { task: Task | null }
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const headingRef = useRef(null);
  const changed = useRef(false);

  const inContext = tasks.filter((task) => task.context === context);
  const visible = sortTasks(filterTasks(inContext, filters, today), sort);
  const filtering = Object.keys(EMPTY_FILTERS).some((key) => filters[key] !== EMPTY_FILTERS[key]);

  // If a change removed the focused row, keep keyboard users near the list.
  useEffect(() => {
    if (!changed.current) return;
    changed.current = false;
    if (document.activeElement === document.body) headingRef.current.focus();
  }, [tasks]);

  function changeContext(next) {
    setContext(next);
    saveActiveContext(next);
    setFilters(EMPTY_FILTERS);
    setNotice('');
  }

  function finish(saved, message) {
    if (saved) {
      changed.current = true;
      setNotice(message);
      setError('');
      setModal(null);
    }
    return saved;
  }

  function handleSave(fields) {
    const { task } = modal;
    const saved = task ? updateTask(task.id, fields) : createTask(fields);
    const elsewhere = fields.context !== context ? ` ברשימה: ${CONTEXTS[fields.context]}` : '';
    return finish(saved, `המשימה נשמרה${elsewhere}.`);
  }

  function handleStatusChange(task, status) {
    if (!finish(updateTask(task.id, { status }), 'הסטטוס עודכן.')) {
      setError('הסטטוס לא נשמר. ייתכן שהאחסון בדפדפן מלא או חסום.');
    }
  }

  return (
    <div className="app" data-context={context}>
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M6 13l4 4 8-11" />
            </svg>
          </span>
          <span dir="ltr">TaskBoard</span>
        </div>
        <ContextSwitch value={context} onChange={changeContext} />
        <button
          type="button"
          className="button primary new-task"
          aria-haspopup="dialog"
          onClick={() => setModal({ task: null })}
        >
          <span aria-hidden="true" className="plus">+</span>
          משימה חדשה
        </button>
      </header>

      <main>
        <div className="heading">
          <h1 id="list-title" ref={headingRef} tabIndex={-1}>
            {CONTEXT_TITLES[context]}
          </h1>
          <p role="status">
            {notice && <span className="notice">{notice}</span>}
            <span>
              {filtering ? `${visible.length} מתוך ${countLabel(inContext.length)}` : countLabel(inContext.length)}
            </span>
          </p>
        </div>

        <div role="alert">
          {problem && <p className="alert">{PROBLEMS[problem]}</p>}
          {error && <p className="alert">{error}</p>}
        </div>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          sort={sort}
          onSortChange={setSort}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />

        {visible.length > 0 ? (
          <TaskList
            tasks={visible}
            today={today}
            onOpen={(task) => setModal({ task })}
            onStatusChange={handleStatusChange}
          />
        ) : (
          <div className="card empty">
            {inContext.length > 0 ? (
              <>
                <h2>אין תוצאות לסינון</h2>
                <p>שנו את הסינון או נקו אותו כדי לראות את כל המשימות.</p>
              </>
            ) : (
              <>
                <h2>אין עדיין משימות</h2>
                <p>לחצו על "משימה חדשה" כדי להוסיף את הראשונה.</p>
              </>
            )}
          </div>
        )}
      </main>

      {modal && (
        <TaskModal
          task={modal.task}
          defaultContext={context}
          onSave={handleSave}
          onDelete={() => finish(deleteTask(modal.task.id), 'המשימה נמחקה.')}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
