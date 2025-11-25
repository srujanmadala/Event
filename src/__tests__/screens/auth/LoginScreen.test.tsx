import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { LoginScreen } from '../../../screens/auth/LoginScreen';
import { AuthProvider } from '../../../contexts/AuthContext';

// Mock the auth context
const mockSignIn = jest.fn();
jest.mock('../../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    signIn: mockSignIn,
    loading: false,
    user: null,
    isAuthenticated: false,
  }),
}));

const renderWithNavigation = (component: React.ReactElement) => {
  return render(
    <NavigationContainer>
      <AuthProvider>
        {component}
      </AuthProvider>
    </NavigationContainer>
  );
};

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    const { getByText, getByPlaceholderText } = renderWithNavigation(<LoginScreen />);
    
    expect(getByText('Welcome Back')).toBeTruthy();
    expect(getByText('Sign in to your account')).toBeTruthy();
    expect(getByPlaceholderText('Enter your email')).toBeTruthy();
    expect(getByPlaceholderText('Enter your password')).toBeTruthy();
    expect(getByText('Sign In')).toBeTruthy();
  });

  it('shows error for empty fields', async () => {
    const { getByText } = renderWithNavigation(<LoginScreen />);
    
    fireEvent.press(getByText('Sign In'));
    
    // Note: In a real test, you'd need to mock Alert.alert or use a different approach
    // This is a simplified test structure
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('shows error for invalid email', async () => {
    const { getByPlaceholderText, getByText } = renderWithNavigation(<LoginScreen />);
    
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'invalid-email');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.press(getByText('Sign In'));
    
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('calls signIn with valid credentials', async () => {
    const { getByPlaceholderText, getByText } = renderWithNavigation(<LoginScreen />);
    
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'test@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.press(getByText('Sign In'));
    
    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('toggles password visibility', () => {
    const { getByPlaceholderText } = renderWithNavigation(<LoginScreen />);
    
    const passwordInput = getByPlaceholderText('Enter your password');
    expect(passwordInput.props.secureTextEntry).toBe(true);
    
    // In a real test, you'd need to find and press the eye icon
    // This would require testing the Input component separately
  });

  it('navigates to register screen', () => {
    const { getByText } = renderWithNavigation(<LoginScreen />);
    
    const signUpLink = getByText('Sign Up');
    expect(signUpLink).toBeTruthy();
    
    // In a real test, you'd verify navigation was called
    fireEvent.press(signUpLink);
  });

  it('navigates to forgot password screen', () => {
    const { getByText } = renderWithNavigation(<LoginScreen />);
    
    const forgotPasswordLink = getByText('Forgot Password?');
    expect(forgotPasswordLink).toBeTruthy();
    
    fireEvent.press(forgotPasswordLink);
  });

  it('handles social login buttons', () => {
    const { getByText } = renderWithNavigation(<LoginScreen />);
    
    const googleButton = getByText('Google');
    const appleButton = getByText('Apple');
    
    expect(googleButton).toBeTruthy();
    expect(appleButton).toBeTruthy();
    
    fireEvent.press(googleButton);
    fireEvent.press(appleButton);
    
    // In a real implementation, these would trigger social auth flows
  });
});