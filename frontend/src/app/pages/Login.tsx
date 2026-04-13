import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';
import { Eye, EyeOff } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const result = await login(email, password);
      if (result.success) {
        // Check if user needs to reset password
        const resultWithReset = result as any;
        if (resultWithReset.requiresPasswordReset) {
          navigate('/reset-password', { replace: true });
          return;
        }
        
        // Redirect admin to admin dashboard, customers to their intended page
        if (result.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate(from, { replace: true });
        }
      } else {
        // Display specific error messages based on error type
        const resultWithErrors = result as any;
        if (resultWithErrors.errorType === 'email') {
          setError(resultWithErrors.message || 'Email not found');
        } else if (resultWithErrors.errorType === 'password') {
          setError(resultWithErrors.message || 'Incorrect password');
        } else if (resultWithErrors.errorType === 'deactivated') {
          setError(resultWithErrors.message || 'Account deactivated');
        } else if (resultWithErrors.errorType === 'email_not_verified') {
          setError(resultWithErrors.message || 'Please verify your email before logging in.');
        } else if (resultWithErrors.errorType === 'network') {
          setError(resultWithErrors.message || 'Network error. Please try again.');
        } else {
          setError(resultWithErrors.message || 'Login failed. Please try again.');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-[#FFF5F9] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link to="/" className="flex items-center justify-center space-x-2 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-[#F8C8DC] to-[#D4A5B8] rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span
                className="text-2xl font-bold bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] bg-clip-text text-transparent"
                style={{ fontFamily: "'Georgia', 'Times New Roman', serif", fontStyle: 'italic' }}
              >
                KeruBelle
              </span>
              <span className="text-xs text-[#D4A5B8] -mt-1">Luxury Handbags</span>
            </div>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
          <p className="mt-2 text-gray-600">Sign in to your account</p>
        </div>

        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-700">{error}</div>
            {error.includes('verify your email') && (
              <div className="mt-2 text-sm text-red-700 space-y-2">
                <div>
                  <Link to="/verify-email" className="underline hover:text-red-800 block">
                    Resend verification email
                  </Link>
                </div>
                <div>
                  <Link to="/verify-code" className="underline hover:text-red-800 block">
                    Enter verification code
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F8C8DC] focus:z-10 sm:text-sm"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F8C8DC] focus:z-10 sm:text-sm pr-12"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="flex justify-end mt-1">
                <Link to="/forgot-password" className="text-xs text-[#F8C8DC] hover:text-[#D4A5B8] font-medium">
                  Forgot your password?
                </Link>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-[#F8C8DC] to-[#D4A5B8] hover:from-[#F8C8DC]/90 hover:to-[#D4A5B8]/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#F8C8DC] transition-all"
            >
              Sign in
            </button>
          </div>
        </form>

        <div className="text-center text-sm text-gray-600">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-[#F8C8DC] hover:text-[#D4A5B8]">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}