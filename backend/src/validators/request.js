const AppError = require('../utils/AppError');

function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new AppError('Request validation failed.', 400, result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message }))));
    }
    req.validatedBySource = { ...req.validatedBySource, [source]: result.data };
    req.validated = { ...req.validated, ...result.data };
    return next();
  };
}

module.exports = { validate };
