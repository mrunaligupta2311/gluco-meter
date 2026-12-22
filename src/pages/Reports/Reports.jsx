import { useEffect, useState } from 'react';
import { CalendarDays, ChartNoAxesCombined } from 'lucide-react';
import { reportService } from '../../services/reportService';
import '../../styles/pages.css';
import './Reports.css';

const todayIST = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const slotLabels = {
  morning: 'Morning (Fasting)',
  after_breakfast: 'After Breakfast',
  after_lunch: 'After Lunch',
  after_dinner: 'After Dinner',
};

function ReportCard({ title, subtitle, report }) {
  const summary = report?.summary || {};
  const readings = report?.readings || [];

  const stats = [
    ['Highest', summary.highest ?? '—'],
    ['Lowest', summary.lowest ?? '—'],
    ['Average', summary.average ?? '—'],
    ['Readings', summary.count ?? 0],
  ];

  return (
    <section className="panel report-card">
      <div className="report-heading">
        <div>
          <h2 className="panel-title">{title}</h2>
          <p>{subtitle}</p>
        </div>
        <ChartNoAxesCombined size={20} />
      </div>

      <div className="report-stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>
              {label === 'Readings' || value === '—'
                ? value
                : `${value} mg/dL`}
            </strong>
          </div>
        ))}
      </div>

      {readings.length ? (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>DATE</th><th>TIME SLOT</th><th>GLUCOSE</th></tr>
            </thead>
            <tbody>
              {readings.map((reading) => (
                <tr key={reading.id}>
                  <td>{reading.date}</td>
                  <td>{slotLabels[reading.slot] || reading.slot}</td>
                  <td>{reading.value} mg/dL</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">No readings available for this period.</div>
      )}
    </section>
  );
}

export default function Reports() {
  const [date, setDate] = useState(todayIST);
  const [reports, setReports] = useState({
    daily: null,
    mtd: null,
    monthly: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    if (!date) {
      queueMicrotask(() => {
        if (active) setLoading(false);
      });
      return () => { active = false; };
    }

    const loadReports = async () => {
      setLoading(true);
      setError('');

      try {
        const selectedDate = new Date(`${date}T00:00:00Z`);
        selectedDate.setUTCDate(1);
        selectedDate.setUTCMonth(selectedDate.getUTCMonth() - 1);
        const month = [
          selectedDate.getUTCFullYear(),
          String(selectedDate.getUTCMonth() + 1).padStart(2, '0'),
        ].join('-');
        const [daily, mtd, monthly] = await Promise.all([
          reportService.getDaily(date),
          reportService.getMonthToDate(date),
          reportService.getMonthly(month),
        ]);

        if (active) {
          setReports({
            daily: daily.report,
            mtd: mtd.report,
            monthly: monthly.report,
          });
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load reports.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadReports();
    return () => { active = false; };
  }, [date, retryKey]);

  const groups = [
    {
      title: 'Daily report',
      subtitle: 'Readings for the selected date',
      report: reports.daily,
    },
    {
      title: 'Month-to-date report',
      subtitle: 'From the first day of this month through selected date',
      report: reports.mtd,
    },
    {
      title: 'Previous month report',
      subtitle: 'Complete previous calendar month',
      report: reports.monthly,
    },
  ];

  return (
    <div>
      <div className="page-top">
        <div>
          <h1 className="page-title">Glucose reports</h1>
          <p className="page-description">
            Review your readings across different time periods.
          </p>
        </div>
        <div className="report-date">
          <CalendarDays size={17} />
          <input
            aria-label="Select report date"
            type="date"
            value={date}
            max={todayIST()}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading reports...</div>
      ) : error ? (
        <div className="empty-state report-error">
          <p>{error}</p>
          <button type="button" className="primary-btn" onClick={() => setRetryKey(value => value + 1)}>
            Retry loading reports
          </button>
        </div>
      ) : (
        <div className="reports-list">
          {groups.map((group) => (
            <ReportCard key={group.title} {...group} />
          ))}
        </div>
      )}
    </div>
  );
}
