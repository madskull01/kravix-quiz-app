const express = require('express');
const mongoose = require('mongoose');

const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');

const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/:quizId/start', requireAuth, requireRole('user'), async (req, res) => {
  try {
    const { quizId } = req.params;
    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (!quiz.isActive) return res.status(403).json({ message: 'Quiz is not active' });

    const questionCount = await Question.countDocuments({ quizId: quiz._id });
    if (questionCount === 0) return res.status(400).json({ message: 'Quiz has no questions' });

    const alreadySubmitted = await Attempt.findOne({ quizId: quiz._id, userId: req.user._id, status: 'submitted' });
    if (alreadySubmitted) return res.status(409).json({ message: 'Quiz already completed' });

    const existingInProgress = await Attempt.findOne({ quizId: quiz._id, userId: req.user._id, status: 'in_progress' });
    if (existingInProgress) {
      return res.status(200).json({ attempt: existingInProgress });
    }

    const startedAt = new Date();
    const endsAt = new Date(startedAt.getTime() + quiz.timeLimitSeconds * 1000);

    const attempt = await Attempt.create({
      quizId: quiz._id,
      userId: req.user._id,
      startedAt,
      endsAt,
      status: 'in_progress',
      answers: [],
      totalQuestions: questionCount
    });

    res.status(201).json({ attempt });
  } catch (err) {
    res.status(500).json({ message: 'Failed to start attempt' });
  }
});

router.post('/:quizId/submit', requireAuth, requireRole('user'), async (req, res) => {
  try {
    const { quizId } = req.params;
    const { attemptId, answers } = req.body || {};

    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });
    if (!mongoose.isValidObjectId(attemptId)) return res.status(400).json({ message: 'Invalid attemptId' });

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const attempt = await Attempt.findOne({ _id: attemptId, quizId: quiz._id, userId: req.user._id });
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    if (attempt.status === 'submitted') return res.status(409).json({ message: 'Attempt already submitted' });

    const isTimeExceeded = new Date() > attempt.endsAt;

    const submittedAt = new Date();

    // validate answers shape lightly
    const answerList = Array.isArray(answers) ? answers : [];
    for (const a of answerList) {
      if (!a.questionId || a.selectedOptionIndex === undefined) {
        return res.status(400).json({ message: 'Each answer must include questionId and selectedOptionIndex' });
      }
      const idx = Number(a.selectedOptionIndex);
      if (Number.isNaN(idx) || idx < 0 || idx > 3) {
        return res.status(400).json({ message: 'selectedOptionIndex must be 0..3' });
      }
    }

    // compute score
    const questions = await Question.find({ quizId: quiz._id }).select('_id correctOptionIndex');
    const correctMap = new Map(questions.map(q => [q._id.toString(), q.correctOptionIndex]));

    const selectedMap = new Map(answerList.map(a => [a.questionId.toString(), Number(a.selectedOptionIndex)]));

    let score = 0;
    for (const [qid, correctIndex] of correctMap.entries()) {
      const sel = selectedMap.get(qid);
      if (sel !== undefined && sel === correctIndex) score += 1;
    }

    // if timer exceeded, still submit with whatever answered (front-end typically sends answered so far)
    // we always mark submitted
    await Attempt.updateOne(
      { _id: attempt._id },
      {
        $set: {
          status: 'submitted',
          submittedAt,
          answers: answerList.map(a => ({
            questionId: a.questionId,
            selectedOptionIndex: Number(a.selectedOptionIndex)
          })),
          score,
          totalQuestions: questions.length
        }
      }
    );

    const updated = await Attempt.findById(attempt._id);

    res.json({
      message: isTimeExceeded ? 'Time exceeded. Submitted automatically.' : 'Submitted successfully.',
      attempt: updated,
      score,
      totalQuestions: questions.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit attempt' });
  }
});

router.get('/me', requireAuth, requireRole('user'), async (req, res) => {
  try {
    const attempts = await Attempt.find({ userId: req.user._id, status: 'submitted' })
      .populate('quizId', 'title description timeLimitSeconds')
      .sort({ submittedAt: -1 })
      .lean();

    res.json({ attempts });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch attempts' });
  }
});

router.get('/quiz/:quizId/submissions', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { quizId } = req.params;
    if (!mongoose.isValidObjectId(quizId)) return res.status(400).json({ message: 'Invalid quizId' });

    const submissions = await Attempt.find({ quizId, status: 'submitted' })
      .populate('userId', 'username')
      .populate('quizId', 'title')
      .sort({ submittedAt: -1 })
      .lean();

    res.json({ submissions });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch submissions' });
  }
});

module.exports = router;

