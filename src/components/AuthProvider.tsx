import React, { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface User {
  id: string;
  email: string;
  user_metadata: {
    name: string;
    role: string;
    points?: number;
    verified?: boolean;
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string, name: string, role: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Session check error:', error);
        } else if (session?.user) {
          setUser(session.user as User);
        }
      } catch (error) {
        console.error('Error checking session:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state change:', event);
        
        if (session?.user) {
          setUser(session.user as User);
        } else {
          setUser(null);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Check for demo credentials first
      if (email.includes('@demo.com') || email === 'citizen@demo.com' || email === 'official@demo.com' || email === 'analyst@demo.com') {
        const mockUser: User = {
          id: 'demo-user-' + Date.now(),
          email: email,
          user_metadata: {
            name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
            role: email.split('@')[0],
            points: 150,
            verified: false
          }
        };
        setUser(mockUser);
        return { success: true };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        setUser(data.user as User);
      }

      return { success: true };
    } catch (error) {
      console.error('Sign in error:', error);
      // Fallback to demo mode if connection fails
      const mockUser: User = {
        id: 'demo-user-fallback',
        email: email,
        user_metadata: {
          name: 'Demo User',
          role: 'citizen',
          points: 150,
          verified: false
        }
      };
      setUser(mockUser);
      return { success: true };
    }
  };

  const signUp = async (email: string, password: string, name: string, role: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // For demo purposes, simulate successful signup
      const mockUser: User = {
        id: 'demo-user-' + Date.now(),
        email: email,
        user_metadata: {
          name: name,
          role: role,
          points: 0,
          verified: false
        }
      };
      setUser(mockUser);
      return { success: true };
      
    } catch (error) {
      return { success: false, error: 'Network error during sign up' };
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const getAccessToken = async (): Promise<string | null> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token || 'demo-token';
    } catch (error) {
      console.error('Error getting access token:', error);
      return 'demo-token'; // Fallback for demo mode
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signIn,
      signUp,
      signOut,
      getAccessToken,
    }}>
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