import React, { useState, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { setSelectedLanguage } from '../../store/slices/translationSlice';
import { ChevronDown, Globe } from 'lucide-react';
import { FocusManager, AriaUtils, KeyboardNavigation } from '../../utils/accessibility';

export const LanguageSelector: React.FC = () => {
  const dispatch = useAppDispatch();
  const { selectedLanguage } = useAppSelector(state => state.translation);
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownId = AriaUtils.generateId('language-dropdown');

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

  const currentLanguage = languages.find(lang => lang.code === selectedLanguage) || languages[0];

  // Handle keyboard navigation and ESC key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      const items = dropdownRef.current?.querySelectorAll('[role="menuitem"]') as NodeListOf<HTMLElement>;
      if (!items) return;

      const newIndex = KeyboardNavigation.handleArrowKeys(event, items, focusedIndex, {
        onSelect: (index) => {
          dispatch(setSelectedLanguage(languages[index].code));
          setIsOpen(false);
          triggerRef.current?.focus();
        }
      });

      if (newIndex !== focusedIndex) {
        setFocusedIndex(newIndex);
      }

      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, focusedIndex, dispatch, languages]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setFocusedIndex(languages.findIndex(lang => lang.code === selectedLanguage));
    }
  };

  const handleLanguageSelect = (languageCode: string) => {
    dispatch(setSelectedLanguage(languageCode));
    setIsOpen(false);
    triggerRef.current?.focus();
    AriaUtils.updateLiveRegion('language-announcer', `Selected ${languages.find(l => l.code === languageCode)?.name} as output language`);
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        onClick={handleToggle}
        className="flex items-center space-x-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:border-gray-400 dark:hover:border-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        aria-label={`Select output language. Currently selected: ${currentLanguage.name}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-controls={dropdownId}
      >
        <Globe className="h-4 w-4 text-gray-500 dark:text-gray-400" aria-hidden="true" />
        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{currentLanguage.name}</span>
        <ChevronDown
          className={`h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          ref={dropdownRef}
          id={dropdownId}
          className="absolute top-full right-0 mt-1 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50"
          role="menu"
          aria-labelledby="language-selector-label"
        >
          <div className="p-2">
            <div
              id="language-selector-label"
              className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider"
            >
              Select Output Language
            </div>
            {languages.map((language, index) => (
              <button
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left ${
                  selectedLanguage === language.code ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                } ${
                  index === focusedIndex ? 'bg-gray-50 dark:bg-gray-700' : ''
                }`}
                role="menuitem"
                tabIndex={-1}
                aria-current={selectedLanguage === language.code ? 'true' : undefined}
              >
                <span className="font-medium text-gray-900 dark:text-gray-100">{language.name}</span>
                {selectedLanguage === language.code && (
                  <div className="ml-auto w-2 h-2 bg-blue-600 dark:bg-blue-400 rounded-full" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Screen reader announcements */}
      <div
        id="language-announcer"
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      />
    </div>
  );
};