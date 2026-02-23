import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserRole = 'admin' | 'customer';

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

// Admin credentials
const ADMIN_EMAIL = 'handbag@gmail.com';
const ADMIN_PASSWORD = 'Admin123';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; role?: UserRole }>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check if user is logged in on initial load
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; role?: UserRole }> => {
    try {
      // Check if admin credentials
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        const adminUser: User = {
          id: 'admin-001',
          email: ADMIN_EMAIL,
          name: 'Dinah Kerubo',
          role: 'admin',
        };
        setUser(adminUser);
        localStorage.setItem('user', JSON.stringify(adminUser));
        return { success: true, role: 'admin' };
      }

      // Regular customer login (any other credential for demo)
      const customerUser: User = {
        id: Math.random().toString(36).substring(7),
        email: email,
        name: email.split('@')[0],
        role: 'customer',
      };

      setUser(customerUser);
      localStorage.setItem('user', JSON.stringify(customerUser));
      return { success: true, role: 'customer' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false };
    }
  };

  const register = async (name: string, email: string, _password: string): Promise<boolean> => {
    try {
      const mockUser: User = {
        id: Math.random().toString(36).substring(7),
        email: email,
        name: name,
        role: 'customer',
      };

      setUser(mockUser);
      localStorage.setItem('user', JSON.stringify(mockUser));
      return true;
    } catch (error) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    register,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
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