const express = require('express');
const { body } = require('express-validator');
const {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
} = require('../controllers/vehicleController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { handleValidationErrors } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', getAllVehicles);
router.get('/:id', getVehicleById);

router.post(
  '/',
  authenticateToken,
  authorizeRoles('admin', 'staff'),
  [
    body('branch_id').isInt({ min: 1 }).withMessage('Geçerli bir şube seçiniz'),
    body('plate').trim().notEmpty().withMessage('Plaka zorunludur').isLength({ max: 25 }),
    body('brand').trim().notEmpty().withMessage('Marka zorunludur').isLength({ max: 80 }),
    body('model').trim().notEmpty().withMessage('Model zorunludur').isLength({ max: 80 }),
    body('year').isInt({ min: 1990, max: 2030 }).withMessage('Geçerli bir model yılı giriniz'),
    body('daily_rate').isFloat({ min: 1 }).withMessage('Günlük ücret 0 dan büyük olmalıdır'),
    body('status').optional().isIn(['available', 'rented', 'maintenance']).withMessage('Geçersiz araç durumu')
  ],
  handleValidationErrors,
  createVehicle
);

router.patch(
  '/:id',
  authenticateToken,
  authorizeRoles('admin', 'staff'),
  [
    body('branch_id').optional().isInt({ min: 1 }),
    body('plate').optional().trim().notEmpty().isLength({ max: 25 }),
    body('brand').optional().trim().notEmpty().isLength({ max: 80 }),
    body('model').optional().trim().notEmpty().isLength({ max: 80 }),
    body('year').optional().isInt({ min: 1990, max: 2030 }),
    body('daily_rate').optional().isFloat({ min: 1 }),
    body('status').optional().isIn(['available', 'rented', 'maintenance'])
  ],
  handleValidationErrors,
  updateVehicle
);

router.delete('/:id', authenticateToken, authorizeRoles('admin'), deleteVehicle);

module.exports = router;
