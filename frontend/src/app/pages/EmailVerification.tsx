import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useAuth } from '../providers/AuthProvider';

// Define the API base URL consistently with other components
const API_BASE_URL = 'http://localhost:3000/api';

interface VerificationResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
  error?: string;
  code?: string;
}

export function EmailVerification() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { user, updateUserEmailVerified } = useAuth(); // Using updateUserEmailVerified to update user context after verification

  const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'idle'>('idle');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [manualToken, setManualToken] = useState('');
  const [tokenExpired, setTokenExpired] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Auto-verify if token is in URL
  useEffect(() => {
    if (token) {
      verifyToken(token);
    }
  }, [token]);

  const verifyToken = async (verificationToken: string) => {
    setStatus('verifying');
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: verificationToken })
      });

      const data: VerificationResponse = await response.json();

      if (response.ok) {
        setStatus('success');
        
        // Update user context to reflect email verification status
        if (user && updateUserEmailVerified) {
          updateUserEmailVerified(true);
        }
        
        setMessage('✅ Email verified successfully!');
        
        // If user is already logged in, redirect to dashboard, otherwise to login
        setTimeout(() => {
          if (user) {
            navigate('/dashboard'); // User is logged in, send to dashboard
          } else {
            navigate('/login'); // User not logged in, send to login
          }
        }, 2000);
      } else {
        setStatus('error');
        setMessage(data.error || 'Verification failed');
        if (data.code === 'TOKEN_EXPIRED') {
          setTokenExpired(true);
        }
      }
    } catch (error) {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  };

  const handleManualVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualToken.trim()) {
      setMessage('Please enter the verification token');
      setStatus('error');
      return;
    }
    verifyToken(manualToken);
  };

  const handleResendVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage('Please enter your email address');
      return;
    }

    setResendLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();

      if (response.ok) {
        setResendSuccess(true);
        setMessage('✅ Verification email sent! Check your inbox.');
        setTimeout(() => setResendSuccess(false), 5000);
      } else {
        setMessage(data.error || 'Failed to resend verification email');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  // Separate function to render the form content to avoid type narrowing issues
  const renderFormContent = () => {
    return (
      <div className="w-full min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 py-12 px-4">
        <div className="max-w-md mx-auto space-y-6">
          {/* Email Verification Header */}
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Verify Your Email</CardTitle>
              <CardDescription>
                Complete your registration to unlock your KeruBelle Handbags account
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {status === 'error' && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertDescription className="text-red-800">{message}</AlertDescription>
                </Alert>
              )}

              {/* Manual Token Input (if no token in URL) */}
              {!token && (
                <form onSubmit={handleManualVerification} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="token">Verification Code</Label>
                    <p className="text-xs text-gray-600">
                      Paste the verification code from your email
                    </p>
                    <Input
                      id="token"
                      type="text"
                      placeholder="Enter verification code"
                      value={manualToken}
                      onChange={(e) => setManualToken(e.target.value)}
                      disabled={status === 'verifying'}
                      className="font-mono text-sm"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700"
                    disabled={status === 'verifying' || !manualToken?.trim()}
                  >
                    {status === 'verifying' ? 'Verifying...' : 'Verify Email'}
                  </Button>
                </form>
              )}

              {/* Divider */}
              {!token && (
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-600">or</span>
                  </div>
                </div>
              )}

              {/* Resend Verification Email Form */}
              <form onSubmit={handleResendVerification} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <p className="text-xs text-gray-600">
                    {tokenExpired
                      ? 'Your verification link expired. Enter your email to receive a new one.'
                      : 'Enter your email to receive a verification code'}
                  </p>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={resendLoading}
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full"
                  disabled={resendLoading || !email.trim()}
                >
                  {resendLoading ? 'Sending...' : 'Send Verification Email'}
                </Button>
              </form>

              {resendSuccess && (
                <Alert className="border-green-200 bg-green-50">
                  <AlertDescription className="text-green-800">
                    ✅ Verification email sent! Check your inbox for the verification link.
                  </AlertDescription>
                </Alert>
              )}

              {/* Help Text */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <p className="text-sm font-medium text-blue-900">📧 Having trouble?</p>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Check your spam/junk folder</li>
                  <li>Verification links expire after 24 hours</li>
                  <li>Make sure you're using the correct email</li>
                </ul>
              </div>

              {/* Back to Login Link */}
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Already verified?{' '}
                  <button
                    onClick={() => navigate('/login')}
                    className="text-pink-600 hover:text-pink-700 font-medium underline"
                  >
                    Go to Login
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-gradient-to-br from-pink-50 to-rose-50 border-pink-200">
            <CardHeader>
              <CardTitle className="text-lg">Why verify your email?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-gray-700">
              <p>✓ Secure your account with a verified email</p>
              <p>✓ Receive order updates and promotions</p>
              <p>✓ Enable password recovery</p>
              <p>✓ Access exclusive KeruBelle offers</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // Main rendering logic
  if (status === 'verifying') {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-rose-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Verifying Email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
            </div>
            <p className="text-center text-gray-600">Please wait while we verify your email...</p>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  if (status === 'success') {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50">
        <Card className="w-full max-w-md border-green-200">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-green-600">✅ Success!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <AlertDescription className="text-green-800">{message}</AlertDescription>
            </Alert>
            <p className="text-center text-gray-600 text-sm">Redirecting you to continue your journey...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // For idle and error states, render the form content
  return renderFormContent();
}