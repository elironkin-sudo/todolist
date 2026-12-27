import { useEffect, useState } from 'react';
import { toDateString } from '../utils/dates.js';

/** Today's local date, kept current if the app stays open past midnight. */
export function useToday() {
  const [today, setToday] = useState(() => toDateString(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setToday(toDateString(new Date())), 60_000);
    return () => clearInterval(timer);
  }, []);
  return today;
}
