import { Router, Response } from 'express';
import { User } from '../models/User';
import { Question } from '../models/Question';
import { QuizAttempt } from '../models/QuizAttempt';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// Protect ALL admin routes with requireAuth & requireAdmin
router.use(requireAuth, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (_req: AuthRequest, res: Response, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const totalQuestions = await Question.countDocuments();
    const activeQuestions = await Question.countDocuments({ active: true });
    const totalQuizzes = await QuizAttempt.countDocuments({ completed: true });

    const attempts = await QuizAttempt.find({ completed: true });
    let totalScoreSum = 0;
    const langCounts: Record<string, number> = {};

    attempts.forEach((a) => {
      totalScoreSum += a.percentage;
      langCounts[a.language] = (langCounts[a.language] || 0) + 1;
    });

    const averageScore = totalQuizzes > 0 ? Math.round(totalScoreSum / totalQuizzes) : 0;

    let mostPopularLanguage = 'JavaScript';
    let maxLangCount = 0;
    Object.entries(langCounts).forEach(([lang, count]) => {
      if (count > maxLangCount) {
        maxLangCount = count;
        mostPopularLanguage = lang;
      }
    });

    return res.json({
      totalUsers,
      activeUsers,
      totalQuestions,
      activeQuestions,
      totalQuizzes,
      averageScore,
      mostPopularLanguage,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users
router.get('/users', async (_req: AuthRequest, res: Response, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    // Aggregate stats per user
    const userStatsList = await Promise.all(
      users.map(async (u) => {
        const userAttempts = await QuizAttempt.find({ user: u._id, completed: true });
        const totalQuizzes = userAttempts.length;
        const totalScore = userAttempts.reduce((acc, curr) => acc + curr.percentage, 0);
        const averageScore = totalQuizzes > 0 ? Math.round(totalScore / totalQuizzes) : 0;

        return {
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          avatar: u.avatar,
          status: u.status,
          streak: u.streak || 0,
          lastLogin: u.lastLogin,
          createdAt: u.createdAt,
          totalQuizzes,
          averageScore,
        };
      })
    );

    return res.json({ users: userStatsList, total: userStatsList.length });
  } catch (error) {
    next(error);
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const attempts = await QuizAttempt.find({ user: user._id, completed: true }).sort({ completedAt: -1 });

    const totalQuizzes = attempts.length;
    let totalScoreSum = 0;
    let maxScore = 0;
    let totalQuestions = 0;
    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unanswered = 0;

    const langStatsMap: Record<string, { count: number; totalPct: number }> = {};
    const diffStatsMap: Record<string, { count: number; totalPct: number }> = {};

    attempts.forEach((a) => {
      totalScoreSum += a.percentage;
      if (a.percentage > maxScore) maxScore = a.percentage;

      totalQuestions += a.questionCount;
      correctAnswers += a.correct;
      incorrectAnswers += a.incorrect;
      unanswered += a.unanswered;

      // Lang
      if (!langStatsMap[a.language]) langStatsMap[a.language] = { count: 0, totalPct: 0 };
      langStatsMap[a.language].count += 1;
      langStatsMap[a.language].totalPct += a.percentage;

      // Diff
      if (!diffStatsMap[a.difficulty]) diffStatsMap[a.difficulty] = { count: 0, totalPct: 0 };
      diffStatsMap[a.difficulty].count += 1;
      diffStatsMap[a.difficulty].totalPct += a.percentage;
    });

    const averageScore = totalQuizzes > 0 ? Math.round(totalScoreSum / totalQuizzes) : 0;

    const languagePerformance = Object.entries(langStatsMap).map(([language, stats]) => ({
      language,
      totalQuizzes: stats.count,
      averageScore: Math.round(stats.totalPct / stats.count),
    }));

    const difficultyPerformance = Object.entries(diffStatsMap).map(([difficulty, stats]) => ({
      difficulty,
      totalQuizzes: stats.count,
      averageScore: Math.round(stats.totalPct / stats.count),
    }));

    const quizHistory = attempts.map((a) => ({
      quizId: a._id,
      language: a.language,
      difficulty: a.difficulty,
      score: a.score,
      totalQuestions: a.questionCount,
      percentage: a.percentage,
      timeTaken: a.timeTaken,
      completedAt: a.completedAt,
    }));

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        status: user.status,
        streak: user.streak,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
      stats: {
        totalQuizzes,
        averageScore,
        bestScore: maxScore,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        unanswered,
      },
      languagePerformance,
      difficultyPerformance,
      quizHistory,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/admin/users/:id/status
router.put('/users/:id/status', async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'deactivated'].includes(status)) {
      return res.status(400).json({ error: 'Status must be active or deactivated.' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    user.status = status;
    await user.save();

    return res.json({ id: user._id, status: user.status });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;

    if (req.user!._id.toString() === id) {
      return res.status(400).json({ error: 'You cannot delete your own admin account.' });
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    return res.json({ message: 'User deleted successfully.', id });
  } catch (error) {
    next(error);
  }
});

export default router;
