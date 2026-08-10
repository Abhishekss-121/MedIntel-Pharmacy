const express = require('express');
const router = express.Router();
const Reminder = require('../models/Reminder');
const { protect } = require('../middleware/authMiddleware');

// Create a new reminder
router.post('/create', protect, async (req, res) => {
  try {
    const { medicineName, time, frequency, notifyVia, phoneNumber } = req.body;

    if (!medicineName || !time) {
      return res.status(400).json({ message: 'Medicine name and time are required' });
    }

    if (notifyVia === 'phone' && !phoneNumber) {
      return res.status(400).json({ message: 'Phone number is required when notifying via phone' });
    }

    const reminder = new Reminder({
      user: req.user.userId,
      medicineName,
      time,
      frequency: frequency || 'daily',
      notifyVia: notifyVia || 'email',
      phoneNumber: phoneNumber || ''
    });

    await reminder.save();
    res.status(201).json({ message: 'Reminder set successfully', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all reminders for the logged-in user
router.get('/my-reminders', protect, async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user.userId }).sort({ time: 1 });
    res.status(200).json(reminders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Toggle a reminder active/inactive
router.patch('/toggle/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user.userId });
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    reminder.active = !reminder.active;
    await reminder.save();
    res.status(200).json({ message: 'Reminder updated', reminder });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete a reminder
router.delete('/:id', protect, async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }
    res.status(200).json({ message: 'Reminder deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;