import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';

export type UserRole = 'admin' | 'staff' | 'customer';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  isActive?: boolean;
  emailVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: UserRole; errorType?: string }>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
  updateProfile: (fullName: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; message?: string }>;
  updateUserEmailVerified: (verified: boolean) => void; // New function to update email verification status
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  isSaving: boolean;
  getToken: () => string | null;
  validateToken: () => Promise<boolean>;
}

// API base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Validation utilities
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];
  if (password.length < 6) errors.push('Password must be at least 6 characters');
  // Note: More strict validation can be added but might be too restrictive for UX
  if (!/[A-Z]/.test(password)) errors.push('Password must contain an uppercase letter');
  if (!/[0-9]/.test(password)) errors.push('Password must contain a number');
  return { valid: errors.length === 0, errors };
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const userRef = useRef<User | null>(null); // Use ref to avoid dependency issues in effects
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const tokenCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get stored token
  const getToken = useCallback((): string | null => {
    return localStorage.getItem('token');
  }, []);

  // Update email verification status in context
  const updateUserEmailVerified = useCallback((verified: boolean) => {
    const currentUser = userRef.current;
    if (currentUser) {
      const updatedUser = { ...currentUser, emailVerified: verified };
      setUser(updatedUser);
      userRef.current = updatedUser;
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  }, []);

  // Validate token with backend
  const validateToken = useCallback(async (): Promise<boolean> => {
    const token = getToken();
    if (!token) return false;

    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Update user info if it changed
        const userData: User = {
          id: data.id,
          email: data.email,
          name: data.full_name,
          role: data.role as UserRole,
          phone: data.phone,
          isActive: data.is_active,
          emailVerified: data.email_verified,
        };
        setUser(userData);
        userRef.current = userData;
        localStorage.setItem('user', JSON.stringify(userData));
        return true;
      } else if (response.status === 401 || response.status === 403) {
        // Token expired or invalid
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        return false;
      }
      return false;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }, [getToken]);

  // Check auth status on mount
  useEffect(() => {
    const checkAuthStatus = async () => {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');

      if (storedUser && storedToken) {
        try {
          JSON.parse(storedUser); // ensure stored user is valid JSON
          const isValid = await validateToken();

          // validateToken() already calls setUser with fresh data from the API.
          // We only need to clear on failure.
          if (!isValid) {
            setUser(null);
            userRef.current = null;
          }
        } catch (error) {
          console.error('Error verifying auth status:', error);
          setUser(null);
          userRef.current = null;
        }
      } else {
        userRef.current = null;
      }
      setIsLoading(false);
    };

    checkAuthStatus();
  }, [validateToken]);

  // Set up periodic token validation (every 5 minutes)
  // Uses a ref (not state) to avoid triggering re-renders that would recreate the interval.
  useEffect(() => {
    const token = getToken();
    if (user && token) {
      // Clear any existing interval before setting a new one
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
      }
      tokenCheckIntervalRef.current = setInterval(() => {
        validateToken();
      }, 5 * 60 * 1000); // 5 minutes
    } else {
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
        tokenCheckIntervalRef.current = null;
      }
    }
    return () => {
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
      }
    };
  }, [user, getToken, validateToken]);

  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; message?: string; role?: UserRole; errorType?: string; requiresPasswordReset?: boolean }> => {
    // Validate inputs
    if (!email || !password) {
      return { success: false, message: 'Email and password are required' };
    }

    if (!validateEmail(email)) {
      return { success: false, message: 'Please enter a valid email address' };
    }

    setIsSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const user: User = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.full_name,
          role: data.user.role as UserRole,
          phone: data.user.phone,
          isActive: data.user.is_active,
          emailVerified: data.user.email_verified,
        };

        setUser(user);
        userRef.current = user;
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', data.token);
        return { success: true, role: user.role, requiresPasswordReset: data.requiresPasswordReset };
      } else {
        // Handle specific error types
        let errorType: string = 'network';
        let message = data.error || 'Login failed';

        if (data.message) {
          if (data.message.includes('Email not found')) {
            errorType = 'email';
            message = 'No account found with this email address';
          } else if (data.message.includes('Incorrect password')) {
            errorType = 'password';
            message = 'Incorrect password. Please try again';
          } else if (data.message.includes('Account is deactivated')) {
            errorType = 'deactivated';
            message = 'This account has been deactivated';
          } else if (data.message.includes('Email not verified')) {
            errorType = 'email_not_verified';
            message = 'Please verify your email before logging in. Check your inbox for the verification link.';
          }
        }

        return { success: false, message, errorType };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error. Please check your connection and try again.', errorType: 'network' };
    } finally {
      setIsSaving(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, phone?: string): Promise<{ success: boolean; message?: string }> => {
    // Validate inputs
    if (!name || !email || !password) {
      return { success: false, message: 'All fields are required' };
    }

    if (!validateEmail(email)) {
      return { success: false, message: 'Please enter a valid email address' };
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return { success: false, message: passwordValidation.errors.join('. ') };
    }

    setIsSaving(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName: name, email, phone, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const user: User = {
          id: data.user.id,
          email: data.user.email,
          name: data.user.full_name,
          role: data.user.role as UserRole,
          phone: data.user.phone,
          emailVerified: data.user.email_verified,
        };

        setUser(user);
        userRef.current = user;
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', data.token);
        return { success: true, message: data.message || 'Registration successful' };
      } else {
        return { success: false, message: data.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    } finally {
      setIsSaving(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsSaving(true);
    try {
      const token = getToken();
      if (token) {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      userRef.current = null;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      if (tokenCheckIntervalRef.current) {
        clearInterval(tokenCheckIntervalRef.current);
        tokenCheckIntervalRef.current = null;
      }
      setIsSaving(false);
    }
  }, [getToken]);

  const updateProfile = useCallback(async (fullName: string, phone?: string): Promise<{ success: boolean; message?: string }> => {
    if (!fullName) {
      return { success: false, message: 'Full name is required' };
    }

    setIsSaving(true);
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ fullName, phone }),
      });

      const data = await response.json();
      if (response.ok) {
        const updatedUser: User = {
          id: data.user.id || data.id,
          email: data.user.email || data.email,
          name: data.user.full_name || data.full_name || data.name || fullName,
          role: (data.user.role || data.role) as UserRole,
          phone: data.user.phone || data.phone || phone,
          isActive: data.user.is_active || data.is_active,
        };
        setUser(updatedUser);
        userRef.current = updatedUser;
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return { success: true, message: 'Profile updated successfully' };
      }

      return { success: false, message: data.error || data.message || 'Failed to update profile' };
    } catch (err) {
      console.error('updateProfile error:', err);
      return { success: false, message: 'Network error' };
    } finally {
      setIsSaving(false);
    }
  }, [getToken]);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> => {
    // Validate inputs
    if (!currentPassword || !newPassword) {
      return { success: false, message: 'Both passwords are required' };
    }

    if (currentPassword === newPassword) {
      return { success: false, message: 'New password must be different from current password' };
    }

    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return { success: false, message: passwordValidation.errors.join('. ') };
    }

    setIsSaving(true);
    try {
      const token = getToken();
      const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await response.json();
      if (response.ok) {
        return { success: true, message: 'Password updated successfully' };
      }
      return { success: false, message: data.error || data.message || 'Failed to update password' };
    } catch (err) {
      console.error('changePassword error:', err);
      return { success: false, message: 'Network error' };
    } finally {
      setIsSaving(false);
    }
  }, [getToken]);

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    updateProfile,
    changePassword,
    updateUserEmailVerified, // Add the new function to the context
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isLoading,
    isSaving,
    getToken,
    validateToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
