const express = require('express');
const { body } = require('express-validator');
const { getAllRentals, createRental, completeRental } = require('../controllers/rentalController');
const { authenticateToken, authorizeRoles } = require('../middlewares/authMiddleware');
const { handleValidationErrors } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', authenticateToken, authorizeRoles('admin', 'staff'), getAllRentals);

router.post(
  '/',
  authenticateToken,
  authorizeRoles('admin', 'staff', 'user'),
  [
    body('vehicle_id').isInt({ min: 1 }),
    body('customer_id').isInt({ min: 1 }),
    body('branch_id').isInt({ min: 1 }),
    body('start_date').notEmpty(),
    body('end_date').notEmpty()
  ],
  handleValidationErrors,
  createRental
);

router.patch('/:id/complete', authenticateToken, authorizeRoles('admin', 'staff'), completeRental);

module.exports = router;