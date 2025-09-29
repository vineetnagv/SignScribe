import React from 'react';
import { Circle } from 'lucide-react';

interface RecordingIndicatorProps {
  isRecording: boolean;
  formattedTime: string;
}

export const RecordingIndicator: React.FC<RecordingIndicatorProps> = ({ isRecording, formattedTime }) => {
  if (!isRecording) return null;

  return (
    <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-2 rounded-lg flex items-center space-x-2">
      <Circle className="h-3 w-3 fill-current animate-pulse" aria-hidden="true" />
      <span className="font-mono text-sm">{formattedTime}</span>
    </div>
  );
};