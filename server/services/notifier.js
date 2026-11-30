const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

let transporter = null;

// Initialize Transporter
async function getTransporter() {
  if (transporter) return transporter;

  // 1. Check for custom SMTP configuration
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '465', 10),
      secure: process.env.SMTP_SECURE === 'true' || true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
    console.log('[Notifier] Using custom configured SMTP transporter for:', process.env.SMTP_USER);
    return transporter;
  }

  // 2. Check for Gmail App Password
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASS
      }
    });
    console.log('[Notifier] Using Gmail transporter for:', process.env.GMAIL_USER);
    return transporter;
  }

  // 3. Fallback: Ethereal test transporter or local logger
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('[Notifier] Created Ethereal test mail transporter (Account:', testAccount.user, ')');
  } catch (err) {
    console.warn('[Notifier] Using local simulated mailer without network credentials.');
    transporter = {
      sendMail: async (mailOptions) => {
        console.log(`[Simulated Mail] To: ${mailOptions.to} | Subject: ${mailOptions.subject}`);
        return { messageId: 'simulated-' + Date.now(), previewUrl: null };
      }
    };
  }

  return transporter;
}

// Generate luxury HTML Email Template
function generateOrderEmailHtml(order) {
  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #333; color: #fff;">
        <strong>${item.name}</strong><br>
        <span style="font-size: 12px; color: #aaa;">Qty: ${item.quantity}</span>
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #333; color: #e4c590; text-align: right; font-weight: bold;">
        Rs. ${(item.itemTotal || item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `).join('');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Order Confirmation - Grilli Restaurant</title>
    </head>
    <body style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #0c0f12; color: #ffffff; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #15181e; border: 1px solid #e4c590; border-radius: 8px; overflow: hidden;">
        
        <!-- Header -->
        <div style="background-color: #0d1015; padding: 25px; text-align: center; border-bottom: 2px solid #e4c590;">
          <h1 style="color: #e4c590; margin: 0; font-family: Georgia, serif; letter-spacing: 2px;">GRILLI RESTAURANT</h1>
          <p style="color: #aaa; margin: 5px 0 0 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Authentic Chinese Delights</p>
        </div>

        <!-- Order Greeting -->
        <div style="padding: 25px;">
          <h2 style="color: #e4c590; margin-top: 0;">Order Confirmed! 🎉</h2>
          <p style="color: #ccc; line-height: 1.6;">
            Hello <strong>${order.customerName}</strong>,<br>
            Thank you for dining with Grilli! Your Chinese feast is being prepared by our master chefs and will be delivered to your doorstep.
          </p>

          <!-- Order Summary Card -->
          <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(228, 197, 144, 0.3); border-radius: 6px; padding: 15px; margin: 20px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #aaa; font-size: 12px; text-transform: uppercase;">Order Number:</span>
              <strong style="color: #e4c590; font-size: 14px;">#${order.id}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span style="color: #aaa; font-size: 12px; text-transform: uppercase;">Payment Mode:</span>
              <strong style="color: #fff;">${order.paymentMethod}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #aaa; font-size: 12px; text-transform: uppercase;">Estimated Delivery:</span>
              <strong style="color: #22c55e;">30 - 40 Minutes</strong>
            </div>
          </div>

          <!-- Items Table -->
          <h3 style="color: #e4c590; font-size: 15px; text-transform: uppercase; border-bottom: 1px solid rgba(228, 197, 144, 0.3); padding-bottom: 8px; margin-top: 25px;">Dishes Ordered:</h3>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            ${itemsHtml}
            <tr>
              <td style="padding: 8px 10px; color: #aaa;">Subtotal:</td>
              <td style="padding: 8px 10px; color: #fff; text-align: right;">Rs. ${order.subtotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 10px; color: #aaa;">Delivery Fee:</td>
              <td style="padding: 8px 10px; color: #fff; text-align: right;">${order.deliveryFee === 0 ? 'FREE' : 'Rs. ' + order.deliveryFee.toFixed(2)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 10px; color: #aaa;">GST (5%):</td>
              <td style="padding: 8px 10px; color: #fff; text-align: right;">Rs. ${order.tax.toFixed(2)}</td>
            </tr>
            <tr style="border-top: 2px solid #e4c590;">
              <td style="padding: 12px 10px; color: #fff; font-size: 16px; font-weight: bold;">Grand Total:</td>
              <td style="padding: 12px 10px; color: #e4c590; font-size: 18px; font-weight: bold; text-align: right;">Rs. ${order.totalAmount.toFixed(2)}</td>
            </tr>
          </table>

          <!-- Delivery Address -->
          <div style="background: rgba(228, 197, 144, 0.08); border-left: 3px solid #e4c590; padding: 12px; border-radius: 4px; margin-bottom: 25px;">
            <strong style="color: #e4c590; font-size: 13px;">📍 Delivery Address:</strong>
            <p style="margin: 4px 0 0 0; color: #ddd; font-size: 13px; line-height: 1.4;">${order.deliveryAddress}</p>
            <p style="margin: 4px 0 0 0; color: #aaa; font-size: 12px;">Contact Phone: ${order.customerPhone}</p>
          </div>

          <!-- Footer contact -->
          <div style="text-align: center; border-top: 1px solid #333; padding-top: 20px; color: #888; font-size: 12px;">
            <p style="margin: 0 0 5px 0;">Need help with your order? Call our support desk anytime:</p>
            <p style="margin: 0; color: #e4c590; font-size: 14px; font-weight: bold;">📞 +91 98765 43210 | booking@grilli.com</p>
            <p style="margin: 10px 0 0 0;">45 Connaught Place, New Delhi, India</p>
          </div>

        </div>
      </div>
    </body>
    </html>
  `;
}

// Send Order Confirmation Email
async function sendOrderConfirmationEmail(order) {
  try {
    const mailer = await getTransporter();
    const htmlContent = generateOrderEmailHtml(order);

    // Save latest sent email copy to file so client can also inspect it
    try {
      const emailPreviewDir = process.env.VERCEL 
        ? path.join('/tmp', 'grilli_data') 
        : path.join(__dirname, '..', '..', 'data');
      if (!fs.existsSync(emailPreviewDir)) {
        fs.mkdirSync(emailPreviewDir, { recursive: true });
      }
      fs.writeFileSync(path.join(emailPreviewDir, 'latest_email.html'), htmlContent, 'utf-8');
    } catch (e) {
      console.warn("Could not write latest_email.html (read-only environment):", e.message);
    }

    const mailOptions = {
      from: '"Grilli Chinese Restaurant" <orders@grilli.com>',
      to: order.customerEmail,
      subject: `Order Confirmed #${order.id} - Grilli Restaurant 🥡`,
      html: htmlContent
    };

    const info = await mailer.sendMail(mailOptions);
    console.log(`[Notifier] Order confirmation email dispatched to ${order.customerEmail} (MessageID: ${info.messageId})`);

    let previewUrl = null;
    if (nodemailer.getTestMessageUrl) {
      previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log(`[Notifier] Live Ethereal Email Preview URL: ${previewUrl}`);
      }
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: previewUrl || null,
      recipient: order.customerEmail
    };
  } catch (err) {
    console.error('[Notifier] Failed to send email:', err.message);
    return {
      success: false,
      error: err.message
    };
  }
}

// Generate Voice Call Script for Confirmation Call
function getVoiceCallScript(order) {
  const itemNames = order.items.map(i => `${i.quantity} ${i.name}`).join(' and ');
  return {
    recipientPhone: order.customerPhone,
    recipientName: order.customerName,
    orderId: order.id,
    speechText: `Namaste ${order.customerName}! Thank you for ordering with Grilli Chinese Restaurant. Your order of ${itemNames} for rupees ${order.totalAmount} has been confirmed. Our chef is preparing your fresh meal right now, and our delivery partner Rahul will arrive at your address in 30 minutes. Thank you, and enjoy your meal!`
  };
}

module.exports = {
  sendOrderConfirmationEmail,
  getVoiceCallScript,
  generateOrderEmailHtml
};
