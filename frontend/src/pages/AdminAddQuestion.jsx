import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function AdminAddQuestion() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
  const [err, setErr] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      await api.questions.add(quizId, { text, options, correctOptionIndex });
      // stay on page for more questions
      setText('');
      setOptions(['', '', '', '']);
      setCorrectOptionIndex(0);
    } catch (e2) {
      setErr(e2.message);
    }
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="mb-3">
        <button className="text-sm underline" onClick={() => navigate('/admin/quizzes')} type="button">
          ← Back
        </button>
      </div>

      <h1 className="text-2xl font-semibold mb-4">Add Question</h1>
      {err && <div className="mb-3 text-red-700 text-sm">{err}</div>}

      <form onSubmit={onSubmit} className="space-y-3 bg-white shadow rounded p-4">
        <div>
          <label className="block text-sm mb-1">Question</label>
          <input className="w-full border rounded px-3 py-2" value={text} onChange={(e) => setText(e.target.value)} />
        </div>

        <div className="grid grid-cols-1 gap-2">
          {options.map((v, idx) => (
            <div key={idx}>
              <label className="block text-sm mb-1">Option {idx + 1}</label>
              <input
                className="w-full border rounded px-3 py-2"
                value={v}
                onChange={(e) => {
                  const next = [...options];
                  next[idx] = e.target.value;
                  setOptions(next);
                }}
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-sm mb-1">Correct Option Index (0-3)</label>
          <input
            type="number"
            className="w-full border rounded px-3 py-2"
            value={correctOptionIndex}
            onChange={(e) => setCorrectOptionIndex(Number(e.target.value))}
          />
        </div>

        <button className="w-full bg-slate-900 text-white py-2 rounded" type="submit">Add Question</button>
      </form>

      <div className="text-xs text-slate-500 mt-3">Quiz will activate automatically when it has at least 1 question.</div>
    </div>
  );
}

