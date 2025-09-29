import React from 'react';
import { Camera, CameraOff, Square, Circle, Loader2 } from 'lucide-react';
import { VideoUploadButton } from './VideoUploadButton';

interface RecordingControlsProps {
  isActive: boolean;
  isRecording: boolean;
  isProcessing: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onRequestCamera: () => void;
  onStopCamera: () => void;
}

export const RecordingControls: React.FC<RecordingControlsProps> = ({
  isActive,
  isRecording,
  isProcessing,
  onStartRecording,
  onStopRecording,
  onRequestCamera,
  onStopCamera,
}) => {
  return (
    <div className="px-4 lg:px-6 pt-4 lg:pt-6 pb-2 lg:pb-3 bg-gray-50 dark:bg-gray-700">
      {/* Main Controls Row */}
      <div className="flex items-center justify-center space-x-4 mb-4">
        {isActive ? (
          <>
            <button
              onClick={isRecording ? onStopRecording : onStartRecording}
              disabled={isProcessing}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                isRecording
                  ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
                  : 'bg-primary text-white hover:bg-blue-700 focus:ring-blue-500'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
              aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
            >
              {isProcessing ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : isRecording ? (
                <Square className="h-5 w-5 fill-current" aria-hidden="true" />
              ) : (
                <Circle className="h-5 w-5" aria-hidden="true" />
              )}
              <span>{isProcessing ? 'Processing...' : isRecording ? 'Stop Recording' : 'Start Recording'}</span>
            </button>

            <button
              onClick={onStopCamera}
              className="flex items-center space-x-2 px-4 py-3 rounded-lg bg-gray-600 text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              aria-label="Stop Camera"
            >
              <CameraOff className="h-5 w-5" aria-hidden="true" />
              <span>Stop Camera</span>
            </button>
          </>
        ) : (
          <div className="flex items-center space-x-4">
            <button
              onClick={onRequestCamera}
              className="flex items-center space-x-2 px-6 py-3 rounded-lg bg-primary text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              aria-label="Start Camera"
            >
              <Camera className="h-5 w-5" aria-hidden="true" />
              <span>Start Recording</span>
            </button>

            <VideoUploadButton />
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-4 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Position yourself clearly in frame and ensure good lighting for optimal translation accuracy.
        </p>
      </div>
    </div>
  );
};