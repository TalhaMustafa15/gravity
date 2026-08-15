import { IUser } from '../models/User';

export const calculateStreakUpdate = (user: IUser): { newStreak: number; newLastActiveDate: string } => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  if (!user.lastActiveDate) {
    return { newStreak: 1, newLastActiveDate: today };
  }

  if (user.lastActiveDate === today) {
    return { newStreak: user.streak || 1, newLastActiveDate: today };
  }

  const lastDate = new Date(user.lastActiveDate);
  const currentDate = new Date(today);
  const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Consecutive day
    return { newStreak: (user.streak || 0) + 1, newLastActiveDate: today };
  } else {
    // Streak broken
    return { newStreak: 1, newLastActiveDate: today };
  }
};
