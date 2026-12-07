const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    userName: { type: String, default: 'Unknown' },

    subject:    { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['beginner', 'moderate', 'advanced'],
      required: true,
    },

    questionCount: { type: Number, required: true },

    questions: { type: [mongoose.Schema.Types.Mixed], default: [] },

    userAnswers: { type: [Number], default: [] },

    score:      { type: Number, required: true },
    percentage: { type: Number, required: true },

    weakAreas:   { type: [String], default: [] },
    suggestions: { type: [String], default: [] },

    completedAt: { type: Date, default: Date.now, index: true },
  },
  {
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

quizAttemptSchema.virtual('numberOfQuestions').get(function () {
  return this.questionCount;
});

quizAttemptSchema.virtual('weakTopics').get(function () {
  return this.weakAreas;
});

quizAttemptSchema.virtual('timestamp').get(function () {
  return this.completedAt;
});

quizAttemptSchema.index({ userId: 1, completedAt: -1 });
quizAttemptSchema.index({ percentage: -1, subject: 1, difficulty: 1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);