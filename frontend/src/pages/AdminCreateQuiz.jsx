import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function AdminCreateQuiz() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(60);
  const [err, setErr] = useState('');

  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');

    try {
      const data = await api.quizzes.create({ title, description, timeLimitSeconds });
      navigate(`/admin/quizzes/${data.quiz._id}/questions/new`);
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create Quiz</h1>
      {err && <div className="mb-3 text-red-700 text-sm">{err}</div>}

      <form onSubmit={onSubmit} className="space-y-3 bg-white shadow rounded p-4">
        <div>
          <label className="block text-sm mb-1">Title</label>
          <input className="w-full border rounded px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Description</label>
          <textarea className="w-full border rounded px-3 py-2" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Time limit (seconds)</label>
          <input
            type="number"
            className="w-full border rounded px-3 py-2"
            value={timeLimitSeconds}
            onChange={(e) => setTimeLimitSeconds(Number(e.target.value))}
          />
        </div>
        <button className="w-full bg-slate-900 text-white py-2 rounded" type="submit">Create</button>
      </form>
    </div>
  );
}

