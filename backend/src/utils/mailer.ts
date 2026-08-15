import nodemailer from 'nodemailer';

let testAccountTransporter: nodemailer.Transporter | null = null;

export const sendResetEmail = async (toEmail: string, otpCode: string): Promise<boolean> => {
  try {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
    const smtpUser = process.env.SMTP_USER;
    const smtpPassword = process.env.SMTP_PASSWORD;
    const smtpFrom = process.env.SMTP_FROM || 'CodeQuiz Pro <no-reply@codequiz.pro>';

    let transporter: nodemailer.Transporter;

    if (smtpHost && smtpUser && smtpPassword) {
      // Use production/custom SMTP credentials
      transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPassword,
        },
      });
      console.log(`[Mailer] Using configured SMTP server (${smtpHost}:${smtpPort})`);
    } else {
      // Fallback: Create Ethereal test account if not already created
      if (!testAccountTransporter) {
        const testAccount = await nodemailer.createTestAccount();
        testAccountTransporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        console.log(`[Mailer] Created Ethereal test account: ${testAccount.user}`);
      }
      transporter = testAccountTransporter;
    }

    const info = await transporter.sendMail({
      from: smtpFrom,
      to: toEmail,
      subject: 'CodeQuiz Pro - Password Reset Verification Code',
      text: `Your CodeQuiz Pro password reset verification code is:\n\n${otpCode}\n\nThis code will expire in 10 minutes.\n\nIf you did not request a password reset, please ignore this email.`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0b0d17; color: #ffffff; padding: 30px; borderRadius: 12px; max-width: 500px; margin: 0 auto;">
          <h2 style="color: #8b5cf6; margin-top: 0;">CodeQuiz Pro</h2>
          <h3 style="color: #ffffff;">Password Reset Request</h3>
          <p style="color: #94a3b8; font-size: 14px;">Use the 6-digit verification code below to reset your CodeQuiz Pro password:</p>
          <div style="background-color: #13162b; border: 1px solid #7c3aed; font-size: 32px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 20px; color: #a78bfa; border-radius: 12px; margin: 20px 0;">
            ${otpCode}
          </div>
          <p style="color: #64748b; font-size: 12px;">This verification code will expire in 10 minutes.</p>
          <p style="color: #64748b; font-size: 12px; margin-bottom: 0;">If you did not request this password reset, please ignore this email.</p>
        </div>
      `,
    });

    console.log(`==================================================`);
    console.log(`  [Email Delivered] Password Reset OTP sent to ${toEmail}`);
    console.log(`  OTP CODE: ${otpCode}`);
    if (!smtpHost && nodemailer.getTestMessageUrl(info)) {
      console.log(`  Preview Ethereal Mail URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
    console.log(`==================================================`);

    return true;
  } catch (error) {
    console.error('[Mailer] Error sending reset email:', error);
    // Still log OTP locally so dev mode testing never breaks
    console.log(`  [DEV FALLBACK] OTP CODE for ${toEmail}: ${otpCode}`);
    return false;
  }
};
