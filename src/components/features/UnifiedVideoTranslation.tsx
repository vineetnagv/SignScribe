import React from 'react';
import { VideoCapture } from './VideoCapture';
import { TranslationDisplay } from './TranslationDisplay';

export const UnifiedVideoTranslation: React.FC = () => {
  return (
    <div className="w-full mx-auto px-2">
      {/* Unified Container with Side-by-Side Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden min-h-[575px] lg:min-h-[690px]">
        {/* Left Side: Video Capture (60% width) */}
        <div className="relative lg:col-span-3">
          <VideoCapture />
        </div>
        
        {/* Right Side: Translation Display (40% width) */}
        <div className="relative lg:col-span-2 flex flex-col">
          <TranslationDisplay />
        </div>
      </div>
    </div>
  );
};