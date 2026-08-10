const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  medicineName: {
    type: String,
    required: true
  },
  time: {
    type: String, // "HH:MM" 24-hour format
    required: true
  },
  frequency: {
    type: String,
    enum: ['daily', 'once'],
    default: 'daily'
  },
  notifyVia: {
    type: String,
    enum: ['email', 'phone'],
    default: 'email'
  },
  phoneNumber: {
    type: String,
    default: ''
  },
  active: {
    type: Boolean,
    default: true
  },
  lastSentDate: {
    type: String,
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Reminder', reminderSchema);