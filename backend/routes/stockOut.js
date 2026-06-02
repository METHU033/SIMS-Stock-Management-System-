const express = require('express');
const router = express.Router();
const StockOut = require('../models/StockOut');
const Spare = require('../models/Spare');
const { protect } = require('../middleware/auth');

router.use(protect);

// @route   POST /api/stock-out
// @desc    Record a stock-out and decrease spare quantity
router.post('/', async (req, res) => {
  try {
    const { spareId, stockOutQuantity, stockOutDate } = req.body;

    if (!spareId || !stockOutQuantity) {
      return res.status(400).json({ success: false, message: 'Spare part and quantity are required.' });
    }

    if (stockOutQuantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1.' });
    }

    // Find spare
    const spare = await Spare.findById(spareId);
    if (!spare) return res.status(404).json({ success: false, message: 'Spare part not found.' });

    // Validate sufficient quantity
    if (spare.quantity < stockOutQuantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Only ${spare.quantity} units available for ${spare.name}.`,
      });
    }

    const unitPrice = spare.unitPrice;
    const totalPrice = Number(stockOutQuantity) * unitPrice;

    // Create StockOut record
    const stockOut = await StockOut.create({
      spare: spareId,
      stockOutQuantity,
      stockOutUnitPrice: unitPrice,
      stockOutTotalPrice: totalPrice,
      stockOutDate: stockOutDate || Date.now(),
      recordedBy: req.user._id,
    });

    // Reduce spare quantity and recalculate totalPrice
    spare.quantity -= Number(stockOutQuantity);
    spare.totalPrice = spare.quantity * spare.unitPrice;
    await spare.save();

    const populated = await stockOut.populate('spare', 'name category');

    res.status(201).json({
      success: true,
      message: `Stock-out recorded. ${spare.name} quantity reduced to ${spare.quantity}.`,
      data: populated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/stock-out
// @desc    Get all stock-out records
router.get('/', async (req, res) => {
  try {
    const records = await StockOut.find()
      .populate('spare', 'name category unitPrice')
      .populate('recordedBy', 'username')
      .sort({ stockOutDate: -1 });

    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
