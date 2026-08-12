require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const authRoutes = require('./routes/authRoutes');
const medicineRoutes = require('./routes/medicineRoutes');
const orderRoutes = require('./routes/orderRoutes');
const prescriptionRoutes = require('./routes/prescriptionRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const interactionRoutes = require('./routes/interactionRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const { startReminderScheduler } = require('./utils/reminderScheduler');

// Ensure the uploads folder exists (it's git-ignored, so it won't exist on a fresh deploy)
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
    startReminderScheduler();
  })
  .catch((err) => console.log('MongoDB connection error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/chatbot', chatbotRoutes);

app.get('/', (req, res) => {
  res.send('MedIntel backend is running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});