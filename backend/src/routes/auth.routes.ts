import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { User } from '../models/User';
import { PasswordReset } from '../models/PasswordReset';
import { sendResetEmail } from '../utils/mailer';
import { generateToken, requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Default role is 'user'. Admin role cannot be self-assigned.
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'user',
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(name)}`,
      status: 'active',
      streak: 0,
      lastLogin: new Date(),
    });

    const token = generateToken(user._id.toString(), user.role);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        status: user.status,
        streak: user.streak,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.status === 'deactivated') {
      return res.status(403).json({ error: 'Your account has been deactivated. Please contact support.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id.toString(), user.role);

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        status: user.status,
        streak: user.streak,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const user = req.user!;
  return res.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      status: user.status,
      streak: user.streak,
      createdAt: user.createdAt,
    },
  });
});

// PUT /api/auth/profile
router.put('/profile', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = req.user!;
    const { name, avatar } = req.body;

    if (name) user.name = name;
    if (avatar) user.avatar = avatar;

    await user.save();

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        status: user.status,
        streak: user.streak,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    // Account enumeration prevention: Generic response even if user is not found
    const genericResponse = {
      message: 'If an account exists for this email, a verification code has been sent.',
    };

    if (!user || user.status === 'deactivated') {
      return res.json(genericResponse);
    }

    // Invalidate any previous pending password resets for this user
    await PasswordReset.deleteMany({ user: user._id });

    // Cryptographically generate 6-digit OTP
    const otpCode = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otpCode, 10);
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await PasswordReset.create({
      user: user._id,
      email: normalizedEmail,
      otpHash,
      otpExpiresAt,
      failedAttempts: 0,
      verified: false,
    });

    // Send email via Nodemailer
    const emailSent = await sendResetEmail(normalizedEmail, otpCode);

    const isSmtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

    return res.json({
      message: 'If an account exists for this email, a verification code has been sent.',
      devOtpCode: isSmtpConfigured ? undefined : otpCode,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/verify-reset-code
router.post('/verify-reset-code', async (req, res, next) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ error: 'Email and verification code are required.' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const resetRecord = await PasswordReset.findOne({ email: normalizedEmail, verified: false }).sort({ createdAt: -1 });

    if (!resetRecord) {
      return res.status(400).json({ error: 'No active password reset request found for this email. Please request a new code.' });
    }

    // Check failed attempts limit
    if (resetRecord.failedAttempts >= 5) {
      await PasswordReset.deleteOne({ _id: resetRecord._id });
      return res.status(429).json({ error: 'Too many verification attempts. Please request a new code.' });
    }

    // Check expiration
    if (new Date() > resetRecord.otpExpiresAt) {
      await PasswordReset.deleteOne({ _id: resetRecord._id });
      return res.status(400).json({ error: 'This verification code has expired. Please request a new code.' });
    }

    // Verify submitted OTP against stored hash
    const isMatch = await bcrypt.compare(code.trim(), resetRecord.otpHash);

    if (!isMatch) {
      resetRecord.failedAttempts += 1;
      await resetRecord.save();
      return res.status(400).json({ error: 'Invalid verification code.' });
    }

    // Valid OTP! Create single-use short-lived reset token
    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(rawResetToken).digest('hex');
    const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    resetRecord.verified = true;
    resetRecord.resetTokenHash = resetTokenHash;
    resetRecord.resetTokenExpiresAt = resetTokenExpiresAt;
    await resetRecord.save();

    return res.json({
      success: true,
      resetToken: rawResetToken,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({ error: 'Reset token and new password are required.' });
    }

    // Password strength check
    // Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_-])[A-Za-z\d@$!%*?&#^()_-]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.',
      });
    }

    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const resetRecord = await PasswordReset.findOne({
      resetTokenHash,
      verified: true,
      resetTokenExpiresAt: { $gt: new Date() },
    });

    if (!resetRecord) {
      return res.status(400).json({ error: 'This password reset session has expired or is invalid. Please start again.' });
    }

    const user = await User.findById(resetRecord.user);
    if (!user || user.status === 'deactivated') {
      return res.status(400).json({ error: 'User account is invalid or deactivated.' });
    }

    // Hash new password using bcrypt
    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    await user.save();

    // Invalidate reset token and delete reset record so it cannot be reused
    await PasswordReset.deleteMany({ user: user._id });

    return res.json({
      message: 'Password reset successfully. Please login with your new password.',
    });
  } catch (error) {
    next(error);
  }
});

export default router;

