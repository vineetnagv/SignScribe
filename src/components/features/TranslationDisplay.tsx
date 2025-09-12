import React, { useEffect } from 'react';
import { Volume2, VolumeX, Copy, Download, MessageCircle } from 'lucide-react';
import { useAppSelector } from '../../store';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { useAccessibility } from '../../hooks/useAccessibility';
import { TextShimmer } from '../ui/text-shimmer';
import toast from 'react-hot-toast';

export const TranslationDisplay: React.FC = () => {
  const { translations } = useAppSelector(state => state.translation);
  const { speak, stop } = useTextToSpeech();
  const { announceToScreenReader } = useAccessibility();

  const latestTranslation = translations[translations.length - 1];

  useEffect(() => {
    if (latestTranslation) {
      announceToScreenReader(`New translation: ${latestTranslation.translatedText}`);
    }
  }, [latestTranslation, announceToScreenReader]);

  const handleSpeak = (text: string) => {
    speak(text);
    announceToScreenReader('Playing audio');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Translation copied to clipboard');
    announceToScreenReader('Translation copied to clipboard');
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return 'text-green-600 bg-green-100';
    if (confidence >= 75) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 90) return 'High Accuracy';
    if (confidence >= 75) return 'Medium Accuracy';
    return 'Low Accuracy';
  };

  if (!latestTranslation) {
    return (
      <div className="h-full flex items-center justify-center p-8">
        <div className="text-center">
          <MessageCircle className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" aria-hidden="true" />
          <TextShimmer 
            as="h3"
            className="text-lg font-semibold mb-2"
            duration={1.5}
          >
            Ready for Translation
          </TextShimmer>
          <TextShimmer 
            as="p"
            className="text-base"
            duration={2}
            spread={1.5}
          >
            Start recording sign language to see the translation appear here in real-time.
          </TextShimmer>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-blue-50 dark:bg-blue-900/20 px-4 lg:px-6 py-4 border-b border-blue-200 dark:border-blue-800">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-100">Live Translation</h2>
          
          {/* Confidence Indicator */}
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceColor(latestTranslation.confidence)}`}>
            <span className="sr-only">Translation accuracy: </span>
            {latestTranslation.confidence}% - {getConfidenceText(latestTranslation.confidence)}
          </div>
        </div>
      </div>

      {/* Translation Content */}
      <div className="flex-1 p-4 lg:p-6">
        <div className="mb-4">
          <p 
            className="text-lg lg:text-xl leading-relaxed text-gray-900 dark:text-gray-100 min-h-[3rem] p-3 lg:p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
            role="region"
            aria-label="Translation output"
            aria-live="polite"
          >
            {latestTranslation.translatedText}
          </p>
        </div>

        {/* Action Buttons - Optimized for narrower width */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-2">
          <button
            onClick={() => handleSpeak(latestTranslation.translatedText)}
            className="flex items-center justify-center space-x-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors text-sm w-full sm:w-auto"
            aria-label="Play audio of translation"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">Play Audio</span>
            <span className="lg:hidden">Play</span>
          </button>

          <button
            onClick={stop}
            className="flex items-center justify-center space-x-1 px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors text-sm w-full sm:w-auto"
            aria-label="Stop audio playback"
          >
            <VolumeX className="h-4 w-4" aria-hidden="true" />
            <span className="hidden lg:inline">Stop Audio</span>
            <span className="lg:hidden">Stop</span>
          </button>

          <button
            onClick={() => handleCopy(latestTranslation.translatedText)}
            className="flex items-center justify-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors text-sm w-full sm:w-auto"
            aria-label="Copy translation to clipboard"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Copy</span>
          </button>

          <button
            className="flex items-center justify-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors text-sm w-full sm:w-auto"
            aria-label="Download translation"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download</span>
          </button>
        </div>

        {/* Processing Time */}
        <div className="mt-4 text-sm text-gray-500">
          <p>Processing time: {latestTranslation.processingTime}s</p>
          <p>Timestamp: {latestTranslation.timestamp.toLocaleTimeString()}</p>
        </div>
      </div>
    </div>
  );
};