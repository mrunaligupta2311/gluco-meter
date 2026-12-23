import { notify, requestConfirmation } from '../../utils/notifications';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus, Pencil, Trash2, Search, CalendarDays, List, Activity,
  TrendingUp, TrendingDown, Droplets, SlidersHorizontal, RotateCcw,
  ArrowUpDown, Download
} from 'lucide-react';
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

function glucoseStatus(value) {
  if (value < 70) return { label: 'Below 70', tone: 'low' };
  if (value > 180) return { label: 'Above 180', tone: 'high' };
  return { label: '70–180', tone: 'normal' };
}

export default function Readings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const calendarMode = searchParams.get('view') === 'calendar';
  const [readings, setReadings] = useState([]);
  const [allReadings, setAllReadings] = useState([]);
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [slot, setSlot] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [month, setMonth] = useState(() => new Date(`${getTodayIndia()}T12:00:00`));
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0 });
  const [summary, setSummary] = useState({ count: 0, average: null, highest: null, lowest: null });
  const [loading, setLoading] = useState(true);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadReadings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: PAGE_SIZE, sortBy, sortOrder };
      if (query.trim()) params.search = query.trim();
      if (date) params.date = date;
      else {
        if (from) params.from = from;
        if (to) params.to = to;
      }
      if (slot) params.slot = slot;

      const response = await readingService.getAll(params);
      setReadings(response.readings || []);
      setPagination(response.pagination || { total: 0, totalPages: 0 });
      setSummary(response.summary || { count: 0, average: null, highest: null, lowest: null });
    } catch (err) {
      setError(err.message || 'Unable to load readings.');
    } finally {
      setLoading(false);
    }
  }, [page, date, from, to, slot, sortBy, sortOrder, query]);

  const loadAllReadings = useCallback(async () => {
    setCalendarLoading(true);
    try {
      const first = await readingService.getAll({ page: 1, limit: 100 });
      const result = [...(first.readings || [])];
      const totalPages = Number(first.pagination?.totalPages || 1);
      for (let current = 2; current <= totalPages; current++) {
        const response = await readingService.getAll({ page: current, limit: 100 });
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
    const timer = window.setTimeout(() => { void loadReadings(); }, 300);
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
    return () => window.removeEventListener('gm:readings-updated', refreshReadings);
  }, [calendarMode, loadReadings, loadAllReadings]);

  const calendarFilteredAllReadings = useMemo(() => {
    if (!calendarMode) return [];

    const matches = allReadings.filter(reading => {
      const key = dateKey(reading.date);
      const matchesDate = date
        ? key === date
        : from || to
          ? (!from || key >= from) && (!to || key <= to)
          : key.startsWith(monthKey(month));

      const matchesSlot = !slot || reading.slot === slot;
      const searchable = `${slotLabels[reading.slot] || reading.slot} ${reading.value} ${key}`.toLowerCase();
      const matchesSearch = !query.trim() || searchable.includes(query.trim().toLowerCase());

      return matchesDate && matchesSlot && matchesSearch;
    });

    return matches.sort((a, b) => {
      const comparison = sortBy === 'value'
        ? Number(a.value) - Number(b.value)
        : sortBy === 'slot'
          ? ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'].indexOf(a.slot)
            - ['morning', 'after_breakfast', 'after_lunch', 'after_dinner'].indexOf(b.slot)
          : dateKey(a.date).localeCompare(dateKey(b.date));

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [calendarMode, allReadings, date, from, to, slot, query, month, sortBy, sortOrder]);

  const calendarReadings = useMemo(
    () => calendarFilteredAllReadings,
    [calendarFilteredAllReadings]
  );

  const filtered = useMemo(() => {
    if (calendarMode) return calendarReadings;

    return readings.filter(reading =>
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
    calendarFilteredAllReadings.forEach(reading => {
      const key = dateKey(reading.date);
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [calendarFilteredAllReadings]);

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const calendarCells = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  while (calendarCells.length % 7) calendarCells.push(null);

  const resetFilters = () => {
    setQuery('');
    setDate('');
    setFrom('');
    setTo('');
    setSlot('');
    setSortBy('date');
    setSortOrder('desc');
    setPage(1);
  };

  const selectCalendarDate = value => {
    setDate(value);
    setFrom('');
    setTo('');
    setPage(1);
    setSearchParams({ view: 'calendar' });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      let exportReadings = [];

      if (calendarMode) {
        exportReadings = calendarFilteredAllReadings;
      } else {
        const params = { page: 1, limit: 100, sortBy, sortOrder };
        if (date) params.date = date;
        else {
          if (from) params.from = from;
          if (to) params.to = to;
        }
        if (slot) params.slot = slot;
        if (query.trim()) params.search = query.trim();

        const first = await readingService.getAll(params);
        exportReadings = [...(first.readings || [])];

        const totalPages = Number(first.pagination?.totalPages || 1);
        for (let current = 2; current <= totalPages; current++) {
          const response = await readingService.getAll({
            ...params,
            page: current
          });
          exportReadings.push(...(response.readings || []));
        }
      }

      if (!exportReadings.length) {
        notify('No readings available to export.', 'error');
        return;
      }

      const columns = ['Date', 'Time Slot', 'Glucose Value (mg/dL)', 'Reference Indicator'];
      const escapeCsv = value => {
        const text = String(value ?? '');
        return `"${text.replace(/"/g, '""')}"`;
      };

      const rows = exportReadings.map(reading => {
        const status = glucoseStatus(Number(reading.value));
        return [
          dateKey(reading.date),
          slotLabels[reading.slot] || reading.slot,
          reading.value,
          status.label
        ].map(escapeCsv).join(',');
      });

      const csv = '\uFEFF' + [
        columns.map(escapeCsv).join(','),
        ...rows
      ].join('\r\n');

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `sweety-glucose-readings-${getTodayIndia()}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      notify(`${exportReadings.length} readings exported successfully.`, 'success');
    } catch (err) {
      notify(err.message || 'Unable to export readings.', 'error');
    } finally {
      setExporting(false);
    }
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
    <div className="readings-page">
      <div className="page-top readings-page-top">
        <div>
          <span className="readings-eyebrow">HEALTH RECORDS</span>
          <h1 className="page-title">Glucose readings</h1>
          <p className="page-description">Explore, filter and manage your glucose history.</p>
        </div>
        <Link to="/readings/add" className="primary-btn"><Plus size={17}/> Add reading</Link>
      </div>

      {!calendarMode && <section className="reading-insights">
        <article className="reading-stat">
          <span className="reading-stat-icon"><Activity size={19}/></span>
          <div><small>Recorded readings</small><strong>{loading ? '—' : summary.count ?? 0}</strong><span>Matching your filters</span></div>
        </article>
        <article className="reading-stat">
          <span className="reading-stat-icon"><Droplets size={19}/></span>
          <div><small>Average glucose</small><strong>{loading || summary.average == null ? '—' : `${Number(summary.average).toFixed(1)}`}</strong><span>mg/dL</span></div>
        </article>
        <article className="reading-stat">
          <span className="reading-stat-icon stat-high"><TrendingUp size={19}/></span>
          <div><small>Highest reading</small><strong>{loading || summary.highest == null ? '—' : summary.highest}</strong><span>mg/dL</span></div>
        </article>
        <article className="reading-stat">
          <span className="reading-stat-icon stat-low"><TrendingDown size={19}/></span>
          <div><small>Lowest reading</small><strong>{loading || summary.lowest == null ? '—' : summary.lowest}</strong><span>mg/dL</span></div>
        </article>
      </section>}

      <section className="panel readings-panel">
        <div className="reading-panel-heading">
          <div><h2>Reading history</h2><p>Your personal measurement log</p></div>
          <span className="reading-record-count">{calendarMode ? allReadings.length : pagination.total} records</span>
        </div>

        <div className="reading-history-tabs">
          <button className={!calendarMode ? 'active' : ''} onClick={() => setSearchParams({})}><List size={15}/> List view</button>
          <button className={calendarMode ? 'active' : ''} onClick={() => setSearchParams({ view: 'calendar' })}><CalendarDays size={15}/> Calendar history</button>
        </div>

        {calendarMode && <section className="reading-calendar">
          <div className="calendar-head">
            <button onClick={() => { setDate(''); setPage(1); setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1)); }} aria-label="Previous month">‹</button>
            <h2>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
            <button onClick={() => { setDate(''); setPage(1); setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1)); }} aria-label="Next month">›</button>
          </div>
          <div className="calendar-grid">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <strong key={day}>{day}</strong>)}
            {calendarCells.map((day, index) => {
              if (!day) return <span key={`blank-${index}`} className="calendar-blank"/>;
              const key = `${monthKey(month)}-${String(day).padStart(2, '0')}`;
              const count = counts[key] || 0;
              return <button key={key} className={`${count ? 'has-reading' : ''} ${date === key ? 'selected' : ''}`} onClick={() => selectCalendarDate(key)} title={`${count} readings`}>
                <span>{day}</span>{count > 0 && <small>{count}</small>}
              </button>;
            })}
          </div>
          <div className="calendar-legend"><span className="calendar-dot"/> Recorded readings <span>{calendarLoading ? 'Loading history...' : error ? 'History unavailable' : `${allReadings.length} total readings`}</span></div>
          {date && <button className="calendar-clear" onClick={() => { setDate(''); setPage(1); }}>Clear selected date</button>}
          {(from || to || slot || query.trim()) && <p className="calendar-filter-hint">Calendar records reflect your active search and filters.</p>}
        </section>}

        <div className="reading-filter-heading">
          <SlidersHorizontal size={16}/>
          <strong>Filter & sort</strong>
          <button onClick={resetFilters}><RotateCcw size={13}/> Reset filters</button>
          <button className="reading-export-button" onClick={handleExport} disabled={exporting || tableLoading}>
            <Download size={14}/> {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
        <div className="reading-filters advanced-reading-filters">
          <label className="reading-search"><Search size={17}/><input placeholder="Search all readings..." value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}/></label>
          <label className="reading-filter-field"><span>From date</span><input type="date" value={from} max={to || getTodayIndia()} disabled={Boolean(date)} onChange={e => { setFrom(e.target.value); setDate(''); setPage(1); }}/></label>
          <label className="reading-filter-field"><span>To date</span><input type="date" value={to} min={from || undefined} max={getTodayIndia()} disabled={Boolean(date)} onChange={e => { setTo(e.target.value); setDate(''); setPage(1); }}/></label>
          <label className="reading-filter-field"><span>Time slot</span><select value={slot} onChange={e => { setSlot(e.target.value); setPage(1); }}><option value="">All time slots</option>{Object.entries(slotLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="reading-filter-field"><span>Sort by</span><select value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1); }}><option value="date">Date</option><option value="value">Glucose value</option><option value="slot">Time slot</option></select></label>
          <button className="reading-sort-order" onClick={() => { setSortOrder(value => value === 'asc' ? 'desc' : 'asc'); setPage(1); }}><ArrowUpDown size={15}/>{sortOrder === 'asc' ? 'Ascending' : 'Descending'}</button>
          {date && <button className="reading-date-chip" onClick={() => { setDate(''); setPage(1); }}>Date: {date} ×</button>}
        </div>

        {error && <div className="empty-state">{error}</div>}
        {!error && <div className="data-table-wrap advanced-reading-table-wrap">
          <table className="data-table advanced-reading-table">
            <thead><tr><th>DATE</th><th>TIME SLOT</th><th>GLUCOSE VALUE</th><th>REFERENCE</th><th>ACTIONS</th></tr></thead>
            <tbody>
              {!tableLoading && displayedReadings.map(reading => {
                const status = glucoseStatus(Number(reading.value));
                return <tr key={reading.id}>
                  <td><strong className="reading-date-cell">{formatReadingDate(reading.date)}</strong></td>
                  <td><span className="reading-slot-label">{slotLabels[reading.slot] || reading.slot}</span></td>
                  <td><strong className="reading-value">{reading.value}<small> mg/dL</small></strong></td>
                  <td><span className={`glucose-status ${status.tone}`}><i/>{status.label}</span></td>
                  <td><div className="reading-actions">
                    <Link to={`/readings/edit/${reading.id}`} aria-label="Edit reading" title="Edit reading"><Pencil size={15}/></Link>
                    <button aria-label="Delete reading" title="Delete reading" onClick={() => handleDelete(reading.id)}><Trash2 size={15}/></button>
                  </div></td>
                </tr>;
              })}
            </tbody>
          </table>
          {tableLoading && <div className="empty-state" role="status">Loading readings...</div>}
          {!tableLoading && !filtered.length && <div className="empty-state">No readings found. Try changing your filters or add a new reading.</div>}
        </div>}

        <div className="reading-pagination">
          <span>{error ? 'Reading count unavailable' : `Showing ${displayedTotal ? (page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(page * PAGE_SIZE, displayedTotal)} of ${displayedTotal} readings`}</span>
          <div>
            <button disabled={tableLoading || page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <span>Page {page} of {Math.max(1, displayedPages)}</span>
            <button disabled={tableLoading || page >= displayedPages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      </section>
      <p className="reading-reference-note">Glucose reference bands shown are general educational indicators. Your personal target range may differ; follow your healthcare professional’s guidance.</p>
    </div>
  );
}
