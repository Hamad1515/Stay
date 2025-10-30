import { useEffect, useState } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import { MapPin, CheckCircle, XCircle } from 'lucide-react';

export default function AuthCallbackPage() {
  const { exchangeCodeForSessionToken } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await exchangeCodeForSessionToken();
        
        // Check if user has a profile
        const userResponse = await fetch('/api/users/me', { credentials: 'include' });
        const userData = await userResponse.json();
        
        setStatus('success');
        setTimeout(() => {
          if (userData.profile) {
            // User has profile, redirect based on role
            navigate(userData.profile.role === 'owner' ? '/owner/dashboard' : '/');
          } else {
            // New user, redirect to role selection
            navigate('/role-selection');
          }
        }, 2000);
      } catch (error) {
        console.error('Failed to exchange code for session token:', error);
        setStatus('error');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    };

    handleCallback();
  }, [exchangeCodeForSessionToken, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-2xl p-8 text-center">
        <div className="flex justify-center">
          <MapPin className="h-12 w-12 text-blue-600" />
        </div>
        
        {status === 'loading' && (
          <>
            <h2 className="text-2xl font-bold text-gray-900">
              Signing you in...
            </h2>
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
            <p className="text-gray-600">
              Please wait while we complete your sign-in process.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="flex justify-center">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Welcome to StaySpot!
            </h2>
            <p className="text-gray-600">
              You've been successfully signed in. Redirecting to your profile...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="flex justify-center">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              Sign-in Failed
            </h2>
            <p className="text-gray-600">
              There was an error signing you in. Redirecting back to login...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
