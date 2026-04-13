import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { CheckCircle2, Mail } from 'lucide-react';

// Define the API base URL
const API_BASE_URL = 'http://localhost:3000/api';

export function VerifyCode() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !otp.trim()) {
      setMessage('Please enter both email and verification code');
      setStatus('error');
      return;
    }

    // Ensure OTP is exactly 6 digits
    if (!/^\d{6}$/.test(otp)) {
      setMessage('Verification code must be 6 digits');
      setStatus('error');
      return;
    }

    setLoading(true);
    setStatus('verifying');
    
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() })
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage('✅ Email verified successfully! Redirecting...');
        
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setStatus('error');
        setMessage(data.error || 'Verification failed. Please check your code and try again.');
        
        if (data.code === 'OTP_EXPIRED') {
          setMessage('Code expired. Please request a new one.');
        }
      }
    } catch (error) {
      setStatus('error');
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email.trim()) {
      setMessage('Please enter your email address first');
      setStatus('error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('✅ New verification code sent! Check your email.');
        setOtp(''); // Clear previous OTP
        setStatus('idle');
        
        // In development, show the OTP for testing
        if (data.otp) {
          console.log('🔐 Your verification code:', data.otp);
          setMessage(`✅ New code sent! Check your email. (Code: ${data.otp})`);
        }
      } else {
        setMessage(data.error || 'Failed to resend code');
        setStatus('error');
      }
    } catch (error) {
      setMessage('Network error. Please try again.');
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        <Card className="shadow-lg border-pink-200">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-16 h-16 bg-gradient-to-br from-pink-400 to-rose-500 rounded-full flex items-center justify-center">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-pink-900">Enter Verification Code</CardTitle>
            <CardDescription>
              Enter the 6-digit code sent to your email
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {status === 'error' && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-800">{message}</AlertDescription>
              </Alert>
            )}

            {status === 'success' && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <AlertDescription className="text-green-800">{message}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-pink-900">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading || status === 'success'}
                  className="border-pink-200 focus:border-pink-400 focus:ring-pink-400"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="otp" className="text-pink-900">6-Digit Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setOtp(value);
                  }}
                  disabled={loading || status === 'success'}
                  className="border-pink-200 focus:border-pink-400 focus:ring-pink-400 text-center text-2xl tracking-widest"
                  required
                />
                <p className="text-xs text-pink-600">
                  Check your email for the 6-digit code. It expires in 15 minutes.
                </p>
              </div>

              <Button
                type="submit"
                disabled={loading || status === 'success'}
                className="w-full bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600"
              >
                {loading ? 'Verifying...' : status === 'success' ? 'Verified!' : 'Verify Email'}
              </Button>
            </form>

            <div className="text-center space-y-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleResendCode}
                disabled={loading || status === 'success'}
                className="border-pink-300 text-pink-700 hover:bg-pink-50"
              >
                Resend Code
              </Button>
              
              <p className="text-sm text-pink-600 mt-4">
                Already verified?{' '}
                <a href="/login" className="underline font-semibold hover:text-pink-800">
                  Log In
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
