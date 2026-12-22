import Modal from './Modal';
import Button from './Button';
import './ConfirmDialog.css';

export default function ConfirmDialog({
  open, onClose, onConfirm, title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm', cancelText = 'Cancel',
  loading = false, danger = true
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="gm-confirm-message">{message}</p>
      <div className="gm-confirm-actions">
        <Button variant="outline" onClick={onClose}>{cancelText}</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
}
