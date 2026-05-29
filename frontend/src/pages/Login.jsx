import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function Login() {
  const [mode, setMode] = useState('login'); // login | register
  const [role, setRole] = useState('user');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setMsg('');

    try {
      const payload = { username, password, ...(mode === 'register' ? { role } : {}) };
      const data = mode === 'register' ? await api.auth.register(payload) : await api.auth.login({ username, password });

      if (mode === 'register') {
        setMode('login');
        setMsg('Registered. Please login.');
        return;
      }

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('role', data.user.role);
      if (data.user.role === 'admin') navigate('/admin/quizzes');
      else navigate('/user/quizzes');

    } catch (err) {
      setMsg(err.message || 'Failed');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white shadow rounded p-6">
        <h1 className="text-2xl font-semibold mb-4">Quiz Assessment</h1>

        <div className="flex gap-2 mb-4">
          <button
            className={`px-3 py-2 rounded ${mode === 'login' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}
            onClick={() => setMode('login')}
            type="button"
          >
            Login
          </button>
          <button
            className={`px-3 py-2 rounded ${mode === 'register' ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}
            onClick={() => setMode('register')}
            type="button"
          >
            Register
          </button>
        </div>

        {mode === 'register' && (
          <div className="mb-4">
            <label className="block text-sm mb-1">Role</label>
            <select className="w-full border rounded px-3 py-2" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Username</label>
            <input className="w-full border rounded px-3 py-2" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="w-full bg-slate-900 text-white py-2 rounded" type="submit">
            {mode === 'register' ? 'Create account' : 'Login'}
          </button>
        </form>

        {msg && <div className="mt-4 text-sm text-red-700">{msg}</div>}
      </div>
    </div>
  );
}

