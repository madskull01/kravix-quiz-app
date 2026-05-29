import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

function formatSeconds(s) {
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${String(ss).padStart(2, '0')}`;
}

export default function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [questions, setQuestions] = useState([]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [answers, setAnswers] = useState([]); // [{questionId, selectedOptionIndex}]

  const currentQuestion = questions[currentIdx];

  const endsIn = useMemo(() => {
    if (!attempt) return 0;
    const seconds = Math.floor((new Date(attempt.endsAt) - new Date()) / 1000);
    return Math.max(0, seconds);
  }, [attempt, currentIdx]);

  function upsertAnswer(questionId, idx) {
    setAnswers((prev) => {
      const copy = [...prev];
      const at = copy.findIndex((a) => a.questionId === questionId);
      if (at >= 0) copy[at] = { questionId, selectedOptionIndex: idx };
      else copy.push({ questionId, selectedOptionIndex: idx });
      return copy;
    });
  }

  useEffect(() => {
    if (!currentQuestion) return;
    const existing = answers.find((a) => a.questionId === currentQuestion._id);
    setSelectedOptionIndex(existing ? existing.selectedOptionIndex : null);
  }, [currentIdx, currentQuestion, answers]);

  async function handleSubmit({ fromTimer }) {
    try {
      setErr('');
      if (!attempt) return;

      if (currentQuestion && selectedOptionIndex !== null) {
        upsertAnswer(currentQuestion._id, selectedOptionIndex);
      }

      // ensure answers state is up to date
      await new Promise((r) => setTimeout(r, 0));

      const res = await api.attempts.submit(quizId, {
        attemptId: attempt._id,
        answers
      });

      navigate('/user/attempts');
      // eslint-disable-next-line no-alert
      if (fromTimer) alert('Time is up. Quiz submitted automatically.');
      return res;
    } catch (e) {
      setErr(e.message || 'Failed to submit');
    }
  }

  useEffect(() => {
    let tick = null;
    (async () => {
      try {
        setLoading(true);
        setErr('');

        const started = await api.attempts.start(quizId);
        const attemptData = started.attempt || started;
        setAttempt(attemptData);

        // Get questions and quiz details
        const qRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/quizzes/${quizId}/questions`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
        });
        const qData = await qRes.json();
        if (!qRes.ok) throw new Error(qData?.message || 'Failed to load questions');

        setQuiz(qData.quiz);
        setQuestions(qData.questions || []);
        setAnswers([]);
        setCurrentIdx(0);
        setSelectedOptionIndex(null);

        setLoading(false);

        tick = setInterval(() => {
          if (!attemptData?.endsAt) return;
          const remaining = Math.floor((new Date(attemptData.endsAt) - new Date()) / 1000);
          if (remaining <= 0) {
            clearInterval(tick);
            handleSubmit({ fromTimer: true });
          }
        }, 1000);
      } catch (e) {
        setErr(e.message || 'Failed');
        setLoading(false);
      }
    })();

    return () => {
      if (tick) clearInterval(tick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-3 flex items-center justify-between">
        <button className="text-sm underline" onClick={() => navigate('/user/quizzes')} type="button">← Back</button>
        <div className="text-sm font-medium">Time: <span className="font-semibold">{formatSeconds(endsIn)}</span></div>
      </div>

      <h1 className="text-2xl font-semibold mb-2">Take Quiz</h1>
      {quiz?.title ? <div className="text-slate-600 mb-4">{quiz.title}</div> : null}
      {err ? <div className="text-red-700 text-sm mb-3">{err}</div> : null}

      {questions.length === 0 ? (
        <div className="bg-white shadow rounded p-4 text-slate-700">No questions found for this quiz.</div>
      ) : null}

      {currentQuestion ? (
        <div className="bg-white shadow rounded p-5 space-y-4">
          <div className="text-xs text-slate-500">Question {currentIdx + 1} / {questions.length}</div>
          <div className="text-lg font-semibold">{currentQuestion.text}</div>

          <div className="space-y-2">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOptionIndex === idx;
              return (
                <label
                  key={idx}
                  className={`flex items-center gap-3 border rounded p-3 cursor-pointer ${isSelected ? 'border-slate-900 bg-slate-50' : 'border-slate-200'}`}
                >
                  <input
                    type="radio"
                    name="option"
                    checked={isSelected}
                    onChange={() => {
                      setSelectedOptionIndex(idx);
                      upsertAnswer(currentQuestion._id, idx);
                    }}
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-sm disabled:opacity-50"
              disabled={currentIdx === 0}
              type="button"
              onClick={() => setCurrentIdx((v) => Math.max(0, v - 1))}
            >
              Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                className="px-4 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm"
                type="button"
                onClick={() => setCurrentIdx((v) => v + 1)}
              >
                Next
              </button>
            ) : (
              <button
                className="px-4 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm"
                type="button"
                onClick={() => handleSubmit({ fromTimer: false })}
              >
                Submit
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500">
            Submission happens when you click Submit. If time runs out, the quiz submits automatically.
          </div>
        </div>
      ) : null}
    </div>
  );
}

