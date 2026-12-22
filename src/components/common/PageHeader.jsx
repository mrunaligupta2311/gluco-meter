import './PageHeader.css';

export default function PageHeader({
  title, description, action, eyebrow
}) {
  return (
    <div className="gm-page-header">
      <div>
        {eyebrow && <span className="gm-page-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="gm-page-header-action">{action}</div>}
    </div>
  );
}
