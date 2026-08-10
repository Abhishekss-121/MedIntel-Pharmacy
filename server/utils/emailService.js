const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function sendReminderEmail(toEmail, userName, medicineName) {
  const mailOptions = {
    from: `MedIntel Pharmacy <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Medication Reminder: Time to take ${medicineName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0b6e4f;">MedIntel Pharmacy</h2>
        <p>Hi ${userName},</p>
        <p>This is your medication reminder:</p>
        <div style="background-color: #f5f5f5; border-left: 4px solid #0b6e4f; padding: 15px; margin: 15px 0;">
          <strong style="font-size: 18px;">${medicineName}</strong>
        </div>
        <p>Please take your medication as prescribed. If you've already taken it, you can ignore this message.</p>
        <p style="color: #999; font-size: 12px; margin-top: 30px;">This is an automated reminder from MedIntel Pharmacy Management System.</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
}

async function sendPasswordResetEmail(toEmail, userName, resetLink) {
  const mailOptions = {
    from: `MedIntel Pharmacy <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Reset Your MedIntel Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #0b6e4f;">MedIntel Pharmacy</h2>
        <p>Hi ${userName},</p>
        <p>We received a request to reset your password. Click the button below to set a new one:</p>
        <a href="${resetLink}" style="display: inline-block; background-color: #0b6e4f; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 15px 0;">Reset Password</a>
        <p style="font-size: 13px; color: #999;">This link will expire in 30 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendReminderEmail, sendPasswordResetEmail };