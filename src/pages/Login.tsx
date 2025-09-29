import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Mail, Lock, Loader2, ArrowLeft, Shield, ShieldCheck, Accessibility } from 'lucide-react';
import { AriaUtils, ScreenReaderUtils } from '../utils/accessibility';
import { GradientButton } from '../components/ui/gradient-button';
import { SignScribeLogo } from '../components/ui/SignScribeLogo';
import { AuthMarketingPanel } from '../components/auth/AuthMarketingPanel';
import { GoogleAuthButton } from '../components/auth/GoogleAuthButton';
import { useAuth } from '../hooks/useAuth';
import { useAppSelector } from '../store';
import { SimpleErrorBoundary } from '../components/ui/ErrorBoundary';
import { isValidEmail, checkRateLimit } from '../utils/validation';

interface LoginForm {
  email: string;
  password: string;
}

export const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const { isAuthenticated, isLoading, error } = useAppSelector(state => state.user);
  
  
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);


  const onSubmit = async (data: LoginForm) => {
    // Input sanitization
    const sanitizedEmail = data.email.trim();
    const sanitizedPassword = data.password.trim();

    // Basic security validations
    if (sanitizedEmail.length > 254 || sanitizedPassword.length > 128) {
      ScreenReaderUtils.announceValidationError('Login', 'Input length exceeds maximum allowed.');
      return;
    }

    // Rate limiting - max 5 login attempts per minute
    if (!checkRateLimit('login-attempts', 5, 60000)) {
      ScreenReaderUtils.announceValidationError('Login', 'Too many login attempts. Please wait before trying again.');
      return;
    }

    // Validate email format with enhanced security
    if (!isValidEmail(sanitizedEmail)) {
      ScreenReaderUtils.announceValidationError('Email', 'Please enter a valid email address.');
      return;
    }

    // Additional password security checks
    if (!sanitizedPassword || sanitizedPassword.length < 1) {
      ScreenReaderUtils.announceValidationError('Password', 'Password is required.');
      return;
    }


    ScreenReaderUtils.announceLoading('Signing in, please wait');

    try {
      const result = await signIn(sanitizedEmail, sanitizedPassword);
      ScreenReaderUtils.clearLoading();

      if (result.data && !result.error) {
        ScreenReaderUtils.announceSuccess('Successfully signed in. Redirecting to dashboard.');
        navigate('/dashboard');
      }
    } catch (error) {
      ScreenReaderUtils.clearLoading();
      ScreenReaderUtils.announceValidationError('Login', 'An error occurred during sign in. Please try again.');
    }
  };



  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex">
      {/* Marketing Panel - Left 3/5 */}
      <SimpleErrorBoundary fallback="Marketing panel failed to load">
        <AuthMarketingPanel isSignUp={false} />
      </SimpleErrorBoundary>
      
      {/* Login Form - Right 2/5 */}
      <div className="w-full lg:w-2/5 flex flex-col justify-center px-6 py-12 lg:px-8">
        <div className="mx-auto w-full max-w-md" id="login-form-container">
          {/* Mobile back button */}
          <div className="lg:hidden mb-6">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          </div>

          {/* Mobile logo and branding */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 rounded-lg p-3">
                <SignScribeLogo width={40} height={40} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SignScribe</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">Breaking Communication Barriers</p>
              </div>
            </div>
          </div>

          {/* Form header */}
          <div className="text-center lg:text-left mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome back
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Sign in to continue your communication journey
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div
              className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
              role="alert"
              aria-live="assertive"
            >
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Login form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
            role="form"
            aria-labelledby="login-form-title"
            noValidate
          >
            <h3 id="login-form-title" className="sr-only">Login Form</h3>
            {/* Email field */}
            <div>
              <label
                htmlFor="email-input"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  id="email-input"
                  type="email"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter your email"
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  aria-invalid={errors.email ? 'true' : 'false'}
                  aria-required="true"
                />
              </div>
              {errors.email && (
                <p
                  id="email-error"
                  className="mt-2 text-sm text-red-600 dark:text-red-400"
                  role="alert"
                  aria-live="polite"
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password field */}
            <div>
              <label
                htmlFor="password-input"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" aria-hidden="true" />
                <input
                  {...register('password', {
                    required: 'Password is required',
                  })}
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter your password"
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  aria-invalid={errors.password ? 'true' : 'false'}
                  aria-required="true"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                </button>
              </div>
              {errors.password && (
                <p
                  id="password-error"
                  className="mt-2 text-sm text-red-600 dark:text-red-400"
                  role="alert"
                  aria-live="polite"
                >
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Forgot password link */}
            <div className="text-right">
              <button
                type="button"
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                aria-label="Reset password - opens password recovery form"
              >
                Forgot your password?
              </button>
            </div>

            {/* Sign in button */}
            <GradientButton
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full transform hover:scale-[1.02] transition-transform duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg"
            >
              <div className="flex items-center justify-center space-x-2">
                {(isSubmitting || isLoading) && (
                  <Loader2 className="h-5 w-5 animate-spin" />
                )}
                <span>{(isSubmitting || isLoading) ? 'Signing in...' : 'Sign in'}</span>
              </div>
            </GradientButton>
          </form>

          {/* Divider */}
          <div className="mt-6 mb-6">
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
              <span className="flex-shrink mx-4 text-sm text-gray-500 dark:text-gray-400">or</span>
              <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
            </div>
          </div>

          {/* Google Auth Button */}
          <GoogleAuthButton mode="signin" />

          {/* Sign up link */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold transition-colors"
              >
                Sign up
              </Link>
            </p>
          </div>

          {/* Trust indicators */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-center space-x-6 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center space-x-1 touch-target-parent">
                <Shield className="h-3 w-3" aria-hidden="true" />
                <span>Secure Login</span>
              </span>
              <span className="flex items-center space-x-1 touch-target-parent">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                <span>Privacy Protected</span>
              </span>
              <span className="flex items-center space-x-1 touch-target-parent">
                <Accessibility className="h-3 w-3" aria-hidden="true" />
                <span>Accessible</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};