import { Router, Response } from 'express';
import { QuizAttempt } from '../models/QuizAttempt';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/dashboard
router.get('/', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = req.user!;

    // Query all completed quiz attempts for the logged-in user
    const attempts = await QuizAttempt.find({ user: user._id, completed: true }).sort({ completedAt: -1 });

    if (attempts.length === 0) {
      // Clean empty state for new user
      return res.json({
        totalQuizzes: 0,
        averageScore: 0,
        bestScore: 0,
        totalQuestions: 0,
        correctAnswers: 0,
        incorrectAnswers: 0,
        unanswered: 0,
        accuracy: 0,
        currentStreak: user.streak || 0,
        recentQuizzes: [],
        languagePerformance: [],
        difficultyPerformance: [],
        strengths: [],
        areasToImprove: [],
      });
    }

    const totalQuizzes = attempts.length;
    let totalScoreSum = 0;
    let maxPercentage = 0;
    let totalQuestions = 0;
    let totalCorrect = 0;
    let totalIncorrect = 0;
    let totalUnanswered = 0;

    const langStatsMap: Record<string, { count: number; totalPct: number; correct: number; totalQs: number }> = {};
    const diffStatsMap: Record<string, { count: number; totalPct: number; correct: number; totalQs: number }> = {};

    attempts.forEach((attempt) => {
      totalScoreSum += attempt.percentage;
      if (attempt.percentage > maxPercentage) {
        maxPercentage = attempt.percentage;
      }

      totalQuestions += attempt.questionCount;
      totalCorrect += attempt.correct;
      totalIncorrect += attempt.incorrect;
      totalUnanswered += attempt.unanswered;

      // Language tracking
      const lang = attempt.language || 'General';
      if (!langStatsMap[lang]) {
        langStatsMap[lang] = { count: 0, totalPct: 0, correct: 0, totalQs: 0 };
      }
      langStatsMap[lang].count += 1;
      langStatsMap[lang].totalPct += attempt.percentage;
      langStatsMap[lang].correct += attempt.correct;
      langStatsMap[lang].totalQs += attempt.questionCount;

      // Difficulty tracking
      const diff = attempt.difficulty || 'Medium';
      if (!diffStatsMap[diff]) {
        diffStatsMap[diff] = { count: 0, totalPct: 0, correct: 0, totalQs: 0 };
      }
      diffStatsMap[diff].count += 1;
      diffStatsMap[diff].totalPct += attempt.percentage;
      diffStatsMap[diff].correct += attempt.correct;
      diffStatsMap[diff].totalQs += attempt.questionCount;
    });

    const averageScore = Math.round(totalScoreSum / totalQuizzes);
    const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    // Recent quizzes (up to 5)
    const recentQuizzes = attempts.slice(0, 5).map((a) => ({
      quizId: a._id,
      language: a.language,
      difficulty: a.difficulty,
      score: a.score,
      totalQuestions: a.questionCount,
      percentage: a.percentage,
      completedAt: a.completedAt,
    }));

    // Language performance breakdown
    const languagePerformance = Object.entries(langStatsMap).map(([language, stats]) => ({
      language,
      totalQuizzes: stats.count,
      averageScore: Math.round(stats.totalPct / stats.count),
      accuracy: stats.totalQs > 0 ? Math.round((stats.correct / stats.totalQs) * 100) : 0,
    }));

    // Sort strengths and areas to improve
    const sortedLangs = [...languagePerformance].sort((a, b) => b.averageScore - a.averageScore);
    const strengths = sortedLangs.slice(0, 3);
    const areasToImprove = [...sortedLangs].reverse().slice(0, 3);

    // Difficulty performance breakdown
    const difficultyPerformance = Object.entries(diffStatsMap).map(([difficulty, stats]) => ({
      difficulty,
      totalQuizzes: stats.count,
      averageScore: Math.round(stats.totalPct / stats.count),
    }));

    return res.json({
      totalQuizzes,
      averageScore,
      bestScore: maxPercentage,
      totalQuestions,
      correctAnswers: totalCorrect,
      incorrectAnswers: totalIncorrect,
      unanswered: totalUnanswered,
      accuracy: overallAccuracy,
      currentStreak: user.streak || 0,
      recentQuizzes,
      languagePerformance,
      difficultyPerformance,
      strengths,
      areasToImprove,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
