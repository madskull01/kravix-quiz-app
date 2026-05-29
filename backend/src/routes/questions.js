const express = require('express');
const mongoose = require('mongoose');

const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');


const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();


router.post('/:quizId/questions', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { quizId } = req.params;
    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    // If quiz already has submissions, block question edits (cleaner for evaluation)
    const hasAnySubmission = await Attempt.exists({ quizId, status: 'submitted' });
    if (hasAnySubmission) {
      return res.status(409).json({ message: 'Cannot modify questions after submissions exist' });
    }

    const { text, options, correctOptionIndex } = req.body || {};

    if (!text) return res.status(400).json({ message: 'text is required' });
    if (!Array.isArray(options) || options.length !== 4) {
      return res.status(400).json({ message: 'options must be an array of exactly 4 items' });
    }

    if (correctOptionIndex === undefined || correctOptionIndex === null || Number(correctOptionIndex) < 0 || Number(correctOptionIndex) > 3) {
      return res.status(400).json({ message: 'correctOptionIndex must be 0..3' });
    }

    const q = await Question.create({
      quizId: quiz._id,
      text: text.trim(),
      options,
      correctOptionIndex: Number(correctOptionIndex)
    });

    // activate quiz only when it has at least 1 question
    const count = await Question.countDocuments({ quizId: quiz._id });
    if (count > 0 && !quiz.isActive) {
      await Quiz.updateOne({ _id: quiz._id }, { $set: { isActive: true } });
    }

    res.status(201).json({ question: q });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add question' });
  }
});

module.exports = router;

