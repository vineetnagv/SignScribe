import React from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { setSelectedLanguage } from '../../store/slices/translationSlice';
import { ChevronDown, Globe } from 'lucide-react';

export const LanguageSelector: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedLanguage } = useAppSelector(state => state.translation);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'Hindi' },
    { code: 'bn', name: 'Bengali' },
    { code: 'te', name: 'Telugu' },
    { code: 'mr', name: 'Marathi' },
    { code: 'ta', name: 'Tamil' },
    { code: 'gu', name: 'Gujarati' },
    { code: 'kn', name: 'Kannada' },
    { code: 'ml', name: 'Malayalam' },
    { code: 'pa', name: 'Punjabi' }
  ];

  const currentLanguage = languages.find(lang => lang.code === selectedLanguage)!;

  return (
    <div className="relative group">
      <button
        className="flex items-center space-x-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        aria-label="Select output language"
      >
        <Globe className="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" />
        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{currentLanguage.name}</span>
        <ChevronDown className="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" />
      </button>

      {/* Dropdown Menu */}
      <div className="absolute top-full right-0 mt-1 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
        <div className="p-2">
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Select Output Language
          </div>
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => dispatch(setSelectedLanguage(language.code))}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left ${
                selectedLanguage === language.code ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
              aria-label={`Select ${language.name} as output language`}
            >
              <span className="font-medium text-gray-900 dark:text-gray-100">{language.name}</span>
              {selectedLanguage === language.code && (
                <div className="ml-auto w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};