const STATUS_CODES = {
  '23505': 409,
  '23503': 400,
  '23514': 400,
  '22P02': 400
};

const ERROR_CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
  500: 'INTERNAL_SERVER_ERROR',
  503: 'SERVICE_UNAVAILABLE'
};

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = STATUS_CODES[error.code]
    || error.statusCode
    || error.status
    || 500;

  const safeStatus = status >= 400 && status <= 599 ? status : 500;
  const isProduction = process.env.NODE_ENV === 'production';

  const message = safeStatus >= 500 && isProduction
    ? 'An unexpected server error occurred.'
    : error.message || 'Something went wrong.';

  const response = {
    success: false,
    error: {
      code: ERROR_CODES[safeStatus] || 'REQUEST_ERROR',
      message
    },
    requestId: req.requestId || null
  };

  if (error.details && safeStatus < 500) {
    response.error.details = error.details;
  }

  if (safeStatus >= 500) {
    console.error('API Error:', {
      requestId: req.requestId,
      message: error.message,
      code: error.code,
      stack: error.stack
    });
  }

  return res.status(safeStatus).json(response);
}
