export function getErrorMessage(error) {
  if (!error) return 'An unexpected error occurred.';
  if (typeof error === 'string') return error;

  if (error.code === 'NETWORK_ERROR') {
    return error.message;
  }

  if (error.status === 400 || error.status === 422) {
    return error.message || 'Please check the submitted information.';
  }

  if (error.status === 401) {
    return 'Your session has expired. Please log in again.';
  }

  if (error.status === 403) {
    return 'You do not have permission to perform this action.';
  }

  if (error.status === 404) {
    return 'The requested information was not found.';
  }

  if (error.status === 409) {
    return error.message || 'This record already exists.';
  }

  if (error.status === 429) {
    return 'Too many requests. Please wait and try again.';
  }

  if (error.status >= 500) {
    return 'Server error. Please try again later.';
  }

  return error.message || 'Something went wrong. Please try again.';
}

export function handleApiError(error) {
  const message = getErrorMessage(error);

  console.error('[Gluco Meter API Error]', {
    message,
    status: error?.status,
    code: error?.code,
    requestId: error?.requestId
  });

  return message;
}
