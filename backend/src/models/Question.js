const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },

    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: [
        (val) => Array.isArray(val) && val.length === 4,
        'options must be an array of exactly 4 strings'
      ]
    },

    correctOptionIndex: { type: Number, required: true, min: 0, max: 3 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);

