import { Router, Response } from 'express';
import axios from 'axios';
import { Question } from '../models/Question';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/questions (Public or Admin search)
router.get('/', requireAuth, async (req: AuthRequest, res: Response, next) => {
  try {
    const { language, difficulty, search, active } = req.query;

    const query: any = {};

    if (language && language !== 'All') {
      query.language = language;
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }
    if (active !== undefined && active !== 'All') {
      query.active = active === 'true';
    }

    let questions = await Question.find(query).sort({ updatedAt: -1 });

    if (search) {
      const searchStr = String(search).toLowerCase();
      questions = questions.filter(
        (q) =>
          q.question.toLowerCase().includes(searchStr) ||
          q.topic.toLowerCase().includes(searchStr) ||
          q.language.toLowerCase().includes(searchStr)
      );
    }

    // Return questions
    return res.json({
      questions,
      total: questions.length,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/questions (Admin only - Add question)
router.post('/', requireAuth, requireAdmin, async (req: AuthRequest, res: Response, next) => {
  try {
    const { language, difficulty, topic, question, options, correctAnswer, explanation, code } = req.body;

    if (!language || !difficulty || !question || !Array.isArray(options) || options.length < 2 || correctAnswer === undefined || !explanation) {
      return res.status(400).json({ error: 'Missing required question fields. Language, difficulty, question, at least 2 options, correctAnswer index, and explanation are required.' });
    }

    const newQuestion = await Question.create({
      language,
      difficulty,
      topic: topic || 'General',
      question,
      options,
      correctAnswer: Number(correctAnswer),
      explanation,
      code: code || '',
      source: 'admin',
      active: true,
      createdBy: req.user!._id,
    });

    return res.status(201).json(newQuestion);
  } catch (error) {
    next(error);
  }
});

// PUT /api/questions/:id (Admin only - Update question)
router.put('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const { language, difficulty, topic, question, options, correctAnswer, explanation, code, active } = req.body;

    const questionDoc = await Question.findById(id);
    if (!questionDoc) {
      return res.status(404).json({ error: 'Question not found.' });
    }

    if (language) questionDoc.language = language;
    if (difficulty) questionDoc.difficulty = difficulty;
    if (topic) questionDoc.topic = topic;
    if (question) questionDoc.question = question;
    if (options && Array.isArray(options)) questionDoc.options = options;
    if (correctAnswer !== undefined) questionDoc.correctAnswer = Number(correctAnswer);
    if (explanation) questionDoc.explanation = explanation;
    if (code !== undefined) questionDoc.code = code;
    if (active !== undefined) questionDoc.active = Boolean(active);

    await questionDoc.save();

    return res.json(questionDoc);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/questions/:id/toggle (Admin only - Toggle active)
router.patch('/:id/toggle', requireAuth, requireAdmin, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const questionDoc = await Question.findById(id);
    if (!questionDoc) {
      return res.status(404).json({ error: 'Question not found.' });
    }

    questionDoc.active = !questionDoc.active;
    await questionDoc.save();

    return res.json({ id: questionDoc._id, active: questionDoc.active });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/questions/:id (Admin only - Delete question)
router.delete('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response, next) => {
  try {
    const { id } = req.params;
    const result = await Question.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({ error: 'Question not found.' });
    }
    return res.json({ message: 'Question deleted successfully.', id });
  } catch (error) {
    next(error);
  }
});

// POST /api/questions/import (Admin only - Bulk JSON import)
router.post('/import', requireAuth, requireAdmin, async (req: AuthRequest, res: Response, next) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Invalid payload. "items" array is required.' });
    }

    const validQuestions: any[] = [];
    const errors: string[] = [];

    items.forEach((item, index) => {
      if (!item.language || !item.difficulty || !item.question || !Array.isArray(item.options) || item.correctAnswer === undefined || !item.explanation) {
        errors.push(`Item #${index + 1} is missing required fields.`);
        return;
      }

      validQuestions.push({
        language: item.language,
        difficulty: item.difficulty,
        topic: item.topic || 'General',
        question: item.question,
        options: item.options,
        correctAnswer: Number(item.correctAnswer),
        explanation: item.explanation,
        code: item.code || '',
        source: 'admin',
        active: true,
        createdBy: req.user!._id,
      });
    });

    if (validQuestions.length === 0) {
      return res.status(400).json({ error: 'No valid questions found in import payload.', details: errors });
    }

    const created = await Question.insertMany(validQuestions);

    return res.status(201).json({
      message: `Successfully imported ${created.length} questions.`,
      importedCount: created.length,
      errorCount: errors.length,
      errors,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/questions/fetch-external (Admin only - Fetch from External API / Web URL)
router.post('/fetch-external', requireAuth, requireAdmin, async (req: AuthRequest, res: Response, next) => {
  try {
    const { url, defaultLanguage = 'JavaScript', defaultDifficulty = 'Medium' } = req.body;

    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Valid external API or Web JSON URL is required.' });
    }

    // Fetch raw data from external URL
    const response = await axios.get(url, { timeout: 10000 });
    const rawData = response.data;

    let itemsToProcess: any[] = [];

    if (Array.isArray(rawData)) {
      itemsToProcess = rawData;
    } else if (rawData && Array.isArray(rawData.results)) {
      // Open Trivia DB format
      itemsToProcess = rawData.results;
    } else if (rawData && Array.isArray(rawData.items)) {
      itemsToProcess = rawData.items;
    } else if (rawData && Array.isArray(rawData.data)) {
      itemsToProcess = rawData.data;
    } else {
      return res.status(400).json({ error: 'Could not detect a valid question list in external response. Expected JSON array or object with results array.' });
    }

    const validQuestions: any[] = [];
    const errors: string[] = [];

    itemsToProcess.forEach((item: any, idx: number) => {
      try {
        // Format A: Standard CodeQuiz format
        if (item.question && Array.isArray(item.options) && item.options.length >= 2 && item.correctAnswer !== undefined) {
          validQuestions.push({
            language: item.language || defaultLanguage,
            difficulty: item.difficulty || defaultDifficulty,
            topic: item.topic || 'General',
            question: item.question,
            options: item.options,
            correctAnswer: Number(item.correctAnswer),
            explanation: item.explanation || 'Imported from external source.',
            code: item.code || '',
            source: 'external',
            active: true,
            createdBy: req.user!._id,
          });
          return;
        }

        // Format B: Open Trivia DB format (question, correct_answer, incorrect_answers)
        if (item.question && item.correct_answer && Array.isArray(item.incorrect_answers)) {
          // Decode HTML entities if present
          const cleanQ = item.question.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
          const cleanCorrect = item.correct_answer.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&');
          const cleanIncorrect = item.incorrect_answers.map((ans: string) => ans.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&'));

          const allOptions = [cleanCorrect, ...cleanIncorrect].sort(() => 0.5 - Math.random());
          const correctIndex = allOptions.indexOf(cleanCorrect);

          let mappedDiff = 'Medium';
          if (item.difficulty === 'easy') mappedDiff = 'Easy';
          if (item.difficulty === 'hard') mappedDiff = 'Hard';

          validQuestions.push({
            language: item.category ? (item.category.includes('Science: Computers') ? 'JavaScript' : defaultLanguage) : defaultLanguage,
            difficulty: mappedDiff,
            topic: item.category || 'General',
            question: cleanQ,
            options: allOptions,
            correctAnswer: correctIndex,
            explanation: `Correct Answer: ${cleanCorrect}. (Fetched from Open Trivia API)`,
            code: '',
            source: 'external',
            active: true,
            createdBy: req.user!._id,
          });
          return;
        }

        // Format C: QuizAPI.io format (question, answers object, correct_answers object)
        if (item.question && item.answers && typeof item.answers === 'object') {
          const opts: string[] = [];
          let correctIdx = 0;

          Object.keys(item.answers).forEach((key, oIdx) => {
            const val = item.answers[key];
            if (val) {
              opts.push(val);
              if (item.correct_answers && item.correct_answers[`${key}_correct`] === 'true') {
                correctIdx = opts.length - 1;
              }
            }
          });

          if (opts.length >= 2) {
            validQuestions.push({
              language: item.category || defaultLanguage,
              difficulty: item.difficulty || defaultDifficulty,
              topic: item.topic || 'General',
              question: item.question,
              options: opts,
              correctAnswer: correctIdx,
              explanation: item.explanation || `Correct Answer: ${opts[correctIdx]}. (Fetched from QuizAPI)`,
              code: item.code || '',
              source: 'external',
              active: true,
              createdBy: req.user!._id,
            });
            return;
          }
        }

        errors.push(`Item #${idx + 1} could not be parsed into a recognized question structure.`);
      } catch (err: any) {
        errors.push(`Item #${idx + 1} error: ${err.message}`);
      }
    });

    if (validQuestions.length === 0) {
      return res.status(400).json({
        error: 'No questions could be successfully normalized from external URL payload.',
        details: errors,
      });
    }

    const created = await Question.insertMany(validQuestions);

    return res.status(201).json({
      message: `Successfully fetched and saved ${created.length} external questions into MongoDB!`,
      fetchedCount: itemsToProcess.length,
      savedCount: created.length,
      errorsCount: errors.length,
      errors,
    });
  } catch (error: any) {
    console.error('Error fetching external API questions:', error);
    return res.status(500).json({ error: `External fetch failed: ${error.message || 'Network error or invalid response.'}` });
  }
});

export default router;

