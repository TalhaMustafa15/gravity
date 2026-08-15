import { Router, Response } from 'express';
import { QuizAttempt, IQuizQuestionSnapshot } from '../models/QuizAttempt';
import { Question } from '../models/Question';
import { requireAuth, AuthRequest } from '../middleware/auth';
import { calculateStreakUpdate } from '../utils/streak';

const router = Router();

// POST /api/quizzes/start
router.post('/start', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = req.user!;
    const { language, difficulty, questionCount = 10, timeLimit = 15 } = req.body;

    if (!language || !difficulty) {
      return res.status(400).json({ error: 'Language and difficulty are required.' });
    }

    const requestedCount = Number(questionCount) || 10;
    const requestedTime = Number(timeLimit) || 15;

    // Filter active questions matching language and difficulty
    const query: any = { active: true };
    if (language !== 'All' && language !== 'Mixed') {
      query.language = language;
    }
    if (difficulty !== 'Mixed') {
      query.difficulty = difficulty;
    }

    let matchingQuestions = await Question.find(query);

    // Fallback: If exact difficulty query returns zero but language has questions, get any difficulty for language
    if (matchingQuestions.length === 0 && language !== 'All' && language !== 'Mixed') {
      matchingQuestions = await Question.find({ active: true, language });
    }

    if (matchingQuestions.length === 0) {
      return res.status(404).json({
        error: `No questions are currently available for ${language} (${difficulty}).`,
      });
    }

    // Shuffle and pick requested amount
    const shuffled = [...matchingQuestions].sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, Math.min(requestedCount, shuffled.length));

    // Create Question Snapshot for QuizAttempt
    const questionSnapshots: IQuizQuestionSnapshot[] = selectedQuestions.map((q) => ({
      questionId: q._id.toString(),
      question: q.question,
      code: q.code || '',
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      language: q.language,
      difficulty: q.difficulty,
      topic: q.topic || 'General',
    }));

    // Create initial user answer records
    const initialAnswers = questionSnapshots.map((q) => ({
      questionId: q.questionId,
      selectedAnswer: null,
      marked: false,
    }));

    const quizAttempt = await QuizAttempt.create({
      user: user._id,
      questions: questionSnapshots,
      answers: initialAnswers,
      language,
      difficulty,
      questionCount: questionSnapshots.length,
      timeLimit: requestedTime,
      timeTaken: 0,
      completed: false,
      startedAt: new Date(),
    });

    // Sanitize questions payload for frontend (OMIT correctAnswer and explanation)
    const safeQuestions = questionSnapshots.map((q) => ({
      questionId: q.questionId,
      question: q.question,
      code: q.code,
      options: q.options,
      language: q.language,
      difficulty: q.difficulty,
      topic: q.topic,
    }));

    return res.status(201).json({
      quizId: quizAttempt._id,
      language,
      difficulty,
      questionCount: questionSnapshots.length,
      timeLimit: requestedTime,
      startedAt: quizAttempt.startedAt,
      questions: safeQuestions,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/quizzes/:id/submit
router.post('/:id/submit', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = req.user!;
    const { id } = req.params;
    const { answers, timeTaken = 0 } = req.body; // array of { questionId, selectedAnswer, marked }

    const quizAttempt = await QuizAttempt.findOne({ _id: id, user: user._id });
    if (!quizAttempt) {
      return res.status(404).json({ error: 'Quiz session not found.' });
    }

    if (quizAttempt.completed) {
      // Already completed, return existing results
      return res.json({
        quizId: quizAttempt._id,
        score: quizAttempt.score,
        percentage: quizAttempt.percentage,
        correct: quizAttempt.correct,
        incorrect: quizAttempt.incorrect,
        unanswered: quizAttempt.unanswered,
        total: quizAttempt.questionCount,
        timeTaken: quizAttempt.timeTaken,
        completedAt: quizAttempt.completedAt,
        alreadyCompleted: true,
      });
    }

    // Process user submitted answers against authoritative DB snapshots
    const submittedMap = new Map<string, { selectedAnswer: number | null; marked: boolean }>();
    if (Array.isArray(answers)) {
      answers.forEach((ans: any) => {
        if (ans && ans.questionId) {
          submittedMap.set(ans.questionId, {
            selectedAnswer: typeof ans.selectedAnswer === 'number' ? ans.selectedAnswer : null,
            marked: Boolean(ans.marked),
          });
        }
      });
    }

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;

    const updatedAnswers = quizAttempt.questions.map((q) => {
      const sub = submittedMap.get(q.questionId);
      const selected = sub ? sub.selectedAnswer : null;
      const marked = sub ? sub.marked : false;

      if (selected === null || selected === undefined || selected === -1) {
        unansweredCount++;
      } else if (selected === q.correctAnswer) {
        correctCount++;
      } else {
        incorrectCount++;
      }

      return {
        questionId: q.questionId,
        selectedAnswer: selected,
        marked,
      };
    });

    const totalQuestions = quizAttempt.questions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    quizAttempt.answers = updatedAnswers;
    quizAttempt.correct = correctCount;
    quizAttempt.incorrect = incorrectCount;
    quizAttempt.unanswered = unansweredCount;
    quizAttempt.score = correctCount;
    quizAttempt.percentage = percentage;
    quizAttempt.timeTaken = Number(timeTaken) || 0;
    quizAttempt.completed = true;
    quizAttempt.completedAt = new Date();

    await quizAttempt.save();

    // Update user's streak based on actual activity date
    const { newStreak, newLastActiveDate } = calculateStreakUpdate(user);
    user.streak = newStreak;
    user.lastActiveDate = newLastActiveDate;
    await user.save();

    return res.json({
      quizId: quizAttempt._id,
      score: correctCount,
      percentage,
      correct: correctCount,
      incorrect: incorrectCount,
      unanswered: unansweredCount,
      total: totalQuestions,
      language: quizAttempt.language,
      difficulty: quizAttempt.difficulty,
      timeTaken: quizAttempt.timeTaken,
      completedAt: quizAttempt.completedAt,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/quizzes/history
router.get('/history', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = req.user!;
    const { language, difficulty, search } = req.query;

    const filter: any = { user: user._id, completed: true };

    if (language && language !== 'All') {
      filter.language = language;
    }
    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty;
    }

    let attempts = await QuizAttempt.find(filter).sort({ completedAt: -1 });

    if (search) {
      const searchStr = String(search).toLowerCase();
      attempts = attempts.filter(
        (a) =>
          a.language.toLowerCase().includes(searchStr) ||
          a.difficulty.toLowerCase().includes(searchStr)
      );
    }

    const historyData = attempts.map((a) => ({
      quizId: a._id,
      language: a.language,
      difficulty: a.difficulty,
      score: a.score,
      totalQuestions: a.questionCount,
      percentage: a.percentage,
      correct: a.correct,
      incorrect: a.incorrect,
      unanswered: a.unanswered,
      timeTaken: a.timeTaken,
      completedAt: a.completedAt,
    }));

    return res.json({ history: historyData, total: historyData.length });
  } catch (error) {
    next(error);
  }
});

// GET /api/quizzes/:id
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const user = req.user!;
    const { id } = req.params;

    const quizAttempt = await QuizAttempt.findOne({ _id: id, user: user._id });
    if (!quizAttempt) {
      return res.status(404).json({ error: 'Quiz attempt not found.' });
    }

    if (!quizAttempt.completed) {
      // Active quiz - do NOT expose correct answers or explanations
      const safeQuestions = quizAttempt.questions.map((q) => ({
        questionId: q.questionId,
        question: q.question,
        code: q.code,
        options: q.options,
        language: q.language,
        difficulty: q.difficulty,
        topic: q.topic,
      }));

      return res.json({
        quizId: quizAttempt._id,
        language: quizAttempt.language,
        difficulty: quizAttempt.difficulty,
        questionCount: quizAttempt.questionCount,
        timeLimit: quizAttempt.timeLimit,
        startedAt: quizAttempt.startedAt,
        completed: false,
        questions: safeQuestions,
        answers: quizAttempt.answers,
      });
    }

    // Completed quiz - safe to return full review data with correct answers & explanations
    const reviewQuestions = quizAttempt.questions.map((q) => {
      const userAnswer = quizAttempt.answers.find((a) => a.questionId === q.questionId);
      return {
        questionId: q.questionId,
        question: q.question,
        code: q.code,
        options: q.options,
        correctAnswer: q.correctAnswer,
        userAnswer: userAnswer ? userAnswer.selectedAnswer : null,
        marked: userAnswer ? userAnswer.marked : false,
        explanation: q.explanation,
        language: q.language,
        difficulty: q.difficulty,
        topic: q.topic,
        isCorrect: userAnswer ? userAnswer.selectedAnswer === q.correctAnswer : false,
      };
    });

    return res.json({
      quizId: quizAttempt._id,
      language: quizAttempt.language,
      difficulty: quizAttempt.difficulty,
      questionCount: quizAttempt.questionCount,
      timeLimit: quizAttempt.timeLimit,
      timeTaken: quizAttempt.timeTaken,
      score: quizAttempt.score,
      percentage: quizAttempt.percentage,
      correct: quizAttempt.correct,
      incorrect: quizAttempt.incorrect,
      unanswered: quizAttempt.unanswered,
      startedAt: quizAttempt.startedAt,
      completedAt: quizAttempt.completedAt,
      completed: true,
      questions: reviewQuestions,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
