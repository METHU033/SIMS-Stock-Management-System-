const mongoose = require('mongoose');

const stockInSchema = new mongoose.Schema(
  {
    spare: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Spare',
      required: [true, 'Spare part reference is required'],
    },
    stockInQuantity: {
      type: Number,
      required: [true, 'Stock-in quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    stockInDate: {
      type: Date,
      required: [true, 'Stock-in date is required'],
      default: Date.now,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockIn', stockInSchema);
