import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import AdminQuizzes from './pages/AdminQuizzes.jsx';
import AdminCreateQuiz from './pages/AdminCreateQuiz.jsx';
import AdminAddQuestion from './pages/AdminAddQuestion.jsx';
import UserQuizzes from './pages/UserQuizzes.jsx';
import TakeQuiz from './pages/TakeQuiz.jsx';
import AttemptHistory from './pages/AttemptHistory.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import NavBar from './components/NavBar.jsx';


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/admin/quizzes"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminQuizzes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/quizzes/new"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminCreateQuiz />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/quizzes/:quizId/questions/new"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminAddQuestion />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/quizzes"
        element={
          <ProtectedRoute requiredRole="user">
            <UserQuizzes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user/attempts"
        element={
          <ProtectedRoute requiredRole="user">
            <AttemptHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user/quizzes/:quizId/take"
        element={
          <ProtectedRoute requiredRole="user">
            <TakeQuiz />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

