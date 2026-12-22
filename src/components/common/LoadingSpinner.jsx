import './LoadingSpinner.css';

export default function LoadingSpinner({
  size = 'md', label = 'Loading...', fullScreen = false
}) {
  return (
    <div className={`gm-loading ${fullScreen ? 'gm-loading-full' : ''}`} role="status">
      <span className={`gm-loading-spinner gm-loading-${size}`} />
      {label && <span className="gm-loading-label">{label}</span>}
    </div>
  );
}
