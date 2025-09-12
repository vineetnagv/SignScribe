import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

interface PasswordStrengthIndicatorProps {
  password: string;
  showRequirements?: boolean;
}

interface PasswordRequirement {
  id: string;
  label: string;
  test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (password) => password.length >= 8
  },
  {
    id: 'lowercase',
    label: 'At least one lowercase letter',
    test: (password) => /[a-z]/.test(password)
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter',
    test: (password) => /[A-Z]/.test(password)
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (password) => /\d/.test(password)
  },
  {
    id: 'special',
    label: 'At least one special character',
    test: (password) => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  }
];

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ 
  password, 
  showRequirements = true 
}) => {
  const metRequirements = requirements.filter(req => req.test(password));
  const strengthScore = metRequirements.length;
  const strengthPercentage = (strengthScore / requirements.length) * 100;

  const getStrengthColor = (score: number) => {
    if (score < 2) return 'bg-red-500';
    if (score < 3) return 'bg-orange-500';
    if (score < 4) return 'bg-yellow-500';
    if (score < 5) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const getStrengthLabel = (score: number) => {
    if (score < 2) return 'Very Weak';
    if (score < 3) return 'Weak';
    if (score < 4) return 'Fair';
    if (score < 5) return 'Good';
    return 'Strong';
  };

  const getStrengthTextColor = (score: number) => {
    if (score < 2) return 'text-red-600 dark:text-red-400';
    if (score < 3) return 'text-orange-600 dark:text-orange-400';
    if (score < 4) return 'text-yellow-600 dark:text-yellow-400';
    if (score < 5) return 'text-blue-600 dark:text-blue-400';
    return 'text-green-600 dark:text-green-400';
  };

  // Only show if password has some content
  if (!password) return null;

  return (
    <div className="mt-2 space-y-3">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
            Password Strength
          </span>
          <span className={`text-xs font-semibold ${getStrengthTextColor(strengthScore)}`}>
            {getStrengthLabel(strengthScore)}
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
          <div 
            className={`h-full transition-all duration-300 ease-out rounded-full ${getStrengthColor(strengthScore)}`}
            style={{ width: `${strengthPercentage}%` }}
          />
        </div>
      </div>

      {/* Requirements checklist */}
      {showRequirements && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
            Password Requirements:
          </p>
          <div className="space-y-1">
            {requirements.map((req) => {
              const isMet = req.test(password);
              return (
                <div key={req.id} className="flex items-center space-x-2">
                  {isMet ? (
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-gray-300 dark:text-gray-600 flex-shrink-0" />
                  )}
                  <span 
                    className={`text-xs ${
                      isMet 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {req.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Export the function to check if password meets minimum requirements
export const meetsMinimumRequirements = (password: string): boolean => {
  const requiredCount = 3; // Require at least 3 out of 5 criteria
  const metRequirements = requirements.filter(req => req.test(password));
  return metRequirements.length >= requiredCount && password.length >= 8;
};