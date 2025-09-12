import React from 'react';
import { Clock, Download, Trash2 } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store';
import { clearHistory } from '../../store/slices/translationSlice';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import toast from 'react-hot-toast';

export const TranslationHistory: React.FC = () => {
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
    const a = document.createElement('a');
    a.href = url;
    a.download = `signscribe-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('History exported successfully');
  };

  if (allTranslations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Translation History</h3>
        <p className="text-gray-600">
          Your translation history will appear here after you start using SignScribe.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <Clock className="h-5 w-5 text-gray-500" aria-hidden="true" />
            <span>Translation History</span>
            <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs">
              {allTranslations.length}
            </span>
          </h2>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExport}
              className="flex items-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors text-sm"
              aria-label="Export translation history"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export</span>
            </button>
            
            <button
              onClick={handleClearHistory}
              className="flex items-center space-x-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors text-sm"
              aria-label="Clear translation history"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="max-h-96 overflow-y-auto">
        {allTranslations.map((translation) => (
          <div
            key={translation.id}
            className="p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-900 leading-relaxed mb-2">
                  {translation.translatedText}
                </p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>{translation.timestamp.toLocaleString()}</span>
                  <span className="flex items-center space-x-1">
                    <span>Accuracy:</span>
                    <span className={`font-medium ${
                      translation.confidence >= 90 ? 'text-green-600' :
                      translation.confidence >= 75 ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {translation.confidence}%
                    </span>
                  </span>
                  <span>{translation.processingTime}s</span>
                </div>
              </div>
              
              <button
                onClick={() => speak(translation.translatedText)}
                className="ml-4 p-2 text-gray-400 hover:text-blue-600 focus:outline-none focus:text-blue-600 transition-colors"
                aria-label="Play audio of this translation"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};