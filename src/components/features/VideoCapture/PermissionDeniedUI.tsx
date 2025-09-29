import React from 'react';
import { CameraOff } from 'lucide-react';

interface PermissionDeniedUIProps {
  onRequestCamera: () => void;
}

export const PermissionDeniedUI: React.FC<PermissionDeniedUIProps> = ({ onRequestCamera }) => {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
      <CameraOff className="h-12 w-12 text-red-500 mx-auto mb-4" aria-hidden="true" />
      <h3 className="text-lg font-semibold text-red-900 mb-2">Camera and Microphone Access Required</h3>
      <p className="text-red-700 mb-4">
        SignScribe needs camera and microphone access to capture sign language videos with audio for translation.
      </p>
      <button
        onClick={onRequestCamera}
        className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
      >
        Grant Camera and Microphone Access
      </button>
    </div>
  );
};