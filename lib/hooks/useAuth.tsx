'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onIdTokenChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/client';

// Definizione del tipo per il context
interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
}

// Creazione del Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider Component
interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Listener "premium" per gestire automaticamente il refresh del token
    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      try {
        if (user) {
          const idToken = await user.getIdToken();
          setUser(user);
          setToken(idToken);
          // Set session cookie so middleware can protect routes server-side
          const secure = window.location.protocol === 'https:' ? '; Secure' : '';
          document.cookie = `session=1; path=/; SameSite=Strict; Max-Age=3600${secure}`;
        } else {
          setUser(null);
          setToken(null);
          // Clear session cookie on logout
          document.cookie = 'session=; path=/; Max-Age=0';
        }
      } catch (error) {
        console.error('Errore nel recupero del token:', error);
        setUser(null);
        setToken(null);
        document.cookie = 'session=; path=/; Max-Age=0';
      } finally {
        setIsLoading(false);
      }
    });

    // Cleanup function per rimuovere il listener
    return () => unsubscribe();
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizzato per consumare il context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth deve essere utilizzato all\'interno di un AuthProvider');
  }
  
  return context;
};