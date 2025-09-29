import React from 'react';
import { Camera } from 'lucide-react';
import { RecordingIndicator } from './RecordingIndicator';
import { ProcessingOverlay } from './ProcessingOverlay';

interface VideoDisplayProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isActive: boolean;
  stream: MediaStream | null;
  isRecording: boolean;
  formattedTime: string;
  isProcessing: boolean;
  progress: number;
  error: string | null;
}

export const VideoDisplay: React.FC<VideoDisplayProps> = ({
  videoRef,
  isActive,
  stream,
  isRecording,
  formattedTime,
  isProcessing,
  progress,
  error,
}) => {
  return (
    <div className="relative bg-black aspect-video w-full min-h-[400px] lg:min-h-[520px]">
      {isActive && stream ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            aria-label="Sign language video capture"
          />

          <RecordingIndicator isRecording={isRecording} formattedTime={formattedTime} />
          <ProcessingOverlay isProcessing={isProcessing} progress={progress} />
        </>
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" aria-hidden="true" />
            <p className="text-gray-500 text-lg mb-4">Ready to capture sign language</p>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute bottom-4 left-4 right-4 bg-red-600 text-white p-3 rounded-lg">
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};