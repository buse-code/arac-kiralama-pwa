const express = require('express');
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');
const { handleValidationErrors } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('full_name').trim().notEmpty().withMessage('Ad soyad zorunludur').isLength({ min: 2, max: 120 }),
    body('email').trim().isEmail().withMessage('Geçerli bir e-posta giriniz'),
    body('password').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalıdır')
  ],
  handleValidationErrors,
  register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Geçerli bir e-posta giriniz'),
    body('password').notEmpty().withMessage('Şifre zorunludur')
  ],
  handleValidationErrors,
  login
);

module.exports = router;
