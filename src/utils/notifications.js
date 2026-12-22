
export function notify(message, type = 'info') {
  window.dispatchEvent(new CustomEvent('gm:notify', {
    detail: { message, type }
  }));
}

export function requestConfirmation({
  title = 'Are you sure?',
  message = 'Please confirm this action.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  danger = false
} = {}) {
  return new Promise(resolve => {
    window.dispatchEvent(new CustomEvent('gm:confirm', {
      detail: {
        title, message, confirmText, cancelText, danger, resolve
      }
    }));
  });
}
