import { notify, requestConfirmation } from '../../utils/notifications';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, CalendarDays, List } from 'lucide-react';
import { readingService } from '../../services/readingService';
import { formatReadingDate, dateKey } from '../../utils/readingDate';
import { getTodayIndia } from '../../utils/dateUtils';
import '../../styles/pages.css';
import './Readings.css';

const PAGE_SIZE = 20;
const slotLabels = {
  morning: 'Morning (Fasting)',
  after_breakfast: 'After Breakfast',
  after_lunch: 'After Lunch',
  after_dinner: 'After Dinner'
};

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export default function Readings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const calendarMode = searchParams.get('view') === 'calendar';
  const [readings, setReadings] = useState([]);
  const [allReadings, setAllReadings] = useState([]);
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [month, setMonth] = useState(() => new Date(`${getTodayIndia()}T12:00:00`));
  const [pagination, setPagination] = useState({total:0,totalPages:0});
  const [loading, setLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [error, setError] = useState('');

  const loadReadings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {page,limit:PAGE_SIZE};
      if (date) params.date = date;
      const response = await readingService.getAll(params);
      setReadings(response.readings || []);
      setPagination(response.pagination || {total:0,totalPages:0});
    } catch (err) {
      setError(err.message || 'Unable to load readings.');
    } finally {
      setLoading(false);
    }
  }, [page,date]);

  const loadAllReadings = useCallback(async () => {
    setCalendarLoading(true);
    try {
      const first = await readingService.getAll({page:1,limit:100});
      const result = [...(first.readings || [])];
      const totalPages = Number(first.pagination?.totalPages || 1);
      for (let current = 2; current <= totalPages; current++) {
        const response = await readingService.getAll({page:current,limit:100});
        result.push(...(response.readings || []));
      }
      setAllReadings(result);
    } catch (err) {
      setError(err.message || 'Unable to load calendar history.');
    } finally {
      setCalendarLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadReadings(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadReadings]);
  useEffect(() => {
    if (!calendarMode) return;
    const timer = window.setTimeout(() => { void loadAllReadings(); }, 0);
    return () => window.clearTimeout(timer);
  }, [calendarMode, loadAllReadings]);

  useEffect(() => {
    const refreshReadings = () => {
      void loadReadings();
      if (calendarMode) void loadAllReadings();
    };

    window.addEventListener('gm:readings-updated', refreshReadings);
    return () => window.removeEventListener(
      'gm:readings-updated',
      refreshReadings
    );
  }, [calendarMode, loadReadings, loadAllReadings]);

  const calendarReadings = useMemo(() => {
    if (!calendarMode) return [];
    return allReadings.filter(reading => {
      const key = dateKey(reading.date);
      return date ? key === date : key.startsWith(monthKey(month));
    });
  }, [calendarMode, allReadings, date, month]);

  const filtered = useMemo(() => {
    const source = calendarMode ? calendarReadings : readings;
    return source.filter(reading =>
      `${slotLabels[reading.slot] || reading.slot} ${reading.value} ${reading.date}`
        .toLowerCase().includes(query.toLowerCase())
    );
  }, [calendarMode, calendarReadings, readings, query]);

  const tableLoading = calendarMode ? calendarLoading : loading;
  const displayedReadings = calendarMode
    ? filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filtered;
  const displayedTotal = calendarMode ? filtered.length : pagination.total;
  const displayedPages = calendarMode
    ? Math.ceil(displayedTotal / PAGE_SIZE)
    : pagination.totalPages;

  const counts = useMemo(() => {
    const map = {};
    allReadings.forEach(r => { const key = dateKey(r.date); map[key] = (map[key] || 0) + 1; });
    return map;
  }, [allReadings]);

  const firstDay = new Date(month.getFullYear(),month.getMonth(),1).getDay();
  const daysInMonth = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const calendarCells = [...Array(firstDay).fill(null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
  while (calendarCells.length % 7) calendarCells.push(null);

  const selectCalendarDate = value => {
    setDate(value);
    setPage(1);
    setSearchParams({view:'calendar'});
  };

  const handleDelete = async id => {
    if (!await requestConfirmation({
      title: 'Delete reading?',
      message: 'This glucose reading will be permanently deleted.',
      confirmText: 'Delete reading',
      cancelText: 'Cancel',
      danger: true
    })) return;
    try {
      await readingService.remove(id);
      window.dispatchEvent(new Event('gm:readings-updated'));
    } catch (err) {
      notify(err.message || 'Unable to delete reading.', 'error');
    }
  };

  return (
    <div>
      <div className="page-top">
        <div><h1 className="page-title">Glucose readings</h1><p className="page-description">Review and manage your recorded measurements.</p></div>
        <Link to="/readings/add" className="primary-btn"><Plus size={17}/> Add reading</Link>
      </div>

      <section className="panel">
        <div className="reading-history-tabs">
          <button className={!calendarMode ? 'active' : ''} onClick={() => setSearchParams({})}><List size={15}/> List view</button>
          <button className={calendarMode ? 'active' : ''} onClick={() => setSearchParams({view:'calendar'})}><CalendarDays size={15}/> Calendar history</button>
        </div>

        {calendarMode && <section className="reading-calendar">
          <div className="calendar-head">
            <button onClick={() => {
              setDate('');
              setPage(1);
              setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1));
            }} aria-label="Previous month">‹</button>
            <h2>{month.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</h2>
            <button onClick={() => {
              setDate('');
              setPage(1);
              setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1));
            }} aria-label="Next month">›</button>
          </div>
          <div className="calendar-grid">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => <strong key={day}>{day}</strong>)}
            {calendarCells.map((day,index) => {
              if (!day) return <span key={`blank-${index}`} className="calendar-blank"/>;
              const key = `${monthKey(month)}-${String(day).padStart(2,'0')}`;
              const count = counts[key] || 0;
              return <button key={key} className={`${count ? 'has-reading' : ''} ${date === key ? 'selected' : ''}`} onClick={() => selectCalendarDate(key)} title={`${count} readings`}>
                <span>{day}</span>{count > 0 && <small>{count}</small>}
              </button>;
            })}
          </div>
          <div className="calendar-legend"><span className="calendar-dot"/> Recorded readings <span>{calendarLoading ? 'Loading history...' : error ? 'History unavailable' : `${allReadings.length} total readings`}</span></div>
          {date && <button className="calendar-clear" onClick={() => {setDate('');setPage(1);}}>Clear selected date</button>}
        </section>}

        <div className="reading-filters">
          <div className="reading-search"><Search size={17}/><input placeholder="Search readings..." value={query} onChange={e => setQuery(e.target.value)}/></div>
          <input type="date" value={date} onChange={e => {setDate(e.target.value);setPage(1);}}/>
        </div>

        {error && <div className="empty-state">{error}</div>}
        {!error && <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>DATE</th><th>TIME SLOT</th><th>VALUE</th><th>ACTION</th></tr></thead>
            <tbody>
              {!tableLoading && displayedReadings.map(reading => <tr key={reading.id}>
                <td>{formatReadingDate(reading.date)}</td>
                <td>{slotLabels[reading.slot] || reading.slot}</td>
                <td><strong>{reading.value} mg/dL</strong></td>
                <td><div className="reading-actions">
                  <Link to={`/readings/edit/${reading.id}`} aria-label="Edit reading"><Pencil size={15}/></Link>
                  <button aria-label="Delete reading" onClick={() => handleDelete(reading.id)}><Trash2 size={15}/></button>
                </div></td>
              </tr>)}
            </tbody>
          </table>
          {loading && <div className="empty-state">Loading readings...</div>}
          {!tableLoading && !filtered.length && <div className="empty-state">No readings found for this selection.</div>}
        </div>}

        <div className="reading-pagination">
          <span>{error ? 'Reading count unavailable' : `Showing ${displayedTotal ? (page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(page * PAGE_SIZE, displayedTotal)} of ${displayedTotal} readings`}</span>
          <div>
            <button disabled={loading || page <= 1} onClick={() => setPage(p => p-1)}>Previous</button>
            <span>Page {page} of {Math.max(1,displayedPages)}</span>
            <button disabled={loading || page >= displayedPages} onClick={() => setPage(p => p+1)}>Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}
