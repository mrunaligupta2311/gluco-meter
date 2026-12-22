import { Inbox } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({
  title = 'Nothing here yet',
  description = 'There is no data to display.',
  icon: Icon = Inbox,
  action
}) {
  return (
    <div className="gm-empty-state">
      <div className="gm-empty-icon"><Icon size={27} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="gm-empty-action">{action}</div>}
    </div>
  );
}
