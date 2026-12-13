const express = require('express');
const { body } = require('express-validator');
const {
  getBranches,
  createBranch,
  getCustomers,
  createCustomer,
  getRentals,
  createRental,
  returnRental
} = require('../controllers/rentalController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { handleValidationErrors } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/branches', getBranches);
router.post(
  '/branches',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('name').trim().notEmpty().withMessage('Şube adı zorunludur'),
    body('city').trim().notEmpty().withMessage('Şehir zorunludur'),
    body('address').trim().notEmpty().withMessage('Adres zorunludur'),
    body('phone').trim().notEmpty().withMessage('Telefon zorunludur')
  ],
  handleValidationErrors,
  createBranch
);

router.get('/customers', authenticateToken, authorizeRoles('admin', 'staff'), getCustomers);
router.post(
  '/customers',
  authenticateToken,
  authorizeRoles('admin', 'staff'),
  [
    body('full_name').trim().notEmpty().withMessage('Müşteri adı soyadı zorunludur'),
    body('phone').trim().notEmpty().withMessage('Telefon zorunludur'),
    body('driver_license_no').trim().notEmpty().withMessage('Ehliyet numarası zorunludur')
  ],
  handleValidationErrors,
  createCustomer
);

router.get('/rentals', authenticateToken, getRentals);
router.post(
  '/rentals',
  authenticateToken,
  authorizeRoles('admin', 'staff', 'user'),
  [
    body('vehicle_id').isInt({ min: 1 }).withMessage('Geçerli bir araç ID giriniz'),
    body('customer_id').isInt({ min: 1 }).withMessage('Geçerli bir müşteri ID giriniz'),
    body('start_date').isISO8601().withMessage('Geçerli bir başlangıç tarihi giriniz'),
    body('end_date').isISO8601().withMessage('Geçerli bir bitiş tarihi giriniz')
  ],
  handleValidationErrors,
  createRental
);

router.patch('/rentals/:id/return', authenticateToken, authorizeRoles('admin', 'staff'), returnRental);

module.exports = router;
