import React from 'react';
import { useAppSelector } from '../../store';
import { UserType } from '../../types';
import { Users, Heart, GraduationCap, Search, Globe, BookOpen, BarChart, Lightbulb } from 'lucide-react';

export const StakeholderInterface: React.FC = () => {
  const { currentUser } = useAppSelector(state => state.user);
  const userType = currentUser?.userType || 'primary_user';

  const interfaces: Record<UserType, {
    title: string;
    description: string;
    icon: React.ReactNode;
    features: string[];
    color: string;
  }> = {
    primary_user: {
      title: 'Sign Language User Interface',
      description: 'Optimized for Deaf and Hard-of-hearing Community',
      icon: <Users className="h-6 w-6" aria-hidden="true" />,
      features: [
        'Large, high-contrast visual elements',
        'One-touch recording and emergency communication',
        'Customizable interface with gesture navigation',
        'Personal sign dictionary and variations',
        'Visual feedback for all interactions',
      ],
      color: 'bg-blue-50 border-blue-200 text-blue-800'
    },
    communication_partner: {
      title: 'Communication Partner Interface',
      description: 'For Family, Friends, and Colleagues',
      icon: <Heart className="h-6 w-6" aria-hidden="true" />,
      features: [
        'Two-way conversation interface',
        'Basic sign language learning tools',
        'Response suggestions and context awareness',
        'Cultural sensitivity guidance',
        'Simplified interaction mode',
      ],
      color: 'bg-green-50 border-green-200 text-green-800'
    },
    educator: {
      title: 'Educator Dashboard',
      description: 'For Teachers and Service Providers',
      icon: <GraduationCap className="h-6 w-6" aria-hidden="true" />,
      features: [
        'Student progress tracking and analytics',
        'Curriculum integration tools',
        'Batch translation processing',
        'FERPA/HIPAA compliant data handling',
        'Professional reporting tools',
      ],
      color: 'bg-purple-50 border-purple-200 text-purple-800'
    },
    researcher: {
      title: 'Research Platform',
      description: 'For Language Professionals and Researchers',
      icon: <Search className="h-6 w-6" aria-hidden="true" />,
      features: [
        'Advanced analytics and linguistic analysis',
        'Data export tools for research',
        'Model performance metrics',
        'Annotation and correction interface',
        'Collaborative research workspace',
      ],
      color: 'bg-orange-50 border-orange-200 text-orange-800'
    },
    general_public: {
      title: 'Public Interface',
      description: 'Learning and Awareness Platform',
      icon: <Globe className="h-6 w-6" aria-hidden="true" />,
      features: [
        'Interactive demonstration mode',
        'Sign language awareness education',
        'Community stories and testimonials',
        'Accessibility information hub',
        'Guided tutorials for beginners',
      ],
      color: 'bg-gray-50 border-gray-200 text-gray-800'
    }
  };

  const currentInterface = interfaces[userType];

  const getQuickActions = (type: UserType) => {
    switch (type) {
      case 'primary_user':
        return [
          { icon: <Users className="h-4 w-4" />, label: 'Quick Phrases', action: () => {} },
          { icon: <BookOpen className="h-4 w-4" />, label: 'Personal Dictionary', action: () => {} },
        ];
      case 'communication_partner':
        return [
          { icon: <Heart className="h-4 w-4" />, label: 'Learn Basic Signs', action: () => {} },
          { icon: <Lightbulb className="h-4 w-4" />, label: 'Response Tips', action: () => {} },
        ];
      case 'educator':
        return [
          { icon: <BarChart className="h-4 w-4" />, label: 'Student Analytics', action: () => {} },
          { icon: <GraduationCap className="h-4 w-4" />, label: 'Class Management', action: () => {} },
        ];
      case 'researcher':
        return [
          { icon: <Search className="h-4 w-4" />, label: 'Data Analysis', action: () => {} },
          { icon: <BarChart className="h-4 w-4" />, label: 'Model Metrics', action: () => {} },
        ];
      default:
        return [
          { icon: <Globe className="h-4 w-4" />, label: 'Try Demo', action: () => {} },
          { icon: <BookOpen className="h-4 w-4" />, label: 'Learn More', action: () => {} },
        ];
    }
  };

  const quickActions = getQuickActions(userType);

  // Hide interface card for primary_user to clean up dashboard
  if (userType === 'primary_user') {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Interface Info Card */}
      <div className={`rounded-xl border-2 p-6 ${currentInterface.color}`}>
        <div className="flex items-center space-x-3 mb-4">
          {currentInterface.icon}
          <div>
            <h3 className="text-lg font-semibold">{currentInterface.title}</h3>
            <p className="text-sm opacity-75">{currentInterface.description}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="font-medium">Optimized Features:</h4>
          <ul className="text-sm space-y-1">
            {currentInterface.features.map((feature, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="text-current mt-1.5">•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.action}
            className="flex items-center space-x-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <div className="bg-blue-100 p-2 rounded-lg">
              {action.icon}
            </div>
            <span className="font-medium text-gray-900">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};