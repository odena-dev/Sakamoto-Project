export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function notFound(req, res, next) {
  next(new HttpError(404, 'NOT_FOUND', 'Route not found.'));
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred.';
  if (error instanceof HttpError) ({ status, code, message } = error);
  else if (error.type === 'entity.parse.failed') [status, code, message] = [400, 'INVALID_JSON', 'Request body must be valid JSON.'];
  else if (error.type === 'entity.too.large') [status, code, message] = [413, 'BODY_TOO_LARGE', 'Request body is too large.'];
  else if (error.status === 415) [status, code, message] = [415, 'UNSUPPORTED_ENCODING', 'Request encoding is not supported.'];
  else if (error.name === 'ValidationError' || error.name === 'CastError') [status, code, message] = [400, 'VALIDATION_ERROR', 'Request data is invalid.'];
  else if (error.code === 11000) [status, code, message] = [409, 'CONFLICT', 'A record already exists.'];
  res.status(status).json({ error: { code, message } });
}
