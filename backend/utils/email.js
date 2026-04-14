const nodemailer = require('nodemailer');

// Create transporter — lazy so it only connects when first email is sent
let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false, // TLS
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  return transporter;
}

// ─── Order confirmation email ─────────────────────────────────────────────────
async function sendOrderConfirmation(order, recipientEmail) {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_gmail@gmail.com') {
    console.log('📧 Email not configured — skipping order confirmation email');
    return;
  }

  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #F0E8DC;">
        <div style="font-family:'Georgia',serif;font-size:15px;color:#2C2416;">${item.name}</div>
        ${item.variant ? `<div style="font-size:12px;color:#8B7355;margin-top:2px;">${item.variant}</div>` : ''}
      </td>
      <td style="padding:10px 0;border-bottom:1px solid #F0E8DC;text-align:center;color:#5C4A38;font-size:14px;">×${item.quantity}</td>
      <td style="padding:10px 0;border-bottom:1px solid #F0E8DC;text-align:right;font-family:'Georgia',serif;color:#2C2416;font-size:15px;">
        EGP ${(item.price * item.quantity).toLocaleString()}
      </td>
    </tr>
  `).join('');

  const paymentLabel = order.paymentMethod === 'cod' ? '🚚 Cash on Delivery' : '💳 Instapay';
  const shipping = order.shippingAddress;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF7F2;font-family:'Jost','Helvetica Neue',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F2;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:#2C2416;padding:40px;text-align:center;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:4px;color:#C9A96E;text-transform:uppercase;">Order Confirmed</p>
            <h1 style="margin:0;font-family:'Georgia',serif;font-size:32px;font-weight:400;color:#FAF7F2;letter-spacing:3px;">LUMIÈRE</h1>
            <p style="margin:8px 0 0;font-size:11px;letter-spacing:2px;color:#A09080;text-transform:uppercase;">Candles & Concrete</p>
          </td>
        </tr>

        <!-- Gold bar -->
        <tr><td style="height:3px;background:linear-gradient(90deg,#C9A96E,#E8D5B0,#C9A96E);"></td></tr>

        <!-- Thank you message -->
        <tr>
          <td style="background:#FDF9F5;padding:40px;text-align:center;border-bottom:1px solid #E8DDD0;">
            <h2 style="margin:0 0 12px;font-family:'Georgia',serif;font-size:24px;font-weight:400;color:#2C2416;">
              Thank you, ${shipping.name.split(' ')[0]}
            </h2>
            <p style="margin:0;font-size:14px;color:#5C4A38;line-height:1.7;">
              Your order has been received and is being prepared with care.<br>
              We'll send you an update when it ships.
            </p>
          </td>
        </tr>

        <!-- Order number -->
        <tr>
          <td style="background:#F0E8DC;padding:20px 40px;text-align:center;">
            <p style="margin:0;font-size:11px;letter-spacing:2px;color:#8B7355;text-transform:uppercase;">Order Number</p>
            <p style="margin:6px 0 0;font-family:'Georgia',serif;font-size:22px;color:#2C2416;letter-spacing:1px;">${order.orderNumber}</p>
          </td>
        </tr>

        <!-- Order items -->
        <tr>
          <td style="background:#FDF9F5;padding:32px 40px;">
            <p style="margin:0 0 20px;font-size:11px;letter-spacing:2px;color:#8B7355;text-transform:uppercase;">Your Items</p>
            <table width="100%" cellpadding="0" cellspacing="0">
              ${itemsHtml}
              <!-- Subtotal -->
              <tr>
                <td colspan="2" style="padding:14px 0 4px;font-size:13px;color:#8B7355;">Subtotal</td>
                <td style="padding:14px 0 4px;text-align:right;font-size:13px;color:#5C4A38;">EGP ${order.subtotal?.toLocaleString()}</td>
              </tr>
              ${order.discount > 0 ? `
              <tr>
                <td colspan="2" style="padding:4px 0;font-size:13px;color:#9BAE9B;">Discount${order.discountCode ? ` (${order.discountCode})` : ''}</td>
                <td style="padding:4px 0;text-align:right;font-size:13px;color:#9BAE9B;">−EGP ${order.discount?.toLocaleString()}</td>
              </tr>` : ''}
              <tr>
                <td colspan="2" style="padding:4px 0;font-size:13px;color:#8B7355;">Shipping</td>
                <td style="padding:4px 0;text-align:right;font-size:13px;color:${order.shippingCost === 0 ? '#9BAE9B' : '#5C4A38'};">
                  ${order.shippingCost === 0 ? 'FREE' : `EGP ${order.shippingCost}`}
                </td>
              </tr>
              <tr>
                <td colspan="3" style="padding:12px 0 0;border-top:2px solid #E8DDD0;"></td>
              </tr>
              <tr>
                <td colspan="2" style="padding:4px 0;font-family:'Georgia',serif;font-size:17px;color:#2C2416;font-weight:bold;">Total</td>
                <td style="padding:4px 0;text-align:right;font-family:'Georgia',serif;font-size:18px;color:#2C2416;">EGP ${order.total?.toLocaleString()}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Delivery + Payment -->
        <tr>
          <td style="padding:0 40px 32px;background:#FDF9F5;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td width="48%" style="background:#F0E8DC;padding:20px;vertical-align:top;">
                  <p style="margin:0 0 8px;font-size:10px;letter-spacing:2px;color:#8B7355;text-transform:uppercase;">Delivering To</p>
                  <p style="margin:0;font-size:13px;color:#2C2416;line-height:1.7;">
                    ${shipping.name}<br>
                    ${shipping.phone}<br>
                    ${shipping.street}<br>
                    ${shipping.city}${shipping.state ? ', ' + shipping.state : ''}, Egypt
                  </p>
                </td>
                <td width="4%"></td>
                <td width="48%" style="background:#F0E8DC;padding:20px;vertical-align:top;">
                  <p style="margin:0 0 8px;font-size:10px;letter-spacing:2px;color:#8B7355;text-transform:uppercase;">Payment</p>
                  <p style="margin:0;font-size:13px;color:#2C2416;line-height:1.7;">${paymentLabel}</p>
                  <p style="margin:12px 0 0;font-size:10px;letter-spacing:2px;color:#8B7355;text-transform:uppercase;">Estimated Delivery</p>
                  <p style="margin:4px 0 0;font-size:13px;color:#2C2416;">2–3 business days</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Promo code thank you -->
        <tr>
          <td style="background:#2C2416;padding:28px 40px;text-align:center;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;color:#C9A96E;text-transform:uppercase;">A gift for your next order</p>
            <p style="margin:0 0 10px;font-family:'Georgia',serif;font-size:18px;color:#FAF7F2;">10% off your next purchase</p>
            <div style="display:inline-block;background:#3A2E22;border:1px solid #4A3728;padding:8px 20px;">
              <span style="font-size:16px;letter-spacing:4px;color:#C9A96E;font-weight:600;">LUMIERE10</span>
            </div>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#FAF7F2;padding:24px 40px;text-align:center;border-top:1px solid #E8DDD0;">
            <p style="margin:0;font-size:12px;color:#8B7355;line-height:1.7;">
              Questions? Email us at <a href="mailto:hello@lumiere.store" style="color:#4A3728;">hello@lumiere.store</a><br>
              <a href="#" style="color:#C4B5A5;text-decoration:none;font-size:11px;">Unsubscribe</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || 'Lumière <noreply@lumiere.store>',
      to: recipientEmail,
      subject: `Order Confirmed — ${order.orderNumber} | Lumière`,
      html,
      text: `Your Lumière order ${order.orderNumber} has been confirmed. Total: EGP ${order.total}. We'll be in touch when it ships.`,
    });
    console.log(`📧 Order confirmation sent to ${recipientEmail}`);
  } catch (err) {
    // Non-fatal — log but don't crash the order
    console.error('📧 Failed to send order confirmation email:', err.message);
  }
}

