import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: 'user' | 'admin';
  avatar: string;
  status: 'active' | 'deactivated';
  streak: number;
  lastActiveDate?: string; // YYYY-MM-DD
  lastLogin: Date;
  comparePassword(password: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    avatar: { type: String, default: '' },
    status: { type: String, enum: ['active', 'deactivated'], default: 'active' },
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: '' },
    lastLogin: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcrypt.compare(password, this.passwordHash);
};

// Return sanitized object without password hash
UserSchema.set('toJSON', {
  transform: function (_doc, ret) {
    delete (ret as any).passwordHash;
    delete (ret as any).__v;
    return ret;
  },
});


export const User = mongoose.model<IUser>('User', UserSchema);
