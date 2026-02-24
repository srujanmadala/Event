import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

console.log('🔧 Supabase Configuration:');
console.log('  URL:', supabaseUrl);
console.log('  Key present:', !!supabaseAnonKey);
console.log('  Key length:', supabaseAnonKey.length);
console.log('  URL valid:', supabaseUrl.startsWith('https://') && supabaseUrl.includes('.supabase.co'));

// Test network connectivity to Supabase
if (supabaseUrl) {
  fetch(supabaseUrl + '/rest/v1/')
    .then(response => {
      console.log('🌐 Supabase reachability test:', {
        status: response.status,
        ok: response.ok,
        statusText: response.statusText
      });
    })
    .catch(error => {
      console.error('❌ Supabase NOT reachable:', error.message);
      console.error('   This means the project URL is invalid or the project doesn\'t exist');
      console.error('   Please create a new Supabase project at https://supabase.com');
    });
}

// Check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return (
    supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    supabaseUrl.includes('.supabase.co') &&
    supabaseAnonKey.length > 20
  );
};

// Create Supabase client without strict typing to avoid type issues
export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Helper function to get current user
export const getCurrentUser = async () => {
  if (!supabase) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) {
    console.error('Error getting current user:', error);
    return null;
  }
  
  return user;
};

// Helper function to sign up
export const signUp = async (email: string, password: string, fullName?: string) => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  console.log('🔐 Attempting signup with:', { email, hasPassword: !!password, fullName });
  console.log('📡 Supabase URL:', supabaseUrl);

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    console.log('✅ Signup response:', { 
      hasData: !!data, 
      hasUser: !!data?.user,
      hasError: !!error,
      errorMessage: error?.message,
      errorStatus: error?.status 
    });

    if (error) {
      console.error('❌ Supabase signup error details:', {
        message: error.message,
        status: error.status,
        name: error.name,
      });
      throw error;
    }
    
    return data;
  } catch (err: any) {
    console.error('❌ Network/fetch error:', {
      message: err.message,
      name: err.name,
      stack: err.stack?.split('\n')[0],
    });
    throw err;
  }
};

// Helper function to sign in
export const signIn = async (email: string, password: string) => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

// Helper function to sign out
export const signOut = async () => {
  if (!supabase) return;
  
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

// Helper function to reset password
export const resetPassword = async (email: string) => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'eventpro://reset-password',
  });

  if (error) throw error;
};

// Helper function for Google OAuth
export const signInWithGoogle = async () => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: 'eventpro://auth/callback',
    },
  });

  if (error) throw error;
  return data;
};

// Helper function for Apple Sign In
export const signInWithApple = async () => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'apple',
    options: {
      redirectTo: 'eventpro://auth/callback',
    },
  });

  if (error) throw error;
  return data;
};

// Helper function to send OTP to phone
export const signInWithPhone = async (phone: string) => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  const { data, error } = await supabase.auth.signInWithOtp({
    phone,
  });

  if (error) throw error;
  return data;
};

// Helper function to verify OTP
export const verifyOtp = async (phone: string, token: string) => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please add your credentials to .env file.');
  }

  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: 'sms',
  });

  if (error) throw error;
  return data;
};

// Helper function to update user profile
export const updateUserProfile = async (userId: string, updates: {
  full_name?: string;
  phone?: string;
  avatar_url?: string;
}) => {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Mock data for development when Supabase is not configured
export const mockUser = {
  id: '1',
  email: 'demo@example.com',
  full_name: 'Demo User',
  phone: '+1234567890',
  avatar_url: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const mockEvents = [
  {
    id: '1',
    title: 'Birthday Party',
    description: 'Celebrating my 30th birthday with friends and family',
    event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Central Park, NYC',
    occasion_type: 'birthday',
    budget_total: 2000,
    surprise_flag: false,
    status: 'planning' as const,
    checklist: [
      { id: '1', title: 'Book venue', completed: true, description: 'Reserve pavilion at Central Park' },
      { id: '2', title: 'Order cake', completed: false, description: 'Chocolate cake for 20 people' },
      { id: '3', title: 'Send invitations', completed: false, description: 'Digital invites via email' },
    ],
    participants: ['John Doe', 'Jane Smith', 'Mike Johnson'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: '1',
  },
  {
    id: '2',
    title: 'Wedding Anniversary',
    description: 'Celebrating 10 years of marriage',
    event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'The Grand Hotel',
    occasion_type: 'anniversary',
    budget_total: 5000,
    surprise_flag: true,
    status: 'confirmed' as const,
    checklist: [
      { id: '1', title: 'Book restaurant', completed: true, description: 'Private dining room' },
      { id: '2', title: 'Arrange flowers', completed: false, description: 'Red roses centerpieces' },
    ],
    participants: ['Sarah Wilson', 'Tom Brown'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    user_id: '1',
  },
];

// Note: Vendor data is now fetched from Supabase database
// See src/store/slices/vendorsSlice.ts for implementation
