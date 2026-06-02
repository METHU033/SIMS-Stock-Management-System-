const mongoose = require('mongoose');

const stockOutSchema = new mongoose.Schema(
  {
    spare: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Spare',
      required: [true, 'Spare part reference is required'],
    },
    stockOutQuantity: {
      type: Number,
      required: [true, 'Stock-out quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    stockOutUnitPrice: {
      type: Number,
      required: true,
      min: [0, 'Unit price cannot be negative'],
    },
    stockOutTotalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price cannot be negative'],
    },
    stockOutDate: {
      type: Date,
      required: [true, 'Stock-out date is required'],
      default: Date.now,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('StockOut', stockOutSchema);
