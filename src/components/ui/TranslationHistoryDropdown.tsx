import React, { useState } from 'react';
import { Clock, Download, Trash2, Volume2, X } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store';
import { clearHistory } from '../../store/slices/translationSlice';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import toast from 'react-hot-toast';

interface TranslationHistoryDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export const TranslationHistoryDropdown: React.FC<TranslationHistoryDropdownProps> = ({ 
  isOpen, 
  onClose, 
  className = '' 
}) => {
  const dispatch = useAppDispatch();
  const { history, translations } = useAppSelector(state => state.translation);
  const { speak } = useTextToSpeech();
  
  const allTranslations = [...history, ...translations];

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all translation history?')) {
      dispatch(clearHistory());
      toast.success('Translation history cleared');
    }
  };

  const handleExport = () => {
    const data = allTranslations.map(t => ({
      timestamp: t.timestamp.toISOString(),
      text: t.translatedText,
      confidence: t.confidence,
      language: t.language,
      processingTime: t.processingTime
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `signscribe-translations-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Translation history exported');
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }).format(date);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      
      {/* Dropdown */}
      <div className={`fixed bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 w-96 max-h-96 overflow-hidden ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
            <Clock className="h-5 w-5 text-blue-600" />
            <span>Translation History</span>
          </h3>
          <div className="flex items-center space-x-2">
            {allTranslations.length > 0 && (
              <>
                <button
                  onClick={handleExport}
                  className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  title="Export history"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Clear history"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-80">
          {allTranslations.length === 0 ? (
            <div className="p-8 text-center">
              <Clock className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No translations yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                Start capturing sign language to build your history
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {allTranslations
                .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                .slice(0, 20) // Limit to last 20 translations
                .map((translation) => (
                  <div 
                    key={translation.id} 
                    className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                          {translation.translatedText}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                          <span>{formatTime(translation.timestamp)}</span>
                          <span className="flex items-center space-x-1">
                            <span>Confidence:</span>
                            <span className={`font-medium ${
                              translation.confidence >= 80 ? 'text-green-600 dark:text-green-400' :
                              translation.confidence >= 60 ? 'text-yellow-600 dark:text-yellow-400' :
                              'text-red-600 dark:text-red-400'
                            }`}>
                              {translation.confidence}%
                            </span>
                          </span>
                          <span>{translation.processingTime}ms</span>
                        </div>
                      </div>
                      <button
                        onClick={() => speak(translation.translatedText)}
                        className="ml-2 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex-shrink-0"
                        title="Play audio"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {allTranslations.length > 20 && (
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Showing last 20 translations. Export for full history.
            </p>
          </div>
        )}
      </div>
    </>
  );
};