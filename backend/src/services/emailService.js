const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASSWORD || ''
  }
});

// Fallback transporter for development (logs to console)
const devTransporter = {
  sendMail: async (options) => {
    console.log('\n📧 Email Preview (Development Mode):');
    console.log('To:', options.to);
    console.log('Subject:', options.subject);
    console.log('HTML:', options.html);
    console.log('\n');
    return { id: 'dev-' + Date.now() };
  }
};

// Get active transporter based on environment
function getTransporter() {
  // Use real transporter if EMAIL_USER is configured, otherwise use dev mode
  if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    return transporter;
  }
  return devTransporter;
}

/**
 * Send email verification email
 * @param {string} email - User's email address
 * @param {string} verificationToken - Verification token
 * @param {string} userName - User's full name
 * @param {string} otp - Optional OTP code
 */
async function sendVerificationEmail(email, verificationToken, userName, otp = null) {
  const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

  console.log(`\n📧 PREPARING EMAIL TO: ${email}`);
  console.log(`   Recipient: ${userName}`);
  console.log(`   OTP Code: ${otp || 'None'}`);
  console.log(`   Verification Link: ${verificationLink}\n`);

  // Determine content based on whether OTP is provided
  let verificationContent = '';
  if (otp) {
    // Show OTP-based verification with prominent display - CODE ONLY, NO LINK BUTTON
    verificationContent = `
          <div class="message">
            <p style="font-size: 18px; font-weight: bold; color: #ff1493;">Your Verification Code:</p>
            <div style="text-align: center; margin: 30px 0;">
              <span style="display: inline-block; background: linear-gradient(135deg, #fff5f9 0%, #fff0f5 100%); padding: 25px 40px; border-radius: 12px; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #ff1493; border: 3px solid #ff69b4; box-shadow: 0 4px 15px rgba(255, 20, 147, 0.3);">
                ${otp}
              </span>
            </div>
            <p style="font-size: 15px; color: #666; margin-top: 20px;">Enter this <strong>6-digit code</strong> on the verification page to activate your account.</p>
            <p style="font-size: 13px; color: #999; margin-top: 15px;">⏱️ Code expires in 15 minutes</p>
            <p style="font-size: 12px; color: #999; margin-top: 20px; padding-top: 15px; border-top: 1px solid #eee;">Note: This is an automated message. Please do not reply.</p>
          </div>
    `;
  } else {
    // Show link-based verification (fallback)
    verificationContent = `
          <div class="message">
            <p>To complete your registration and start shopping, please verify your email address by clicking the button below:</p>
          </div>

          <center>
            <a href="${verificationLink}" class="button">Verify My Email</a>
          </center>
    `;
  }

  const emailTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
        .header { background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .greeting { color: #333; margin-bottom: 20px; }
        .message { color: #666; margin: 15px 0; }
        .button { display: inline-block; background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
        .footer { color: #999; font-size: 12px; text-align: center; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 10px 15px; border-radius: 4px; margin: 15px 0; color: #856404; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>KeruBelle Handbags</h1>
          <p>Welcome to our luxury collection</p>
        </div>
        <div class="content">
          <div class="greeting">
            <h2>Hello ${userName},</h2>
          </div>
          
          <div class="message">
            <p>Thank you for registering with KeruBelle Handbags! We're excited to have you join our community of handbag enthusiasts.</p>
          </div>

          ${verificationContent}

          <div class="warning">
            <strong>⏱️ Important:</strong> ${otp ? `This verification code will expire in 15 minutes.` : `This verification link will expire in 24 hours.`} If you don't verify your email, you won't be able to log in to your account.
          </div>

          <div class="message">
            <p>If you didn't create this account, you can safely ignore this email.</p>
          </div>

          <div class="message">
            <p>${otp ? 'Alternatively, you can also verify your account by visiting the link below:' : 'If the button above doesn\'t work, you can also copy and paste this link in your browser:'}</p>
            <p style="word-break: break-all; color: #0066cc; font-size: 12px;">${verificationLink}</p>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} KeruBelle Handbags. All rights reserved.</p>
            <p>This is an automated email. Please do not reply directly to this message.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const activeTransporter = getTransporter();

    console.log(`📤 SENDING EMAIL VIA: ${activeTransporter === devTransporter ? 'Development Mode (Console)' : 'Gmail SMTP'}`);

    const result = await activeTransporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@kerubelle.com',
      to: email,
      subject: 'Verify Your KeruBelle Handbags Email Address',
      html: emailTemplate,
      text: otp
        ? `Welcome to KeruBelle Handbags! Your 6-digit verification code is: ${otp}. This code expires in 15 minutes.`
        : `Welcome to KeruBelle Handbags! Please verify your email by visiting: ${verificationLink}`
    });

    console.log('✅ VERIFICATION EMAIL SENT SUCCESSFULLY');
    console.log(`   To: ${email}`);
    console.log(`   Subject: Verify Your KeruBelle Handbags Email Address`);
    if (otp) {
      console.log(`   OTP: ${otp} (6-digit code, expires in 15 minutes)`);
    }
    console.log(`   Message ID: ${result.messageId || 'dev-' + Date.now()}\n`);

    return result;
  } catch (error) {
    console.error('❌ EMAIL DELIVERY FAILED');
    console.error(`   To: ${email}`);
    console.error(`   Error: ${error.message}`);
    console.error(`   Stack: ${error.stack || 'N/A'}\n`);
    throw new Error(`Email sending failed: ${error.message}`);
  }
}

/**
 * Send welcome email after email verification
 * @param {string} email - User's email address
 * @param {string} userName - User's full name
 */
async function sendWelcomeEmail(email, userName) {
  const emailTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
        .header { background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .greeting { color: #333; margin-bottom: 20px; }
        .message { color: #666; margin: 15px 0; }
        .button { display: inline-block; background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
        .footer { color: #999; font-size: 12px; text-align: center; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; }
        .highlight { background: #fff3cd; padding: 15px; border-radius: 4px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✨ Welcome to KeruBelle Handbags!</h1>
        </div>
        <div class="content">
          <div class="greeting">
            <h2>Hi ${userName},</h2>
          </div>
          
          <div class="message">
            <p>Your email has been verified! Your account is now fully activated and ready to use.</p>
          </div>

          <div class="highlight">
            <p><strong>🎁 Exclusive Welcome Offer:</strong></p>
            <p>Use code <strong>WELCOME10</strong> at checkout to get 10% off your first purchase!</p>
          </div>

          <div class="message">
            <p>Start exploring our collection of premium handbags:</p>
          </div>

          <center>
            <a href="${process.env.FRONTEND_URL}?shop" class="button">Browse Handbags</a>
          </center>

          <div class="message">
            <p>Thank you for choosing KeruBelle Handbags. We're here to help if you have any questions!</p>
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} KeruBelle Handbags. All rights reserved.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const activeTransporter = getTransporter();
    await activeTransporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@kerubelle.com',
      to: email,
      subject: 'Welcome to KeruBelle Handbags! 🎉',
      html: emailTemplate,
      text: `Welcome to KeruBelle Handbags! Your account is now active. Visit ${process.env.FRONTEND_URL} to start shopping!`
    });

    console.log('✅ Welcome email sent to:', email);
  } catch (error) {
    console.error('❌ Failed to send welcome email:', error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
}

/**
 * Send password reset email with temporary password
 * @param {string} email - User's email address
 * @param {string} tempPassword - Temporary password
 * @param {string} userName - User's full name
 * @param {Date} resetExpires - Expiration time
 */
async function sendPasswordResetEmail(email, tempPassword, userName, resetExpires) {
  const expirationTime = resetExpires.toLocaleString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const emailTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Password Reset - KeruBlush</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #e91e63 0%, #f06292 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: 1px;">KeruBlush</h1>
              <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px;">Luxury Handbags & Accessories</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <!-- Greeting -->
              <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 26px; font-weight: 600;">Hello, ${userName},</h2>
              
              <!-- Message -->
              <p style="margin: 0 0 30px 0; color: #666666; font-size: 16px; line-height: 1.6;">
                We received a request to reset your password. Use the temporary password below to access your KeruBlush account:
              </p>
              
              <!-- Password Card -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 30px 0;">
                <tr>
                  <td align="center">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #fce4ec; border: 2px dashed #e91e63; border-radius: 8px; padding: 30px 40px; min-width: 280px;">
                      <tr>
                        <td align="center" style="padding-bottom: 15px;">
                          <span style="color: #e91e63; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px;">Temporary Password</span>
                        </td>
                      </tr>
                      <tr>
                        <td align="center" style="padding: 10px 0;">
                          <span style="color: #e91e63; font-size: 32px; font-weight: 700; letter-spacing: 6px; font-family: 'Courier New', monospace;">${tempPassword}</span>
                        </td>
                      </tr>
                      <tr>
                        <td align="center" style="padding-top: 15px;">
                          <p style="margin: 0; color: #e91e63; font-size: 13px; font-weight: 500;">Use this password to login and reset immediately</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
              
              <!-- Instructions -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f9fa; border-left: 4px solid #e91e63; border-radius: 4px; padding: 20px; margin: 30px 0;">
                <tr>
                  <td>
                    <h3 style="margin: 0 0 12px 0; color: #333333; font-size: 16px; font-weight: 600;">📋 Next Steps:</h3>
                    <ol style="margin: 0; padding-left: 20px; color: #666666; font-size: 14px; line-height: 1.8;">
                      <li>Go to the <strong>KeruBlush login page</strong></li>
                      <li>Enter your email and this temporary password</li>
                      <li>You'll be prompted to create a new password immediately</li>
                      <li>Choose a strong, unique password for security</li>
                    </ol>
                  </td>
                </tr>
              </table>
              
              <!-- Expiration Warning -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #fff3cd; border: 1px solid #ffc107; border-radius: 6px; padding: 20px; margin: 25px 0;">
                <tr>
                  <td>
                    <p style="margin: 0 0 10px 0; color: #856404; font-size: 14px; font-weight: 600;">
                      ⏰ Time Sensitive
                    </p>
                    <p style="margin: 0; color: #856404; font-size: 14px; line-height: 1.6;">
                      This temporary password will expire at <strong>${expirationTime}</strong> (15 minutes from now).
                    </p>
                  </td>
                </tr>
              </table>
              
              <!-- Security Alert -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffebee; border: 1px solid #ef5350; border-radius: 6px; padding: 20px; margin: 25px 0;">
                <tr>
                  <td>
                    <p style="margin: 0 0 10px 0; color: #c62828; font-size: 14px; font-weight: 600;">
                      🔒 Security Alert
                    </p>
                    <p style="margin: 0; color: #c62828; font-size: 14px; line-height: 1.6;">
                      If you did not request this password reset, please ignore this email or contact our support team immediately.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #fafafa; padding: 30px; text-align: center; border-top: 1px solid #eeeeee;">
              <p style="margin: 0 0 10px 0; color: #999999; font-size: 13px;">
                Need help? Contact us at <a href="mailto:support@kerubl.com" style="color: #e91e63; text-decoration: none;">support@kerubl.com</a>
              </p>
              <p style="margin: 0 0 10px 0; color: #999999; font-size: 12px;">
                If you did not request this password reset, please ignore this email.
              </p>
              <p style="margin: 0; color: #cccccc; font-size: 12px;">
                © 2026 KeruBlush. All rights reserved.
              </p>
            </td>
          </tr>
          
        </table>
        <!-- End Main Container -->
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  try {
    const activeTransporter = getTransporter();
    console.log(`\n📧 SENDING PASSWORD RESET EMAIL TO: ${email}`);
    console.log(`   Recipient: ${userName}`);
    console.log(`   Temporary Password: ${tempPassword}`);
    console.log(`   Expires: ${expirationTime}\n`);

    await activeTransporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'noreply@kerubelle.com',
      to: email,
      subject: 'KeruBelle Password Reset - Temporary Password Inside',
      html: emailTemplate,
      text: `Your temporary password is: ${tempPassword}. It expires at ${expirationTime}. Login and reset your password immediately.`
    });

    console.log('✅ Password reset email sent successfully');
  } catch (error) {
    console.error('❌ Failed to send password reset email:', error.message);
    throw new Error(`Email sending failed: ${error.message}`);
  }
}

/**
 * Send order confirmation email to customer
 * @param {string} email - Customer's email address
 * @param {string} customerName - Customer's full name
 * @param {string} orderId - Order ID
 * @param {Array} items - Order items
 * @param {number} total - Order total
 * @param {string} status - Order status
 */
async function sendOrderConfirmationEmail(email, customerName, orderId, items, total, status) {
  const orderItemsHtml = items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">
        <strong>${item.product_name}</strong><br>
        <small>Color: ${item.color} | Size: ${item.size}</small>
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">KES ${parseFloat(item.unit_price).toLocaleString()}</td>
    </tr>
  `).join('');

  const emailTemplate = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
    .header { background: linear-gradient(135deg, #e91e63 0%, #f06292 100%); color: white; padding: 40px 30px; text-align: center; }
    .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
    .content { padding: 40px 30px; }
    .greeting { color: #333; margin-bottom: 20px; }
    .greeting h2 { margin: 0; font-size: 24px; color: #e91e63; }
    .message { color: #666; font-size: 16px; line-height: 1.8; margin: 20px 0; }
    .order-box { background: linear-gradient(135deg, #fce4ec 0%, #fff5f9 100%); border: 2px dashed #e91e63; border-radius: 12px; padding: 25px; margin: 25px 0; }
    .order-id { font-size: 14px; color: #e91e63; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px; display: block; }
    .status-badge { display: inline-block; background: #4caf50; color: white; padding: 6px 16px; border-radius: 20px; font-size: 13px; font-weight: 600; margin-top: 10px; }
    .pickup-info { background: #e3f2fd; border-left: 4px solid #2196f3; padding: 20px; margin: 25px 0; border-radius: 4px; }
    .pickup-info h3 { margin: 0 0 10px 0; color: #1976d2; font-size: 16px; }
    .pickup-info p { margin: 5px 0; color: #424242; font-size: 14px; line-height: 1.8; }
    .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .items-table th { text-align: left; padding: 12px 10px; background: #fce4ec; color: #e91e63; font-size: 13px; text-transform: uppercase; }
    .items-table td { padding: 12px 10px; border-bottom: 1px solid #eee; font-size: 14px; }
    .total-row { background: #fce4ec; font-weight: bold; }
    .footer { background: #fafafa; padding: 30px; text-align: center; border-top: 1px solid #eee; }
    .footer p { margin: 5px 0; color: #999; font-size: 13px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🛍️ Order Confirmed!</h1>
      <p style="margin: 8px 0 0 0; opacity: 0.9; font-size: 14px;">Thank you for shopping with KeruBelle</p>
    </div>
    
    <div class="content">
      <div class="greeting">
        <h2>Hello, ${customerName},</h2>
      </div>
      
      <div class="message">
        <p>Great news! We've received your order and it's being prepared. You can pick it up from our store once it's ready.</p>
      </div>

      <div class="order-box">
        <span class="order-id">📦 Order Details</span>
        <div style="font-size: 28px; font-weight: bold; color: #e91e63; margin: 15px 0;">${orderId}</div>
        <span class="status-badge">✅ ${status}</span>
      </div>

      <div style="margin: 30px 0;">
        <h3 style="color: #333; margin-bottom: 15px;">Order Summary:</h3>
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${orderItemsHtml}
          </tbody>
        </table>
      </div>

      <div class="pickup-info">
        <h3> Pickup Location</h3>
        <p><strong>KeruBlush Stores</strong></p>
        <p>Eld Room 34, Opposite Huduma Center</p>
        <p style="margin-top: 15px;"><strong>Opening Hours:</strong><br>Monday - Friday: 8:00 AM - 6:00 PM<br>Saturday: Closed</p>
        <p style="margin-top: 15px; font-size: 13px; color: #666;">Please bring your order confirmation and a valid ID when picking up your items.</p>
      </div>

      <div style="background: #fff3cd; border: 1px solid #ffc107; padding: 20px; margin: 25px 0; border-radius: 6px;">
        <p style="margin: 0; color: #856404; font-size: 14px;">
          <strong>ℹ️ What's Next?</strong><br>
          We'll notify you when your order is ready for pickup. This usually takes 1-2 business days.
        </p>
      </div>
    </div>
    
    <div class="footer">
      <p>&copy; 2026 KeruBelle. All rights reserved.</p>
      <p>Questions? Contact us at kerubelle@gmail.com</p>
      <p style="margin-top: 10px; font-size: 12px;">This is an automated confirmation. Please do not reply.</p>
    </div>
  </div>
</body>
</html>
  `;

  try {
    console.log(`\n📧 SENDING ORDER CONFIRMATION TO: ${email}`);
    console.log(`   Customer: ${customerName}`);
    console.log(`   Order ID: ${orderId}`);
    console.log(`   Total Items: ${items.length}`);

    const mailOptions = {
      from: `"KeruBlush Orders" <${process.env.EMAIL_USER || 'noreply@kerubl.com'}>`,
      to: email,
      subject: `✅ Order Confirmed! Your KeruBlush Order ${orderId} is Being Prepared`,
      html: emailTemplate
    };

    const result = await getTransporter().sendMail(mailOptions);
    console.log(`   ✅ Email sent successfully! Message ID: ${result.messageId}`);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending order confirmation email:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * Send new order notification to admin
 */
async function sendNewOrderNotificationToAdmin(
  adminEmail, customerName, customerEmail, customerPhone,
  address, paymentMethod, orderId, total, discount, delivery, items
) {
  const orderDate = new Date().toLocaleDateString('en-KE', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  });

  const subtotal = total - delivery + discount;

  const orderItemsHtml = items.map((item, idx) => `
    <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#fafafa'};">
      <td style="padding: 14px 16px; border-bottom: 1px solid #f0f0f0;">
        <div style="font-weight: 600; color: #2d2d2d; font-size: 14px;">${item.product_name || 'Unknown Product'}</div>
        <div style="margin-top: 4px; font-size: 12px; color: #888;">
          ${item.color ? `<span style="background: #fce4ec; color: #c2185b; padding: 2px 8px; border-radius: 10px; margin-right: 4px;">🎨 ${item.color}</span>` : ''}
          ${item.size ? `<span style="background: #e3f2fd; color: #1565c0; padding: 2px 8px; border-radius: 10px;">📐 ${item.size}</span>` : ''}
        </div>
      </td>
      <td style="padding: 14px 16px; border-bottom: 1px solid #f0f0f0; text-align: center; font-weight: 600; color: #555;">${item.quantity}</td>
      <td style="padding: 14px 16px; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: 600; color: #333;">KES ${parseFloat(item.unit_price).toLocaleString()}</td>
      <td style="padding: 14px 16px; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: 700; color: #e65100;">KES ${(parseFloat(item.unit_price) * item.quantity).toLocaleString()}</td>
    </tr>
  `).join('');

  const adminDashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/admin/orders`;

  const emailTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Order - KeruBelle Admin</title>
</head>
<body style="margin:0; padding:0; background-color:#f0f2f5; font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0f2f5; padding:40px 20px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;">

        <!-- TOP BADGE -->
        <tr><td align="center" style="padding-bottom:16px;">
          <span style="display:inline-block; background:#ff6b35; color:#fff; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:2px; padding:6px 20px; border-radius:20px;">🔔 Admin Order Notification</span>
        </td></tr>

        <!-- MAIN CARD -->
        <tr><td style="background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- HEADER -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="background:linear-gradient(135deg,#ff6b35 0%,#f7931e 60%,#ffc107 100%); padding:36px 32px; text-align:center;">
              <div style="font-size:40px; margin-bottom:8px;">🛒</div>
              <h1 style="margin:0; color:#fff; font-size:26px; font-weight:700; letter-spacing:0.5px;">New Order Received!</h1>
              <p style="margin:10px 0 0 0; color:rgba(255,255,255,0.88); font-size:14px;">Action required — review and prepare this order</p>
            </td></tr>
          </table>

          <!-- ORDER ID HIGHLIGHT + DATE -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:28px 32px 0 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:linear-gradient(135deg,#fff3e0,#ffe0b2); border:2px solid #ff6b35; border-radius:12px; padding:24px;">
                <tr>
                  <td>
                    <div style="font-size:11px; font-weight:700; color:#bf360c; text-transform:uppercase; letter-spacing:2px; margin-bottom:8px;">📦 Order ID</div>
                    <div style="font-size:30px; font-weight:800; color:#e65100; font-family:'Courier New',monospace; letter-spacing:2px;">${orderId}</div>
                  </td>
                  <td align="right">
                    <div style="font-size:11px; color:#bf360c; font-weight:600; text-transform:uppercase; letter-spacing:1px;">Placed On</div>
                    <div style="font-size:13px; font-weight:600; color:#e65100; margin-top:4px;">${orderDate}</div>
                  </td>
                </tr>
              </table>
            </td></tr>
          </table>

          <!-- CUSTOMER DETAILS -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:24px 32px 0 32px;">
              <div style="font-size:13px; font-weight:700; color:#555; text-transform:uppercase; letter-spacing:1px; margin-bottom:14px;">👤 Customer Details</div>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f8f9ff; border:1px solid #e0e4ff; border-radius:10px; overflow:hidden;">
                <tr>
                  <td style="padding:16px 20px; border-bottom:1px solid #eef0ff; width:35%;">
                    <div style="font-size:11px; color:#9e9e9e; text-transform:uppercase; letter-spacing:1px;">Full Name</div>
                    <div style="font-size:14px; font-weight:600; color:#333; margin-top:4px;">${customerName}</div>
                  </td>
                  <td style="padding:16px 20px; border-bottom:1px solid #eef0ff;">
                    <div style="font-size:11px; color:#9e9e9e; text-transform:uppercase; letter-spacing:1px;">Email Address</div>
                    <div style="font-size:14px; font-weight:600; color:#1565c0; margin-top:4px;"><a href="mailto:${customerEmail}" style="color:#1565c0; text-decoration:none;">${customerEmail}</a></div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;">
                    <div style="font-size:11px; color:#9e9e9e; text-transform:uppercase; letter-spacing:1px;">Phone Number</div>
                    <div style="font-size:14px; font-weight:600; color:#333; margin-top:4px;">${customerPhone || '<span style="color:#bbb;">Not provided</span>'}</div>
                  </td>
                  <td style="padding:16px 20px;">
                    <div style="font-size:11px; color:#9e9e9e; text-transform:uppercase; letter-spacing:1px;">Payment Method</div>
                    <div style="margin-top:6px;">
                      <span style="display:inline-block; background:${paymentMethod === 'M-Pesa' ? '#e8f5e9' : '#e3f2fd'}; color:${paymentMethod === 'M-Pesa' ? '#2e7d32' : '#1565c0'}; font-size:13px; font-weight:700; padding:4px 12px; border-radius:20px;">
                        ${paymentMethod === 'M-Pesa' ? '📱 M-Pesa' : paymentMethod === 'Card' ? '💳 Credit Card' : (paymentMethod || 'Unknown')}
                      </span>
                    </div>
                  </td>
                </tr>
              </table>
            </td></tr>
          </table>

          <!-- DELIVERY ADDRESS -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:20px 32px 0 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#e8f5e9; border-left:4px solid #43a047; border-radius:8px; padding:18px 20px;">
                <tr><td>
                  <div style="font-size:11px; font-weight:700; color:#2e7d32; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px;">📍 Delivery / Pickup Address</div>
                  <div style="font-size:14px; color:#333; line-height:1.7;">${address || 'Not specified — customer will collect in store.'}</div>
                </td></tr>
              </table>
            </td></tr>
          </table>

          <!-- ORDER ITEMS TABLE -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:24px 32px 0 32px;">
              <div style="font-size:13px; font-weight:700; color:#555; text-transform:uppercase; letter-spacing:1px; margin-bottom:14px;">🛍️ Ordered Items (${items.length} item${items.length !== 1 ? 's' : ''})</div>
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #f0f0f0; border-radius:10px; overflow:hidden;">
                <thead>
                  <tr style="background:linear-gradient(135deg,#fff3e0,#ffe0b2);">
                    <th style="padding:12px 16px; text-align:left; font-size:11px; font-weight:700; color:#e65100; text-transform:uppercase; letter-spacing:1px;">Product</th>
                    <th style="padding:12px 16px; text-align:center; font-size:11px; font-weight:700; color:#e65100; text-transform:uppercase; letter-spacing:1px;">Qty</th>
                    <th style="padding:12px 16px; text-align:right; font-size:11px; font-weight:700; color:#e65100; text-transform:uppercase; letter-spacing:1px;">Unit Price</th>
                    <th style="padding:12px 16px; text-align:right; font-size:11px; font-weight:700; color:#e65100; text-transform:uppercase; letter-spacing:1px;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${orderItemsHtml}
                </tbody>
              </table>
            </td></tr>
          </table>

          <!-- ORDER TOTALS -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:20px 32px 0 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fafafa; border:1px solid #eee; border-radius:10px; padding:20px;">
                <tr>
                  <td style="padding:6px 0;"><span style="font-size:14px; color:#666;">Subtotal</span></td>
                  <td style="padding:6px 0; text-align:right;"><span style="font-size:14px; color:#333; font-weight:600;">KES ${subtotal.toLocaleString()}</span></td>
                </tr>
                ${discount > 0 ? `<tr>
                  <td style="padding:6px 0;"><span style="font-size:14px; color:#4caf50;">🏷️ Discount Applied</span></td>
                  <td style="padding:6px 0; text-align:right;"><span style="font-size:14px; color:#4caf50; font-weight:600;">- KES ${discount.toLocaleString()}</span></td>
                </tr>` : ''}
                <tr>
                  <td style="padding:6px 0;"><span style="font-size:14px; color:#666;">Delivery Fee</span></td>
                  <td style="padding:6px 0; text-align:right;"><span style="font-size:14px; color:#333; font-weight:600;">${delivery > 0 ? `KES ${delivery.toLocaleString()}` : '<span style="color:#4caf50;">Free</span>'}</span></td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top:14px; border-top:2px solid #eee;"></td>
                </tr>
                <tr>
                  <td><span style="font-size:16px; font-weight:700; color:#333;">Order Total</span></td>
                  <td align="right"><span style="font-size:22px; font-weight:800; color:#e65100;">KES ${total.toLocaleString()}</span></td>
                </tr>
              </table>
            </td></tr>
          </table>

          <!-- ACTION REQUIRED -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:20px 32px 0 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffebee; border-left:4px solid #ef5350; border-radius:8px; padding:18px 20px;">
                <tr><td>
                  <div style="font-size:13px; font-weight:700; color:#c62828; text-transform:uppercase; letter-spacing:1px; margin-bottom:10px;">📋 Action Required</div>
                  <ol style="margin:0; padding-left:20px; color:#c62828; font-size:13px; line-height:2.2;">
                    <li><strong>Review</strong> the items and confirm stock availability</li>
                    <li><strong>Contact</strong> customer at <a href="tel:${customerPhone}" style="color:#c62828;">${customerPhone || customerEmail}</a> if needed</li>
                    <li><strong>Prepare</strong> order for pickup or arrange delivery</li>
                    <li><strong>Update</strong> order status to "Processing" in the dashboard</li>
                  </ol>
                </td></tr>
              </table>
            </td></tr>
          </table>

          <!-- CTA BUTTON -->
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:28px 32px;" align="center">
              <a href="${adminDashboardUrl}" style="display:inline-block; background:linear-gradient(135deg,#ff6b35,#f7931e); color:#ffffff; font-size:15px; font-weight:700; text-decoration:none; padding:16px 40px; border-radius:50px; letter-spacing:0.5px; box-shadow:0 4px 15px rgba(255,107,53,0.4);">
                Open Admin Dashboard →
              </a>
            </td></tr>
          </table>

        </td></tr>
        <!-- END MAIN CARD -->

        <!-- FOOTER -->
        <tr><td style="padding:20px 0; text-align:center;">
          <p style="margin:0 0 6px 0; color:#aaa; font-size:12px;">© ${new Date().getFullYear()} KeruBelle Admin System. This is an automated notification.</p>
          <p style="margin:0; color:#ccc; font-size:11px;">Do not reply to this email — manage orders from your admin dashboard.</p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
  `;

  try {
    console.log(`\n📧 SENDING NEW ORDER NOTIFICATION TO ADMIN: ${adminEmail}`);
    console.log(`   Customer: ${customerName} (${customerEmail})`);
    console.log(`   Phone: ${customerPhone || 'N/A'}`);
    console.log(`   Order ID: ${orderId}`);
    console.log(`   Payment: ${paymentMethod}`);
    console.log(`   Total: KES ${total}`);

    const mailOptions = {
      from: `"KeruBelle Orders" <${process.env.EMAIL_USER || 'noreply@kerubl.com'}>`,
      to: adminEmail,
      subject: `🔔 NEW ORDER #${orderId} — ${customerName} — KES ${total.toLocaleString()} — Action Required`,
      html: emailTemplate
    };

    const result = await getTransporter().sendMail(mailOptions);
    console.log(`   ✅ Admin notification sent! Message ID: ${result.messageId}`);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('❌ Error sending admin notification:', error.message);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendVerificationEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendNewOrderNotificationToAdmin
};