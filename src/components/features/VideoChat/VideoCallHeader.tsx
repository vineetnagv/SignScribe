import React from 'react';
import { Copy, Video, VideoOff, Mic, MicOff } from 'lucide-react';

interface VideoCallHeaderProps {
  connectionId: string;
  isConnected: boolean;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  onCopyConnectionId: () => void;
  onDisconnect: () => void;
}

export const VideoCallHeader: React.FC<VideoCallHeaderProps> = ({
  connectionId,
  isConnected,
  isAudioEnabled,
  isVideoEnabled,
  onCopyConnectionId,
  onDisconnect,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Live Video Chat</h1>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Room ID:</span>
            <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">{connectionId}</code>
            <button
              onClick={onCopyConnectionId}
              className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              title="Copy Room ID"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Connection Status */}
          <span className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
            isConnected
              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
          }`}>
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
            {isConnected ? 'Connected' : 'Waiting to connect'}
          </span>

          {/* Audio Status */}
          <span className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
            isAudioEnabled
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
              : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
          }`} title={`Microphone ${isAudioEnabled ? 'On' : 'Off'}`}>
            {isAudioEnabled ? <Mic className="h-3 w-3" /> : <MicOff className="h-3 w-3" />}
            <span className="text-xs">{isAudioEnabled ? 'Mic' : 'Muted'}</span>
          </span>

          {/* Video Status */}
          <span className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm ${
            isVideoEnabled
              ? 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
          }`} title={`Camera ${isVideoEnabled ? 'On' : 'Off'}`}>
            {isVideoEnabled ? <Video className="h-3 w-3" /> : <VideoOff className="h-3 w-3" />}
            <span className="text-xs">{isVideoEnabled ? 'Video' : 'Off'}</span>
          </span>

          <button
            onClick={onDisconnect}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
          >
            Exit Chat
          </button>
        </div>
      </div>
    </div>
  );
};