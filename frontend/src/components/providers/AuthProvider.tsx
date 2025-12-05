'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { useCurrentUser } from '@/hooks/api/useAuth';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { setAuth, logout, setLoading, token } = useAuthStore();
  const { data: user, isError, isLoading } = useCurrentUser();

  useEffect(() => {
    if (isLoading) {
      setLoading(true);
      return;
    }

    if (isError || !user) {
      if (token) {
        logout();
      }
      setLoading(false);
      return;
    }

    if (user && token) {
      setAuth(user, token);
    }
  }, [user, isError, isLoading, token, setAuth, logout, setLoading]);

  return <>{children}</>;
}

