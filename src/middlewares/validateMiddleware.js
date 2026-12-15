const { validationResult } = require('express-validator');

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Doğrulama hatası',
      errors: errors.array()
    });
  }
  return next();
}

module.exports = { handleValidationErrors };