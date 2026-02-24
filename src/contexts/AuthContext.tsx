import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, mockUser } from '../../lib/supabase';
import * as SupabaseAuth from '../../lib/supabase';

interface User {
  user_metadata: any;
  id: string;
  email: string;
  name?: string;
  phone?: string;
  onboardingCompleted?: boolean;
  preferences?: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInWithPhone: (phone: string) => Promise<void>;
  verifyPhoneOtp: (phone: string, otp: string) => Promise<void>;
  isAuthenticated: boolean;
  isSupabaseEnabled: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const isSupabaseEnabled = isSupabaseConfigured();

  useEffect(() => {
    checkAuthState();

    // Set up auth state listener if Supabase is configured
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('Auth state changed:', event);
          
          if (session?.user) {
            // Fetch user profile from database
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('id', session.user.id)
              .single();

            setUser({
              id: session.user.id,
              email: session.user.email || '',
              name: profile?.full_name || session.user.email || 'User',
              phone: profile?.phone || undefined,
              onboardingCompleted: profile?.onboarding_completed || false,
              preferences: profile?.profile_preferences || null,
              user_metadata: session.user.user_metadata || {},
            });
          } else {
            setUser(null);
          }
          
          setLoading(false);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const checkAuthState = async () => {
    try {
      console.log('Checking auth state...');
      
      if (!isSupabaseEnabled) {
        console.log('Supabase not configured, using mock mode');
        setLoading(false);
        return;
      }

      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // Fetch user profile
          const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();

          setUser({
            id: session.user.id,
            email: session.user.email || '',
            name: profile?.full_name || session.user.email || 'User',
            phone: profile?.phone || undefined,
            user_metadata: session.user.user_metadata || {},
          });
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error checking auth state:', error);
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      console.log('SignIn called with email:', email);
      
      if (!isSupabaseEnabled) {
        // Mock authentication for development
        console.log('Using mock authentication');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setUser({
          id: mockUser.id,
          email: email,
          name: mockUser.full_name,
          phone: mockUser.phone,
          user_metadata: {},
        });
        
        console.log('Mock user signed in');
        return;
      }

      // Real Supabase authentication
      const result = await SupabaseAuth.signIn(email, password);
      
      if (result.user) {
        // Fetch user profile
        const { data: profile } = await supabase!
          .from('users')
          .select('*')
          .eq('id', result.user.id)
          .single();

        setUser({
          id: result.user.id,
          email: result.user.email || '',
          name: profile?.full_name || result.user.email || 'User',
          phone: profile?.phone || undefined,
          user_metadata: result.user.user_metadata || {},
        });
      }
      
      console.log('User signed in successfully');
    } catch (error: any) {
      console.error('Sign in error:', error);
      throw new Error(error.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      setLoading(true);
      console.log('SignUp called with email:', email);
      
      if (!isSupabaseEnabled) {
        // Mock authentication for development
        console.log('Using mock authentication');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setUser({
          id: mockUser.id,
          email: email,
          name: name || mockUser.full_name,
          phone: mockUser.phone,
          user_metadata: {},
        });
        
        console.log('Mock user signed up');
        return;
      }

      // Real Supabase authentication
      const result = await SupabaseAuth.signUp(email, password, name);
      
      if (result.user) {
        // User profile is automatically created by database trigger
        setUser({
          id: result.user.id,
          email: result.user.email || '',
          name: name || result.user.email,
          user_metadata: result.user.user_metadata || {},
        });
      }
      
      console.log('User signed up successfully');
    } catch (error: any) {
      console.error('Sign up error:', error);
      throw new Error(error.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      console.log('SignOut called');
      
      if (isSupabaseEnabled && supabase) {
        await SupabaseAuth.signOut();
      }
      
      setUser(null);
      console.log('User signed out successfully');
    } catch (error: any) {
      console.error('Sign out error:', error);
      throw new Error(error.message || 'Failed to sign out');
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      if (!isSupabaseEnabled) {
        // Mock password reset
        console.log('Mock password reset for:', email);
        await new Promise(resolve => setTimeout(resolve, 1000));
        return;
      }

      await SupabaseAuth.resetPassword(email);
      console.log('Password reset email sent');
    } catch (error: any) {
      console.error('Reset password error:', error);
      throw new Error(error.message || 'Failed to send reset email');
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      console.log('Google Sign In called');
      
      if (!isSupabaseEnabled) {
        // Mock Google authentication
        console.log('Using mock Google authentication');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setUser({
          id: mockUser.id,
          email: 'google.user@gmail.com',
          name: 'Google User',
          user_metadata: {},
        });
        
        console.log('Mock Google user signed in');
        return;
      }

      await SupabaseAuth.signInWithGoogle();
      console.log('Google sign in initiated');
    } catch (error: any) {
      console.error('Google sign in error:', error);
      throw new Error(error.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  const signInWithApple = async () => {
    try {
      setLoading(true);
      console.log('Apple Sign In called');
      
      if (!isSupabaseEnabled) {
        // Mock Apple authentication
        console.log('Using mock Apple authentication');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setUser({
          id: mockUser.id,
          email: 'apple.user@icloud.com',
          name: 'Apple User',
          user_metadata: {},
        });
        
        console.log('Mock Apple user signed in');
        return;
      }

      await SupabaseAuth.signInWithApple();
      console.log('Apple sign in initiated');
    } catch (error: any) {
      console.error('Apple sign in error:', error);
      throw new Error(error.message || 'Failed to sign in with Apple');
    } finally {
      setLoading(false);
    }
  };

  const signInWithPhone = async (phone: string) => {
    try {
      setLoading(true);
      console.log('Phone Sign In called with:', phone);
      
      if (!isSupabaseEnabled) {
        // Mock phone authentication
        console.log('Using mock phone authentication');
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('Mock OTP sent to:', phone);
        return;
      }

      await SupabaseAuth.signInWithPhone(phone);
      console.log('OTP sent to phone');
    } catch (error: any) {
      console.error('Phone sign in error:', error);
      throw new Error(error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const verifyPhoneOtp = async (phone: string, otp: string) => {
    try {
      setLoading(true);
      console.log('Verifying OTP for phone:', phone);
      
      if (!isSupabaseEnabled) {
        // Mock OTP verification
        console.log('Using mock OTP verification');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setUser({
          id: mockUser.id,
          email: `${phone}@phone.user`,
          name: 'Phone User',
          phone: phone,
          user_metadata: {},
        });
        
        console.log('Mock phone user signed in');
        return;
      }

      const result = await SupabaseAuth.verifyOtp(phone, otp);
      
      if (result.user) {
        // Fetch or create user profile
        const { data: profile } = await supabase!
          .from('users')
          .select('*')
          .eq('id', result.user.id)
          .single();

        setUser({
          id: result.user.id,
          email: result.user.email || `${phone}@phone.user`,
          name: profile?.full_name || 'User',
          phone: result.user.phone || phone,
          user_metadata: result.user.user_metadata || {},
        });
      }
      
      console.log('Phone user verified and signed in');
    } catch (error: any) {
      console.error('OTP verification error:', error);
      throw new Error(error.message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    signInWithGoogle,
    signInWithApple,
    signInWithPhone,
    verifyPhoneOtp,
    isAuthenticated: !!user,
    isSupabaseEnabled,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};