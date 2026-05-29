const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema(
  {
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    startedAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },

    // questionId -> selectedOptionIndex
    answers: {
      type: [
        {
          questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
          selectedOptionIndex: { type: Number, required: true, min: 0, max: 3 }
        }
      ],
      default: []
    },

    score: { type: Number, default: null },
    totalQuestions: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ['in_progress', 'submitted'],
      default: 'in_progress'
    }
  },
  { timestamps: true }
);

attemptSchema.index({ quizId: 1, userId: 1 }, { unique: true, partialFilterExpression: { status: 'submitted' } });

module.exports = mongoose.model('Attempt', attemptSchema);

