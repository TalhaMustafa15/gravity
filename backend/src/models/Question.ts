import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  _id: mongoose.Types.ObjectId;
  language: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  question: string;
  options: string[];
  correctAnswer: number; // 0, 1, 2, 3 corresponding to options A, B, C, D
  explanation: string;
  code?: string;
  source: 'admin' | 'external';
  active: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema: Schema = new Schema(
  {
    language: {
      type: String,
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
      index: true,
    },
    topic: { type: String, required: true, default: 'General' },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: Number, required: true },
    explanation: { type: String, required: true },
    code: { type: String, default: '' },
    source: { type: String, enum: ['admin', 'external'], default: 'admin' },
    active: { type: Boolean, default: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Question = mongoose.model<IQuestion>('Question', QuestionSchema);
