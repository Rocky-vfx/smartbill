const express = require('express');
const router = express.Router();
const {
  createBill,
  getBills,
  getBill,
  updatePaymentStatus,
  getDailyReport,
  exportBillsCSV,
  generateQR,
} = require('../controllers/billController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/report/daily', getDailyReport);
router.get('/export/csv', exportBillsCSV);
router.route('/').get(getBills).post(createBill);
router.route('/:id').get(getBill);
router.patch('/:id/payment', updatePaymentStatus);
router.get('/:id/qr', generateQR);

module.exports = router;
