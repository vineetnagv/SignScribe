import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProcessingOverlayProps {
  isProcessing: boolean;
  progress: number;
}

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({ isProcessing, progress }) => {
  if (!isProcessing) return null;

  return (
    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 text-center">
        <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" aria-hidden="true" />
        <p className="text-gray-900 font-semibold">Processing Sign Language...</p>
        <div className="w-48 bg-gray-200 rounded-full h-2 mt-4">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        <p className="text-sm text-gray-600 mt-2">{progress}% complete</p>
      </div>
    </div>
  );
};