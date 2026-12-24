import { Link } from 'react-router-dom';
import { Plus, Activity, Droplets, CalendarDays } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useApp } from '../../context/AppContext';
import { getTodayIndia } from '../../utils/dateUtils';
import { formatReadingDate, dateKey } from '../../utils/readingDate';
import '../../styles/pages.css';
import './Dashboard.css';

const slotLabels = {
  morning: 'Morning (Fasting)',
  after_breakfast: 'After Breakfast',
  after_lunch: 'After Lunch',
  after_dinner: 'After Dinner'
};

function WeeklyTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="weekly-tooltip">
      <strong>{label}</strong>
      {item.value === null
        ? <p>No readings recorded</p>
        : <><p>{item.value} mg/dL average</p><small>{item.count} readings</small></>}
    </div>
  );
}

export default function Dashboard() {
  const {
    readings, user, dashboardSummary, weeklyTrend,
    dashboardLoading, readingsLoading, readingsError,
    dashboardSummaryError, weeklyTrendError
  } = useApp();
  const today = getTodayIndia();
  const todays = readings.filter(r => dateKey(r.date) === today);
  const cutoff = new Date(`${today}T12:00:00`);
  cutoff.setDate(cutoff.getDate() - 6);
  const cutoffKey = [
    cutoff.getFullYear(),
    String(cutoff.getMonth() + 1).padStart(2, '0'),
    String(cutoff.getDate()).padStart(2, '0')
  ].join('-');

  const recent = readings
    .filter(r => dateKey(r.date) >= cutoffKey && dateKey(r.date) <= today)
    .sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)))
    .slice(0, 100);

  const hasReadings = Number(dashboardSummary.count) > 0;
  const chart = weeklyTrend.map(item => ({
    name: formatReadingDate(item.date, { day: '2-digit', month: 'short', year: undefined }),
    value: item.average === null ? null : Number(item.average),
    count: Number(item.count || 0)
  }));

  return (
    <div className="dashboard-page">
      <div className="page-top">
        <div>
          <div className="dashboard-greeting">YOUR HEALTH OVERVIEW</div>
          <h1 className="page-title">Good day, {(user?.name || 'there').split(' ')[0]} 👋</h1>
          <p className="page-description">Here is your glucose tracking overview.</p>
        </div>
        <Link to="/readings/add" className="primary-btn"><Plus size={17}/> Add reading</Link>
      </div>

      {dashboardSummaryError ? (
        <div className="empty-state">Unable to load dashboard statistics: {dashboardSummaryError}</div>
      ) : (
        <div className="stat-grid dashboard-stat-grid">
          <article className="stat-card dashboard-stat dashboard-stat-green">
            <div className="dashboard-stat-top">
              <span className="stat-label">TOTAL READINGS</span>
              <span className="dashboard-stat-icon"><Activity size={19} /></span>
            </div>
            <div className="stat-value">{dashboardSummary.count}</div>
            <div className="stat-unit">All recorded readings</div>
          </article>

          <article className="stat-card dashboard-stat dashboard-stat-sage">
            <div className="dashboard-stat-top">
              <span className="stat-label">AVERAGE GLUCOSE</span>
              <span className="dashboard-stat-icon"><Droplets size={19} /></span>
            </div>
            <div className="stat-value">{hasReadings ? Number(dashboardSummary.average).toFixed(1) : '—'}</div>
            <div className="stat-unit">mg/dL · Recorded data</div>
          </article>

          <article className="stat-card dashboard-stat dashboard-stat-peach">
            <div className="dashboard-stat-top">
              <span className="stat-label">HIGHEST READING</span>
              <span className="dashboard-stat-icon"><Activity size={19} /></span>
            </div>
            <div className="stat-value">{hasReadings ? dashboardSummary.highest : '—'}</div>
            <div className="stat-unit">mg/dL · Recorded data</div>
          </article>

          <article className="stat-card dashboard-stat dashboard-stat-cream">
            <div className="dashboard-stat-top">
              <span className="stat-label">LOWEST READING</span>
              <span className="dashboard-stat-icon"><Droplets size={19} /></span>
            </div>
            <div className="stat-value">{hasReadings ? dashboardSummary.lowest : '—'}</div>
            <div className="stat-unit">mg/dL · Recorded data</div>
          </article>
        </div>
      )}

      <div className="dashboard-grid">
        <section className="panel dashboard-chart">
          <div className="dashboard-panel-head"><div><h2 className="panel-title">Glucose overview</h2><p>Daily average · Last 7 days</p></div><Activity size={20}/></div>
          {dashboardLoading ? <div className="empty-state">Loading glucose overview...</div> :
            weeklyTrendError ? <div className="empty-state">Unable to load glucose trend: {weeklyTrendError}</div> :
            chart.some(item => item.value !== null) ?
              <div className="dashboard-chart-visual"><ResponsiveContainer width="100%" height={240}><LineChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9ede4"/><XAxis dataKey="name" tick={{fontSize:10,fill:"#899386"}} axisLine={false} tickLine={false}/><YAxis tick={{fontSize:10,fill:"#899386"}} axisLine={false} tickLine={false}/><Tooltip content={<WeeklyTrendTooltip/>}/><Line type="monotone" dataKey="value" connectNulls={false} stroke="#548568" strokeWidth={3} dot={{r:4,fill:"#548568",stroke:"#fffefa",strokeWidth:2}} activeDot={{r:6,stroke:"#fffefa",strokeWidth:3}}/></LineChart></ResponsiveContainer></div>
              : <div className="empty-state">No readings available yet.</div>}
        </section>

        <section className="panel today-panel">
          <h2 className="panel-title">Today's readings</h2>
          <div className="today-count">{todays.length}<span> / 4 slots</span></div>
          {readingsLoading ? <div className="empty-state">Loading today's readings...</div> :
            readingsError ? <div className="empty-state">Unable to load readings: {readingsError}</div> :
            todays.length ? todays.map(r => <div className="today-row" key={r.id}><span>{slotLabels[r.slot] || r.slot}</span><strong>{r.value} <small>mg/dL</small></strong></div>) :
            <div className="empty-state">No readings recorded today.</div>}
          <Link to="/readings/add" className="today-add"><Plus size={15}/> Add a reading</Link>
        </section>
      </div>

      <div className="dashboard-note"><Droplets size={19}/><div><strong>Keep your records consistent</strong><p>Regular tracking can help you discuss patterns with your healthcare professional. This app does not provide medical diagnosis.</p></div></div>

      <section className="panel dashboard-recent">
        <div className="recent-heading">
          <div><h2 className="panel-title">Recent readings</h2><p className="recent-subtitle">Your recorded readings from the last 7 days</p></div>
          <Link to="/readings?view=calendar" className="recent-view-all"><CalendarDays size={15}/> View all history</Link>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>DATE</th><th>TIME SLOT</th><th>GLUCOSE</th></tr></thead>
            <tbody>
              {readingsError ? (
                <tr><td colSpan="3" className="dashboard-table-empty">Unable to load reading history: {readingsError}</td></tr>
              ) : readingsLoading ? (
                <tr><td colSpan="3" className="dashboard-table-empty">Loading reading history...</td></tr>
              ) : (
                <>
                  {recent.map(r => <tr key={r.id}><td>{formatReadingDate(r.date)}</td><td>{slotLabels[r.slot] || r.slot}</td><td><strong>{r.value} mg/dL</strong></td></tr>)}
                  {!recent.length && <tr><td colSpan="3" className="dashboard-table-empty">No readings recorded in the last 7 days.</td></tr>}
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
