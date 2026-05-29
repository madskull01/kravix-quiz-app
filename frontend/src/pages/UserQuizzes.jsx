import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

export default function UserQuizzes() {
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

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Available Quizzes</h1>
      <div className="mb-4">
        <Link className="text-sm underline" to="/user/attempts">View Attempt History</Link>
      </div>

      {err && <div className="mb-3 text-red-700 text-sm">{err}</div>}

      <div className="space-y-3">
        {quizzes.map((q) => (
          <div key={q._id} className="bg-white rounded shadow p-4 flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">{q.title}</div>
              <div className="text-sm text-slate-600">{q.description}</div>
              <div className="text-xs mt-1">Time limit: <span className="font-semibold">{q.timeLimitSeconds}s</span></div>
            </div>
            <Link className="bg-slate-900 text-white px-4 py-2 rounded text-sm" to={`/user/quizzes/${q._id}/take`}>
              Take
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

