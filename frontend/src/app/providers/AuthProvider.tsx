import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserRole = 'admin' | 'staff' | 'customer';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  isActive?: boolean;
}

// API base URL
const API_BASE_URL = 'http://localhost:3000/api';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; role?: UserRole }>;
  logout: () => void;
  register: (name: string, email: string, password: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  updateProfile?: (fullName: string, phone?: string) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on initial load
    const checkAuthStatus = async () => {
      const storedUser = localStorage.getItem('user');
      const storedToken = localStorage.getItem('token');
      
      if (storedUser && storedToken) {
        try {
          const userData = JSON.parse(storedUser);
          // Verify token with backend
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
              'Content-Type': 'application/json',
            },
          });
          
          if (response.ok) {
            setUser(userData);
          } else {
            // Token invalid, clear storage
            localStorage.removeItem('user');
            localStorage.removeItem('token');
          }
        } catch (error) {
          console.error('Error verifying auth status:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      }
      setIsLoading(false);
    };
    
    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string; role?: UserRole; errorType?: 'network' | 'email' | 'password' | 'deactivated' }> => {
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
        };
        
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', data.token);
        return { success: true, role: user.role };
      } else {
        // Handle specific error types
        let errorType: 'network' | 'email' | 'password' | 'deactivated' = 'network';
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
          }
        }
        
        return { success: false, message, errorType };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Network error. Please check your connection and try again.', errorType: 'network' };
    }
  };

  const register = async (name: string, email: string, password: string, phone?: string): Promise<{ success: boolean; message?: string }> => {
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
        };
        
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, message: data.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, message: 'Network error. Please try again.' };
    }
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('token');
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
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  };

  const updateProfile = async (fullName: string, phone?: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const token = localStorage.getItem('token');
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
          id: data.user.id,
          email: data.user.email,
          name: data.user.full_name || data.user.name || data.user.fullName,
          role: data.user.role as UserRole,
          phone: data.user.phone,
          isActive: data.user.is_active,
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return { success: true, message: 'Profile updated' };
      }

      return { success: false, message: data.error || data.message || 'Failed to update profile' };
    } catch (err) {
      console.error('updateProfile error:', err);
      return { success: false, message: 'Network error' };
    }
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isLoading,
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