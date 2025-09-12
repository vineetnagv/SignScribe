import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Mail, Lock, User, Loader2, ArrowLeft, Shield, ShieldCheck, Accessibility } from 'lucide-react';
import { GradientButton } from '../components/ui/gradient-button';
import { SignScribeLogo } from '../components/ui/SignScribeLogo';
import { AuthMarketingPanel } from '../components/auth/AuthMarketingPanel';
import { GoogleAuthButton } from '../components/auth/GoogleAuthButton';
import { PasswordStrengthIndicator, meetsMinimumRequirements } from '../components/ui/PasswordStrengthIndicator';
import { useAuth } from '../hooks/useAuth';
import { useAppSelector } from '../store';

interface SignUpForm {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export const SignUp: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const { isAuthenticated, isLoading, error } = useAppSelector(state => state.user);
  
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm<SignUpForm>();
  const password = watch('password', '');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);


  const onSubmit = async (data: SignUpForm) => {
    if (!meetsMinimumRequirements(data.password)) {
      return;
    }
    const result = await signUp(data.email, data.password, data.fullName);
    if (result.data && !result.error) {
      navigate('/dashboard');
    }
  };


  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 flex">
      {/* Marketing Panel - Left 3/5 */}
      <AuthMarketingPanel isSignUp={true} />
      
      {/* Sign Up Form - Right 2/5 */}
      <div className="w-full lg:w-2/5 flex flex-col justify-center px-6 py-12 lg:px-8">
        <div className="mx-auto w-full max-w-md" id="signup-form-container">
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
              Create your account
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Join thousands breaking communication barriers with AI
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Sign Up form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Full Name field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                <input
                  {...register('fullName', {
                    required: 'Full name is required',
                    minLength: {
                      value: 2,
                      message: 'Name must be at least 2 characters',
                    },
                  })}
                  type="text"
                  autoComplete="name"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter your full name"
                />
              </div>
              {errors.fullName && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.fullName.message}</p>
              )}
            </div>

            {/* Email field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  type="email"
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Password field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                <input
                  {...register('password', {
                    required: 'Password is required',
                    validate: value => meetsMinimumRequirements(value) || 'Password must meet minimum requirements',
                  })}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Create a password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.password.message}</p>
              )}
              
              {/* Password Strength Indicator */}
              <PasswordStrengthIndicator password={password} showRequirements={true} />
            </div>

            {/* Confirm Password field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-gray-500" />
                <input
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: value => value === password || 'Passwords do not match',
                  })}
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms and Privacy */}
            <div className="text-sm text-gray-600 dark:text-gray-400">
              By creating an account, you agree to our{' '}
              <button type="button" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                Terms of Service
              </button>{' '}
              and{' '}
              <button type="button" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                Privacy Policy
              </button>
            </div>

            {/* Create Account button */}
            <GradientButton
              type="submit"
              disabled={isSubmitting || isLoading || !meetsMinimumRequirements(password)}
              variant="variant"
              className="w-full transform hover:scale-[1.02] transition-transform duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-lg"
            >
              <div className="flex items-center justify-center space-x-2">
                {(isSubmitting || isLoading) && (
                  <Loader2 className="h-5 w-5 animate-spin" />
                )}
                <span>{(isSubmitting || isLoading) ? 'Creating Account...' : 'Create Account'}</span>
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
          <GoogleAuthButton mode="signup" />

          {/* Sign in link */}
          <div className="mt-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-semibold transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>

          {/* Trust indicators */}
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-center space-x-6 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center space-x-1">
                <Shield className="h-3 w-3" />
                <span>Secure Registration</span>
              </span>
              <span className="flex items-center space-x-1">
                <ShieldCheck className="h-3 w-3" />
                <span>Privacy Protected</span>
              </span>
              <span className="flex items-center space-x-1">
                <Accessibility className="h-3 w-3" />
                <span>Accessible</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};