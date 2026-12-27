export const CONTEXTS = { business: 'עסקי', personal: 'אישי' };
export const CONTEXT_TITLES = {
  business: 'המשימות העסקיות שלי',
  personal: 'המשימות האישיות שלי',
};
export const VIEWS = { list: 'רשימה', board: 'לוח' };
export const PRIORITIES = { high: 'גבוהה', medium: 'בינונית', low: 'נמוכה' };
export const STATUSES = { todo: 'לביצוע', in_progress: 'בתהליך', done: 'הושלם' };

export const STATUS_FILTERS = { all: 'הכול', open: 'לא הושלמו', ...STATUSES };
export const PRIORITY_FILTERS = { all: 'הכול', ...PRIORITIES };
export const DUE_FILTERS = {
  all: 'הכול',
  overdue: 'באיחור',
  today: 'היום',
  week: '7 הימים הקרובים',
  none: 'ללא תאריך',
};
export const SORTS = { dueDate: 'תאריך יעד', priority: 'עדיפות', createdAt: 'זמן יצירה' };

export const EMPTY_FILTERS = { search: '', status: 'all', priority: 'all', due: 'all' };

export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 2000;
