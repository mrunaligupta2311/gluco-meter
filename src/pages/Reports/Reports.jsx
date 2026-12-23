import { useEffect, useMemo, useState } from 'react';
import {
  Activity, CalendarDays, TrendingUp, TrendingDown,
  Droplets, Clock3, RefreshCw, Download, ChartNoAxesCombined
} from 'lucide-react';
import {
  ResponsiveContainer, CartesianGrid, XAxis, YAxis,
  Tooltip, LineChart, Line, BarChart, Bar, Legend
} from 'recharts';
import { reportService } from '../../services/reportService';
import '../../styles/pages.css';
import './Reports.css';

const todayIST = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}).format(new Date());

const getPreviousDate = (days) => {
  const date = new Date(`${todayIST()}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
};

const slotLabels = {
  morning: 'Morning (Fasting)',
  after_breakfast: 'After Breakfast',
  after_lunch: 'After Lunch',
  after_dinner: 'After Dinner'
};

const formatDate = (value) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short'
  }).format(new Date(`${value}T12:00:00Z`));
};

const formatNumber = value =>
  value === null || value === undefined ? '—' : Number(value).toFixed(1);

function MetricCard({ icon: Icon, label, value, suffix, description }) {
  return (
    <article className="report-metric">
      <div className="report-metric-top">
        <span>{label}</span>
        <div className="report-metric-icon"><Icon size={19} /></div>
      </div>
      <strong>{value ?? '—'}{value !== null && value !== undefined && suffix ? ` ${suffix}` : ''}</strong>
      <small>{description}</small>
    </article>
  );
}

function ChartEmpty() {
  return <div className="report-chart-empty">No readings available for this period.</div>;
}

export default function Reports() {
  const [from, setFrom] = useState(() => getPreviousDate(29));
  const [to, setTo] = useState(todayIST);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    if (!from || !to || from > to) {
      return () => { active = false; };
    }

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await reportService.getAnalytics(from, to);
        if (active) setReport(response.report);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load glucose analytics.');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, [from, to, retry]);

  const summary = report?.summary || {};
  const invalidRange = !from || !to || from > to;
  const displayError = invalidRange
    ? 'Please select a valid date range.'
    : error;
  const slots = report?.slots || [];
  const readings = report?.readings || [];

  const chartData = useMemo(() => (report?.trend || []).map(item => ({
    ...item,
    label: formatDate(item.date)
  })), [report?.trend]);

  const setRange = days => {
    setFrom(getPreviousDate(days - 1));
    setTo(todayIST());
  };

  const exportCSV = () => {
    if (!readings.length) return;

    const rows = [
      ['Date', 'Time Slot', 'Glucose (mg/dL)'],
      ...readings.map(item => [
        item.date,
        slotLabels[item.slot] || item.slot,
        item.value
      ])
    ];

    const csv = rows.map(row =>
      row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sweety-glucose-report-${from}-to-${to}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <section className="reports-hero">
        <div>
          <span className="reports-eyebrow">
            <Activity size={14} /> HEALTH ANALYTICS
          </span>
          <h1 className="page-title">Glucose insights</h1>
          <p className="page-description">
            Understand your readings, patterns and daily glucose trends.
          </p>
        </div>
        <div className="reports-hero-icon"><ChartNoAxesCombined size={29} /></div>
      </section>

      <section className="report-toolbar panel">
        <div className="report-range-heading">
          <CalendarDays size={18} />
          <strong>Analysis period</strong>
        </div>

        <div className="report-range-controls">
          <label>
            From
            <input type="date" value={from} max={to || todayIST()}
              onChange={event => setFrom(event.target.value)} />
          </label>
          <label>
            To
            <input type="date" value={to} min={from} max={todayIST()}
              onChange={event => setTo(event.target.value)} />
          </label>
          <div className="report-presets">
            {[7, 30, 90, 'all'].map(days => (
              <button key={days} type="button"
                className={days === 'all'
                  ? from === '1900-01-01' && to === todayIST() ? 'active' : ''
                  : from === getPreviousDate(days - 1) && to === todayIST() ? 'active' : ''}
                onClick={() => {
                  if (days === 'all') {
                    setFrom('1900-01-01');
                    setTo(todayIST());
                  } else {
                    setRange(days);
                  }
                }}>
                {days === 'all' ? 'All Time' : `${days}D`}
              </button>
            ))}
          </div>
          <button type="button" className="report-export"
            onClick={exportCSV} disabled={!readings.length || loading}>
            <Download size={15} /> Export CSV
          </button>
        </div>
      </section>

      {loading ? (
        <div className="report-state"><RefreshCw className="report-spin" size={23} /> Loading your analytics...</div>
      ) : error ? (
        <div className="report-state report-error">
          <p>{displayError}</p>
          <button className="primary-btn" onClick={() => setRetry(value => value + 1)}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <section className="report-metrics-grid">
            <MetricCard icon={Droplets} label="Average glucose"
              value={formatNumber(summary.average)} suffix="mg/dL"
              description="Average in selected period" />
            <MetricCard icon={TrendingUp} label="Highest reading"
              value={summary.highest} suffix="mg/dL"
              description="Maximum recorded value" />
            <MetricCard icon={TrendingDown} label="Lowest reading"
              value={summary.lowest} suffix="mg/dL"
              description="Minimum recorded value" />
            <MetricCard icon={Clock3} label="Total readings"
              value={summary.count ?? 0}
              description="Readings in selected period" />
          </section>

          <section className="report-chart-grid">
            <article className="panel report-chart-card report-trend-card">
              <div className="report-section-heading">
                <div>
                  <h2>Glucose trend</h2>
                  <p>Daily average, highest and lowest readings</p>
                </div>
                <Activity size={20} />
              </div>
              {chartData.length ? (
                <div className="report-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 12, right: 12, left: -15, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 4" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="average" name="Average"
                        stroke="#087f72" strokeWidth={3} dot={{ r: 3 }} connectNulls />
                      <Line type="monotone" dataKey="highest" name="Highest"
                        stroke="#e28b50" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="lowest" name="Lowest"
                        stroke="#6296c9" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : <ChartEmpty />}
            </article>

            <article className="panel report-chart-card">
              <div className="report-section-heading">
                <div>
                  <h2>Time-slot analysis</h2>
                  <p>Average glucose by reading slot</p>
                </div>
                <Clock3 size={20} />
              </div>
              {slots.length ? (
                <div className="report-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={slots.map(item => ({
                      ...item,
                      label: slotLabels[item.slot] || item.slot
                    }))} margin={{ top: 12, right: 8, left: -15, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 4" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={0}
                        angle={-15} textAnchor="end" height={58} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="average" name="Average mg/dL"
                        fill="#087f72" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <ChartEmpty />}
            </article>
          </section>

          <section className="panel report-detail-card">
            <div className="report-section-heading">
              <div>
                <h2>Reading history</h2>
                <p>Detailed readings returned by your health records</p>
              </div>
              <span className="report-record-count">{summary.count || 0} records</span>
            </div>

            {readings.length ? (
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>DATE</th><th>TIME SLOT</th><th>GLUCOSE</th></tr>
                  </thead>
                  <tbody>
                    {readings.map(item => (
                      <tr key={item.id}>
                        <td>{item.date}</td>
                        <td>{slotLabels[item.slot] || item.slot}</td>
                        <td><strong>{item.value} mg/dL</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty-state">No readings found in this date range.</div>}

            {summary.count > readings.length && (
              <p className="report-limit-note">
                Showing the latest {readings.length} of {summary.count} readings. Export is limited to these records.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
