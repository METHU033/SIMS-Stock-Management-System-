const express = require('express');
const router = express.Router();
const Spare = require('../models/Spare');
const { protect } = require('../middleware/auth');

// Apply auth protection to all routes
router.use(protect);

// @route   POST /api/spares
// @desc    Create a new spare part
router.post('/', async (req, res) => {
  try {
    const { name, category, quantity, unitPrice } = req.body;

    if (!name || !category || unitPrice === undefined) {
      return res.status(400).json({ success: false, message: 'Name, category, and unit price are required.' });
    }

    const spare = await Spare.create({ name, category, quantity: quantity || 0, unitPrice });

    res.status(201).json({ success: true, message: 'Spare part created.', data: spare });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/spares
// @desc    Get all spare parts
router.get('/', async (req, res) => {
  try {
    const spares = await Spare.find().sort({ createdAt: -1 });
    res.json({ success: true, count: spares.length, data: spares });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/spares/:id
// @desc    Get a single spare part
router.get('/:id', async (req, res) => {
  try {
    const spare = await Spare.findById(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Spare part not found.' });

    res.json({ success: true, data: spare });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/spares/:id
// @desc    Update a spare part
router.put('/:id', async (req, res) => {
  try {
    const { name, category, unitPrice } = req.body;

    let spare = await Spare.findById(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Spare part not found.' });

    if (name) spare.name = name;
    if (category) spare.category = category;
    if (unitPrice !== undefined) spare.unitPrice = unitPrice;

    // Recalculate totalPrice
    spare.totalPrice = spare.quantity * spare.unitPrice;

    await spare.save();

    res.json({ success: true, message: 'Spare part updated.', data: spare });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/spares/:id
// @desc    Delete a spare part
router.delete('/:id', async (req, res) => {
  try {
    const spare = await Spare.findById(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Spare part not found.' });

    await spare.deleteOne();
    res.json({ success: true, message: 'Spare part deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
