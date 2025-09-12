import React from 'react';
import { UserType } from '../../types';
import { useAppDispatch, useAppSelector } from '../../store';
import { updateUserType } from '../../store/slices/userSlice';
import { ChevronDown, Users, Heart } from 'lucide-react';

export const UserTypeSelector: React.FC = () => {
  const dispatch = useAppDispatch();
  const { currentUser } = useAppSelector(state => state.user);
  const currentUserType = currentUser?.userType || 'primary_user';

  const userTypes: Array<{
    value: UserType;
    label: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  }> = [
    {
      value: 'primary_user',
      label: 'Sign Language User',
      description: 'Deaf and Hard-of-hearing Community',
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      color: 'bg-blue-100 text-blue-800'
    },
    {
      value: 'communication_partner',
      label: 'Communication Partner',
      description: 'Family, Friends, Colleagues, Educators & Professionals',
      icon: <Heart className="h-4 w-4" aria-hidden="true" />,
      color: 'bg-green-100 text-green-800'
    }
  ];

  const currentType = userTypes.find(type => type.value === currentUserType)!;

  const handleUserTypeChange = (newType: UserType) => {
    dispatch(updateUserType(newType));
  };

  return (
    <div className="relative group">
      <button
        className="flex items-center space-x-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        aria-label="Select user type"
      >
        <div className={`px-2 py-1 rounded ${currentType.color} flex items-center space-x-1`}>
          {currentType.icon}
          <span className="text-sm font-medium">{currentType.label}</span>
        </div>
        <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" />
      </button>

      {/* Dropdown Menu */}
      <div className="absolute top-full left-0 mt-1 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <div className="p-2">
          {userTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => handleUserTypeChange(type.value)}
              className={`w-full flex items-start space-x-3 px-3 py-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left ${
                currentUserType === type.value ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
              aria-label={`Switch to ${type.label} interface`}
            >
              <div className={`px-2 py-1 rounded ${type.color} flex-shrink-0`}>
                {type.icon}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{type.label}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">{type.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};