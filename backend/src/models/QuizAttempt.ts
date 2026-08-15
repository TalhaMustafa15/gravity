import mongoose, { Schema, Document } from 'mongoose';

export interface IQuizQuestionSnapshot {
  questionId: string;
  question: string;
  code?: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  language: string;
  difficulty: string;
  topic: string;
}

export interface IQuizUserAnswer {
  questionId: string;
  selectedAnswer: number | null; // index 0..3 or null if unanswered
  marked: boolean;
}

export interface IQuizAttempt extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  questions: IQuizQuestionSnapshot[];
  answers: IQuizUserAnswer[];
  language: string;
  difficulty: string;
  questionCount: number;
  timeLimit: number; // in minutes, 0 means no limit
  timeTaken: number; // in seconds
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  percentage: number;
  completed: boolean;
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAttemptSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questions: [
      {
        questionId: { type: String, required: true },
        question: { type: String, required: true },
        code: { type: String, default: '' },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true },
        explanation: { type: String, required: true },
        language: { type: String, required: true },
        difficulty: { type: String, required: true },
        topic: { type: String, default: 'General' },
      },
    ],
    answers: [
      {
        questionId: { type: String, required: true },
        selectedAnswer: { type: Number, default: null },
        marked: { type: Boolean, default: false },
      },
    ],
    language: { type: String, required: true, index: true },
    difficulty: { type: String, required: true, index: true },
    questionCount: { type: Number, required: true },
    timeLimit: { type: Number, required: true },
    timeTaken: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
    incorrect: { type: Number, default: 0 },
    unanswered: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    completed: { type: Boolean, default: false, index: true },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export const QuizAttempt = mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
