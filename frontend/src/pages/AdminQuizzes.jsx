import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [err, setErr] = useState('');

  async function load() {
    setErr('');
    try {
      const data = await api.quizzes.list();
      setQuizzes(data.quizzes || []);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function deactivate(quizId) {
    await api.quizzes.deactivate(quizId);
    await load();
  }

  async function remove(quizId) {
    try {
      await api.quizzes.delete(quizId);
      await load();
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Admin - Quizzes</h1>
        <Link className="bg-slate-900 text-white px-4 py-2 rounded" to="/admin/quizzes/new">New Quiz</Link>
      </div>

      {err && <div className="mb-3 text-red-700 text-sm">{err}</div>}

      <div className="space-y-3">
        {quizzes.map((q) => (
          <div key={q._id} className="bg-white rounded shadow p-4 flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">{q.title}</div>
              <div className="text-sm text-slate-600">{q.description}</div>
              <div className="text-xs mt-1">
                Time limit: <span className="font-semibold">{q.timeLimitSeconds}s</span> | Status:{' '}
                <span className="font-semibold">{q.isActive ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <Link className="text-slate-900 underline text-sm" to={`/admin/quizzes/${q._id}/questions/new`}>
                Add Questions
              </Link>
              <div className="flex gap-2">
                <button
                  className="text-sm px-3 py-1 rounded bg-slate-100 hover:bg-slate-200"
                  onClick={() => deactivate(q._id)}
                  type="button"
                >
                  Deactivate
                </button>
                <button
                  className="text-sm px-3 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800"
                  onClick={() => remove(q._id)}
                  type="button"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

