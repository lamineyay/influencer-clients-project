'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'client' | 'influencer' | 'admin';
  avatar?: string;
  profile?: any;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Vérifier si un utilisateur est déjà connecté au chargement
    const initializeAuth = async () => {
      console.log('[Auth] Initializing auth...');
      const token = localStorage.getItem('influmarket_token');
      const storedUser = localStorage.getItem('influmarket_user');
      
      console.log('[Auth] Token exists:', !!token);
      console.log('[Auth] Stored user exists:', !!storedUser);
      
      if (token && storedUser) {
        try {
          // First, set the user from localStorage immediately (faster UI)
          const userData = JSON.parse(storedUser);
          console.log('[Auth] Setting user from localStorage:', userData.email);
          setUser(userData);
          setIsLoading(false); // Set loading false immediately so UI shows
          
          // Then verify token with backend in background (optional, for fresh data)
          console.log('[Auth] Verifying token with backend...');
          const response = await authApi.getMe();
          console.log('[Auth] Backend response:', response.success);
          if (response.success && response.data) {
            // Update with fresh data from backend
            console.log('[Auth] Updating user with fresh backend data');
            setUser(response.data as User);
            localStorage.setItem('influmarket_user', JSON.stringify(response.data));
          }
          // If verification fails, keep user logged in with cached data
          // Only explicit 401 Unauthorized will trigger logout
        } catch (error) {
          console.error('[Auth] Error verifying token:', error);
          // Keep the user logged in with cached data
        }
      } else {
        console.log('[Auth] No token or user found, setting loading false');
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('[Auth] Attempting login for:', email);
      const response = await authApi.login(email, password) as any;
      
      console.log('[Auth] Login response:', response);
      
      if (response.success) {
        // Extract token and user - backend returns them in data
        const token = response.data?.token || response.token;
        const userData = response.data?.user || response.data;
        
        console.log('[Auth] Token:', !!token);
        console.log('[Auth] User data:', userData);
        
        if (token && userData) {
          setUser(userData as User);
          localStorage.setItem('influmarket_token', token);
          localStorage.setItem('influmarket_user', JSON.stringify(userData));
          console.log('[Auth] Login successful, token and user saved');
          return { success: true };
        } else {
          console.error('[Auth] Missing token or user data');
          return { success: false, error: 'Données de connexion incomplètes' };
        }
      } else {
        console.error('[Auth] Login failed:', response.message);
        return { success: false, error: response.message || 'Erreur de connexion' };
      }
    } catch (error: any) {
      console.error('[Auth] Login error:', error);
      return { success: false, error: error.message || 'Une erreur est survenue' };
    }
  };

  const logout = () => {
    console.log('[Auth] Logging out...');
    setUser(null);
    localStorage.removeItem('influmarket_token');
    localStorage.removeItem('influmarket_user');
    // Redirect to login page
    router.push('/login');
  };

  const refreshUser = async () => {
    try {
      const response = await authApi.getMe();
      if (response.success && response.data) {
        setUser(response.data as User);
        localStorage.setItem('influmarket_user', JSON.stringify(response.data));
      }
    } catch (error) {
      console.error('Erreur lors du rafraîchissement de l\'utilisateur:', error);
    }
  };

  const value = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    isLoading,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
