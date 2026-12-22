import './StatCard.css';

export default function StatCard({
  title, value, subtitle, icon: Icon, tone = 'teal', trend
}) {
  return (
    <article className={`gm-stat-card gm-stat-${tone}`}>
      <div className="gm-stat-top">
        <span className="gm-stat-title">{title}</span>
        {Icon && <span className="gm-stat-icon"><Icon size={19} /></span>}
      </div>
      <div className="gm-stat-value">{value ?? '--'}</div>
      {(subtitle || trend) && (
        <div className="gm-stat-footer">
          {trend && <span className="gm-stat-trend">{trend}</span>}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </article>
  );
}
