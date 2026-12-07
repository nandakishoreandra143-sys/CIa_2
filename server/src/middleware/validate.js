import { AppError } from '../utils/AppError.js';

/**
 * Validates `req.body`, `req.query`, and/or `req.params` against provided Zod schemas.
 */
export function validate(schemas) {
  return (req, _res, next) => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      next();
    } catch (err) {
      if (err.name === 'ZodError') {
        const details = err.issues.map((issue) => ({
          path: issue.path.join('.') || 'request',
          message: issue.message,
        }));
        return next(new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', details));
      }
      return next(err);
    }
  };
}
