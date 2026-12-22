import { Link } from 'react-router-dom'
import { Plus, Activity, Droplets } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useApp } from '../../context/AppContext'
import { getTodayIndia } from '../../utils/dateUtils'
import '../../styles/pages.css'
import './Dashboard.css'

function WeeklyTrendTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  const item = payload[0].payload

  return (
    <div className="weekly-tooltip">
      <strong>{label}</strong>
      {item.value === null ? (
        <p>No readings recorded</p>
      ) : (
        <>
          <p>{item.value} mg/dL average</p>
          <small>{item.count} readings</small>
        </>
      )}
    </div>
  )
}

export default function Dashboard() {
  const { readings, user, dashboardSummary, weeklyTrend, dashboardLoading } = useApp()
  const today = getTodayIndia()
  const todays = readings.filter(r => r.date === today)
  const hasReadings = Number(dashboardSummary.count) > 0
  const avg = hasReadings ? dashboardSummary.average : null
  const highest = hasReadings ? dashboardSummary.highest : null
  const lowest = hasReadings ? dashboardSummary.lowest : null
  const chart = weeklyTrend.map(item => ({
    name: item.date.slice(5),
    value: item.average === null ? null : Number(item.average),
    count: Number(item.count || 0)
  }))

  return <div className="dashboard-page">
    <div className="page-top"><div><div className="dashboard-greeting">YOUR HEALTH OVERVIEW</div><h1 className="page-title">Good day, {(user?.name || 'there').split(' ')[0]} 👋</h1><p className="page-description">Here is your glucose tracking overview.</p></div><Link to="/readings/add" className="primary-btn"><Plus size={17}/> Add reading</Link></div>
    <div className="stat-grid">
      <div className="stat-card"><div className="stat-label">TOTAL READINGS</div><div className="stat-value">{dashboardSummary.count}</div><div className="stat-unit">All recorded readings</div></div>
      <div className="stat-card"><div className="stat-label">AVERAGE GLUCOSE</div><div className="stat-value">{avg === null ? "—" : Number(avg).toFixed(1)}</div><div className="stat-unit">mg/dL · Recorded data</div></div>
      <div className="stat-card"><div className="stat-label">HIGHEST READING</div><div className="stat-value">{highest ?? "—"}</div><div className="stat-unit">mg/dL · Recorded data</div></div>
      <div className="stat-card"><div className="stat-label">LOWEST READING</div><div className="stat-value">{lowest ?? "—"}</div><div className="stat-unit">mg/dL · Recorded data</div></div>
    </div>
    <div className="dashboard-grid">
      <section className="panel dashboard-chart"><div className="dashboard-panel-head"><div><h2 className="panel-title">Glucose overview</h2><p>Recent recorded readings</p></div><Activity size={20}/></div>
         {dashboardLoading ? <div className="empty-state">Loading glucose overview...</div> : chart.some(item => item.value !== null) ? <div className="dashboard-chart-visual" role="img" aria-label="Seven-day average glucose trend in milligrams per deciliter"><ResponsiveContainer width="100%" height={240}><LineChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf2ef"/><XAxis dataKey="name" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip content={<WeeklyTrendTooltip />} /><Line type="monotone" dataKey="value" connectNulls={false} stroke="#098b7b" strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer></div> : <div className="empty-state">No readings available yet.</div>}
      </section>
      <section className="panel today-panel"><h2 className="panel-title">Today's readings</h2><div className="today-count">{todays.length}<span> / 4 slots</span></div>{todays.length ? todays.map(r=><div className="today-row" key={r.id}><span>{{morning:'Morning (Fasting)',after_breakfast:'After breakfast',after_lunch:'After lunch',after_dinner:'After dinner'}[r.slot] || r.slot}</span><strong>{r.value} <small>mg/dL</small></strong></div>) : <div className="empty-state">No readings recorded today.</div>}<Link to="/readings/add" className="today-add"><Plus size={15}/> Add a reading</Link></section>
    </div>
    <div className="dashboard-note"><Droplets size={19}/><div><strong>Keep your records consistent</strong><p>Regular tracking can help you discuss patterns with your healthcare professional. This app does not provide medical diagnosis.</p></div></div>
    <section className="panel dashboard-recent"><div className="recent-heading"><h2 className="panel-title">Recent readings</h2><Link to="/readings">View all</Link></div><div className="data-table-wrap"><table className="data-table"><thead><tr><th>DATE</th><th>TIME SLOT</th><th>GLUCOSE</th></tr></thead><tbody>{readings.slice(0,5).map(r=><tr key={r.id}><td>{r.date}</td><td>{{morning:'Morning (Fasting)',after_breakfast:'After breakfast',after_lunch:'After lunch',after_dinner:'After dinner'}[r.slot] || r.slot}</td><td><strong>{r.value} mg/dL</strong></td></tr>)}{!readings.length && <tr><td colSpan="3" className="dashboard-table-empty">No readings recorded yet.</td></tr>}</tbody></table></div></section>
  </div>
}
