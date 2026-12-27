import { useEffect, useRef, useState } from 'react';
import ContextSwitch from './components/ContextSwitch.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskBoard from './components/TaskBoard.jsx';
import TaskList from './components/TaskList.jsx';
import TaskModal from './components/TaskModal.jsx';
import ViewSwitch from './components/ViewSwitch.jsx';
import { CONTEXTS, CONTEXT_TITLES, EMPTY_FILTERS, STATUSES } from './constants.js';
import { useTasks } from './hooks/useTasks.js';
import { useToday } from './hooks/useToday.js';
import { loadActiveContext, loadView, saveActiveContext, saveView } from './storage/taskStorage.js';
import { launchConfetti } from './utils/confetti.js';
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
  const [view, setView] = useState(loadView);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState('dueDate');
  const [modal, setModal] = useState(null); // null | { task: Task | null }
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const headingRef = useRef(null);
  const changed = useRef(null); // id of the task changed last, until focus is handled

  const inContext = tasks.filter((task) => task.context === context);
  // The board's columns are the statuses, so the status filter applies to the list only.
  const activeFilters = view === 'board' ? { ...filters, status: EMPTY_FILTERS.status } : filters;
  const visible = sortTasks(filterTasks(inContext, activeFilters, today), sort);
  const filtering = Object.keys(EMPTY_FILTERS).some((key) => activeFilters[key] !== EMPTY_FILTERS[key]);

  // A change can remove the focused control. Follow the task if it is still shown
  // (it may be in another column), otherwise go to the heading above the tasks.
  useEffect(() => {
    if (changed.current === null) return;
    const id = changed.current;
    changed.current = null;
    if (document.activeElement !== document.body) return;
    const moved = [...document.querySelectorAll('[data-task-id]')].find((el) => el.dataset.taskId === id);
    (moved ?? headingRef.current).focus();
  }, [tasks]);

  function changeContext(next) {
    setContext(next);
    saveActiveContext(next);
    setFilters(EMPTY_FILTERS);
    setNotice('');
  }

  function changeView(next) {
    setView(next);
    saveView(next);
  }

  function finish(saved, message, taskId = '') {
    if (saved) {
      changed.current = taskId;
      setNotice(message);
      setError('');
      setModal(null);
    }
    return saved;
  }

  function celebrate(task, status) {
    if (task.status !== 'done' && status === 'done') launchConfetti();
  }

  function handleSave(fields) {
    const { task } = modal;
    const saved = task ? updateTask(task.id, fields) : createTask(fields);
    const elsewhere = fields.context !== context ? ` ברשימה: ${CONTEXTS[fields.context]}` : '';
    if (saved && task) celebrate(task, fields.status);
    return finish(saved, `המשימה נשמרה${elsewhere}.`, task?.id);
  }

  function handleStatusChange(task, status) {
    if (finish(updateTask(task.id, { status }), `הסטטוס עודכן: ${STATUSES[status]}.`, task.id)) {
      celebrate(task, status);
    } else {
      setError('הסטטוס לא נשמר. ייתכן שהאחסון בדפדפן מלא או חסום.');
    }
  }

  function handleDropTask(task, status) {
    handleStatusChange(task, status);
    changed.current = null; // The mouse is in use: moving focus would only scroll the page.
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
          <ViewSwitch value={view} onChange={changeView} />
        </div>

        <div role="alert">
          {problem && <p className="alert">{PROBLEMS[problem]}</p>}
          {error && <p className="alert">{error}</p>}
        </div>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          showStatus={view === 'list'}
          sort={sort}
          onSortChange={setSort}
          onClear={() => setFilters(EMPTY_FILTERS)}
        />

        {visible.length > 0 && view === 'list' && (
          <TaskList
            tasks={visible}
            today={today}
            onOpen={(task) => setModal({ task })}
            onStatusChange={handleStatusChange}
          />
        )}
        {visible.length > 0 && view === 'board' && (
          <TaskBoard
            tasks={visible}
            today={today}
            onOpen={(task) => setModal({ task })}
            onStatusChange={handleStatusChange}
            onDropTask={handleDropTask}
          />
        )}
        {visible.length === 0 && (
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
