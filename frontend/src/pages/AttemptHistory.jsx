import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function AttemptHistory() {
  const [attempts, setAttempts] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = await api.attempts.history();
        setAttempts(data.attempts || []);
      } catch (e) {
        setErr(e.message);
      }
    })();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Your Attempt History</h1>
      {err && <div className="mb-3 text-red-700 text-sm">{err}</div>}

      <div className="space-y-3">
        {attempts.map((a) => (
          <div key={a._id} className="bg-white rounded shadow p-4">
            <div className="font-semibold">{a.quizId?.title}</div>
            <div className="text-sm text-slate-600">Score: <span className="font-semibold">{a.score}</span> / {a.totalQuestions}</div>
            <div className="text-xs text-slate-500">Submitted: {new Date(a.submittedAt).toLocaleString()}</div>
          </div>
        ))}
        {attempts.length === 0 && <div className="text-slate-600">No attempts yet.</div>}
      </div>
    </div>
  );
}

