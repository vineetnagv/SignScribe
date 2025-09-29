import React from 'react';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, Languages } from 'lucide-react';

interface CallControlsProps {
  isConnected: boolean;
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  showTranslations: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  onToggleTranslations: () => void;
}

export const CallControls: React.FC<CallControlsProps> = ({
  isConnected,
  isVideoEnabled,
  isAudioEnabled,
  showTranslations,
  onConnect,
  onDisconnect,
  onToggleVideo,
  onToggleAudio,
  onToggleTranslations,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Controls</h3>

      <div className="space-y-3">
        {!isConnected ? (
          <button
            onClick={onConnect}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
          >
            <Phone className="h-5 w-5" />
            <span>Start Call</span>
          </button>
        ) : (
          <button
            onClick={onDisconnect}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
          >
            <PhoneOff className="h-5 w-5" />
            <span>End Call</span>
          </button>
        )}

        <button
          onClick={onToggleVideo}
          className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            isVideoEnabled
              ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
              : 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500'
          }`}
        >
          {isVideoEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          <span>{isVideoEnabled ? 'Turn Off Video' : 'Turn On Video'}</span>
        </button>

        <button
          onClick={onToggleAudio}
          className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            isAudioEnabled
              ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
              : 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500'
          }`}
        >
          {isAudioEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          <span>{isAudioEnabled ? 'Mute' : 'Unmute'}</span>
        </button>

        <button
          onClick={onToggleTranslations}
          className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            showTranslations
              ? 'bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500'
              : 'bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500'
          }`}
        >
          <Languages className="h-4 w-4" />
          <span>{showTranslations ? 'Hide Translations' : 'Show Translations'}</span>
        </button>
      </div>
    </div>
  );
};