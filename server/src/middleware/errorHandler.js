/**
 * Handles unmatched API endpoints with a consistent JSON 404 response.
 */
export function apiNotFoundHandler(req, res) {
    res.status(404).json({
        status: 'error',
        message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    });
}

/**
 * Centralized Express error-handling middleware.
 * Returns consistent JSON error payloads and suppresses stack traces in production.
 */
export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const isInvalidJson =
        err instanceof SyntaxError && err.status === 400 && 'body' in err;
    const statusCode = isInvalidJson
        ? 400
        : Number.isInteger(err?.statusCode)
          ? err.statusCode
          : Number.isInteger(err?.status)
            ? err.status
            : 500;

    const isProduction = process.env.NODE_ENV === 'production';
    const message =
        statusCode >= 500 && isProduction
            ? 'Internal server error'
            : err?.message || 'Internal server error';

    if (statusCode >= 500) {
        console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
    }

    const payload = {
        status: 'error',
        message,
    };

    if (!isProduction && statusCode >= 500 && err?.stack) {
        payload.stack = err.stack;
    }

    res.status(statusCode).json(payload);
}
