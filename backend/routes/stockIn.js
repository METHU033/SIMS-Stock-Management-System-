const express = require('express');
const router = express.Router();
const StockIn = require('../models/StockIn');
const Spare = require('../models/Spare');
const { protect } = require('../middleware/auth');

router.use(protect);

// @route   POST /api/stock-in
// @desc    Add stock in record and update spare quantity
router.post('/', async (req, res) => {
  try {
    const { spareId, stockInQuantity, stockInDate } = req.body;

    if (!spareId || !stockInQuantity) {
      return res.status(400).json({ success: false, message: 'Spare part and quantity are required.' });
    }

    if (stockInQuantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    // Find spare
    const spare = await Spare.findById(spareId);
    if (!spare) return res.status(404).json({ success: false, message: 'Spare part not found.' });

    // Create StockIn record
    const stockIn = await StockIn.create({
      spare: spareId,
      stockInQuantity,
      stockInDate: stockInDate || Date.now(),
      recordedBy: req.user._id,
    });

    // Increase spare quantity and recalculate total price
    spare.quantity += Number(stockInQuantity);
    spare.totalPrice = spare.quantity * spare.unitPrice;
    await spare.save();

    const populated = await stockIn.populate('spare', 'name category');

    res.status(201).json({
      success: true,
      message: `Stock-in recorded. ${spare.name} quantity updated to ${spare.quantity}.`,
      data: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/stock-in
// @desc    Get all stock-in records
router.get('/', async (req, res) => {
  try {
    const records = await StockIn.find()
      .populate('spare', 'name category unitPrice')
      .populate('recordedBy', 'username')
      .sort({ stockInDate: -1 });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
