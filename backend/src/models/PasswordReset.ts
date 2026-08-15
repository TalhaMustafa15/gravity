import mongoose, { Schema, Document } from 'mongoose';

export interface IPasswordReset extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  email: string;
  otpHash: string;
  otpExpiresAt: Date;
  failedAttempts: number;
  verified: boolean;
  resetTokenHash?: string;
  resetTokenExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PasswordResetSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    otpHash: { type: String, required: true },
    otpExpiresAt: { type: Date, required: true },
    failedAttempts: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    resetTokenHash: { type: String, default: '' },
    resetTokenExpiresAt: { type: Date },
  },
  { timestamps: true }
);

// TTL index to automatically clean up expired records after 1 hour
PasswordResetSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3600 });

export const PasswordReset = mongoose.model<IPasswordReset>('PasswordReset', PasswordResetSchema);
