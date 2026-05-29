import React from 'react';
import { Link } from 'react-router-dom';

export default function NavBar() {
  const role = localStorage.getItem('role');
  return (
    <div className="bg-white border-b">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-4">
        <div className="font-semibold">Quiz App</div>
        <div className="flex-1" />
        {role === 'admin' ? (
          <>
            <Link className="text-sm underline" to="/admin/quizzes">Admin Quizzes</Link>
          </>
        ) : (
          <>
            <Link className="text-sm underline" to="/user/quizzes">User Quizzes</Link>
            <Link className="text-sm underline ml-4" to="/user/attempts">History</Link>
          </>
        )}
      </div>
    </div>
  );
}