// ─── Password reset email ──────────────────────────────────────────────────────
async function sendPasswordReset(user, resetUrl) {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_gmail@gmail.com') {
    console.log('📧 Email not configured — skipping password reset email');
    return;
  }

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF7F2;font-family:'Jost','Helvetica Neue',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F2;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:#2C2416;padding:40px;text-align:center;">
            <p style="margin:0 0 6px;font-size:11px;letter-spacing:4px;color:#C9A96E;text-transform:uppercase;">Password Reset</p>
            <h1 style="margin:0;font-family:'Georgia',serif;font-size:32px;font-weight:400;color:#FAF7F2;letter-spacing:3px;">LUMIÈRE</h1>
            <p style="margin:8px 0 0;font-size:11px;letter-spacing:2px;color:#A09080;text-transform:uppercase;">Candles & Concrete</p>
          </td>
        </tr>

        <!-- Gold bar -->
        <tr><td style="height:3px;background:linear-gradient(90deg,#C9A96E,#E8D5B0,#C9A96E);"></td></tr>

        <!-- Body -->
        <tr>
          <td style="background:#FDF9F5;padding:48px 40px;text-align:center;">
            <h2 style="margin:0 0 16px;font-family:'Georgia',serif;font-size:24px;font-weight:400;color:#2C2416;">
              Reset your password
            </h2>
            <p style="margin:0 0 32px;font-size:14px;color:#5C4A38;line-height:1.7;max-width:380px;margin-left:auto;margin-right:auto;">
              Hi ${user.name.split(' ')[0]}, we received a request to reset your Lumière password.
              Click the button below — this link expires in <strong>1 hour</strong>.
            </p>
            <a href="${resetUrl}"
              style="display:inline-block;padding:14px 36px;background:#4A3728;color:#FAF7F2;text-decoration:none;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;font-family:'Jost',sans-serif;font-weight:500;">
              Reset Password
            </a>
            <p style="margin:28px 0 0;font-size:12px;color:#C4B5A5;line-height:1.6;">
              If you didn't request this, you can safely ignore this email.<br>
              Your password will not change.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#FAF7F2;padding:24px 40px;text-align:center;border-top:1px solid #E8DDD0;">
            <p style="margin:0;font-size:12px;color:#8B7355;line-height:1.7;">
              Questions? Email us at <a href="mailto:hello@lumiere.store" style="color:#4A3728;">hello@lumiere.store</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  try {
    await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || 'Lumière <noreply@lumiere.store>',
      to: user.email,
      subject: 'Reset your Lumière password',
      html,
      text: `Hi ${user.name}, reset your Lumière password here: ${resetUrl}  This link expires in 1 hour.`,
    });
    console.log(`📧 Password reset email sent to ${user.email}`);
  } catch (err) {
    console.error('📧 Failed to send password reset email:', err.message);
    throw err; // re-throw so the route can handle it
  }
}

module.exports = { sendOrderConfirmation, sendPasswordReset };
