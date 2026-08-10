const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  dosage: {
    type: String
  },
  description: {
    type: String
  },
  manufacturer: {
    type: String
  },
  category: {
    type: String
  },
  price: {
    type: Number,
    required: true
  },
  stock: {
    type: Number,
    required: true,
    default: 0
  },
  requiresPrescription: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);