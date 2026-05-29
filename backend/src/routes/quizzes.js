const express = require('express');
const mongoose = require('mongoose');

const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');

const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';

    const quizzes = await Quiz.find(
      isAdmin ? {} : { isActive: true },
      null,
      { sort: { createdAt: -1 } }
    ).lean();

    res.json({ quizzes });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quizzes' });
  }
});

router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { title, description, timeLimitSeconds } = req.body || {};

    if (!title) return res.status(400).json({ message: 'title is required' });
    if (!timeLimitSeconds || Number(timeLimitSeconds) < 1) {
      return res.status(400).json({ message: 'timeLimitSeconds must be >= 1' });
    }

    const quiz = await Quiz.create({
      title,
      description: description || '',
      timeLimitSeconds: Number(timeLimitSeconds),
      createdBy: req.user._id,
      isActive: false // activate only when questions exist
    });

    res.status(201).json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create quiz' });
  }
});

router.patch('/:quizId/deactivate', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { quizId } = req.params;
    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });

    const quiz = await Quiz.findByIdAndUpdate(quizId, { isActive: false }, { new: true });
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to deactivate quiz' });
  }
});

router.delete('/:quizId', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { quizId } = req.params;
    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const existingSubmissions = await Attempt.exists({ quizId, status: 'submitted' });
    if (existingSubmissions) {
      return res.status(409).json({ message: 'Cannot delete quiz with existing submissions' });
    }

    await Question.deleteMany({ quizId });
    await Quiz.deleteOne({ _id: quizId });

    res.json({ message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete quiz' });
  }
});

router.get('/:quizId/questions', requireAuth, async (req, res) => {

  try {
    const { quizId } = req.params;
    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });

    const isAdmin = req.user.role === 'admin';
    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (!isAdmin && !quiz.isActive) return res.status(403).json({ message: 'Quiz is not active' });

    const questions = await Question.find({ quizId: quiz._id }).select('_id text options correctOptionIndex');

    // Return questions needed by user taking quiz (hide correctOptionIndex)
    const sanitized = questions.map((q) => ({
      _id: q._id,
      text: q.text,
      options: q.options
    }));

    return res.json({
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        description: quiz.description,
        timeLimitSeconds: quiz.timeLimitSeconds
      },
      questions: sanitized
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch quiz questions' });
  }
});

module.exports = router;


