const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const { sendReminderEmail } = require('./emailService');

function startReminderScheduler() {
  // Runs every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"
      const todayDate = now.toISOString().slice(0, 10); // "YYYY-MM-DD"

      const dueReminders = await Reminder.find({
        time: currentTime,
        active: true,
        lastSentDate: { $ne: todayDate }
      });

      for (const reminder of dueReminders) {
        const user = await User.findById(reminder.user);
        if (!user) continue;

        try {
          await sendReminderEmail(user.email, user.name, reminder.medicineName);
          console.log(`Reminder email sent to ${user.email} for ${reminder.medicineName}`);

          reminder.lastSentDate = todayDate;
          if (reminder.frequency === 'once') {
            reminder.active = false;
          }
          await reminder.save();
        } catch (emailError) {
          console.log('Failed to send reminder email:', emailError.message);
        }
      }
    } catch (error) {
      console.log('Reminder scheduler error:', error.message);
    }
  });

  console.log('Reminder scheduler started - checking every minute');
}

module.exports = { startReminderScheduler };