import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../lib/api';

export default function ProtectedRoute({ requiredRole, children }) {
  const [state, setState] = useState({ loading: true, user: null });

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        const userData = await api.auth.me();
        if (!mounted) return;
        setState({ loading: false, user: userData.user });
      } catch {
        if (!mounted) return;
        setState({ loading: false, user: null });
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  if (state.loading) return <div className="p-6">Loading...</div>;
  if (!state.user) return <Navigate to="/login" replace />;
  if (state.user.role !== requiredRole) return <Navigate to="/login" replace />;

  return children;
}

