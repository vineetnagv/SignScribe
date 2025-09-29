import React from 'react';
import { Copy, VideoOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isValidRoomId, sanitizeString } from '../../../utils/validation';

interface RoomSetupProps {
  localVideoRef: React.RefObject<HTMLVideoElement>;
  localStream: MediaStream | null;
  isVideoEnabled: boolean;
  connectionId: string;
  isJoinMode: boolean;
  joinRoomId: string;
  setIsJoinMode: (value: boolean) => void;
  setJoinRoomId: (value: string) => void;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onCopyConnectionId: () => void;
}

export const RoomSetup: React.FC<RoomSetupProps> = ({
  localVideoRef,
  localStream,
  isVideoEnabled,
  connectionId,
  isJoinMode,
  joinRoomId,
  setIsJoinMode,
  setJoinRoomId,
  onCreateRoom,
  onJoinRoom,
  onCopyConnectionId,
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-6 items-start justify-center min-h-screen py-8">
        {/* Camera Preview */}
        <div className="w-full lg:w-1/2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 border-b border-gray-200 dark:border-gray-600">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Camera Preview
              </h3>
            </div>
            <div className="relative bg-black aspect-video">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{
                  transform: 'scaleX(-1)', // Mirror the local video for natural viewing
                }}
                onLoadedMetadata={() => {
                  // Ensure video plays smoothly once metadata is loaded
                  if (localVideoRef.current) {
                    localVideoRef.current.play().catch(console.error);
                  }
                }}
                aria-label="Your video preview"
              />

              {!isVideoEnabled && (
                <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                  <VideoOff className="h-16 w-16 text-gray-400" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Setup Panel */}
        <div className="w-full lg:w-1/2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden">
            {/* Setup Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-center">
              <h1 className="text-2xl font-bold text-white mb-2">Video Chat Setup</h1>
              <p className="text-blue-100">Choose how to join the conversation</p>
            </div>

            {/* Setup Content */}
            <div className="p-6 space-y-6">
              {/* Room Mode Selection */}
              <div className="space-y-4">
                <div>
                  <label className="flex items-center space-x-3 p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <input
                      type="radio"
                      name="roomMode"
                      checked={!isJoinMode}
                      onChange={() => setIsJoinMode(false)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Create New Room</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Start a new conversation and invite others</p>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="flex items-center space-x-3 p-4 border-2 border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <input
                      type="radio"
                      name="roomMode"
                      checked={isJoinMode}
                      onChange={() => setIsJoinMode(true)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">Join Existing Room</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Enter a room ID to join a conversation</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Join Room Input */}
              {isJoinMode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Room ID
                  </label>
                  <input
                    type="text"
                    value={joinRoomId}
                    onChange={(e) => {
                      const sanitized = sanitizeString(e.target.value);
                      setJoinRoomId(sanitized);
                    }}
                    placeholder="Enter room ID (3-20 characters, letters/numbers only)..."
                    maxLength={20}
                    pattern="[a-zA-Z0-9-_]+"
                    className={`w-full px-4 py-3 border ${
                      joinRoomId && !isValidRoomId(joinRoomId)
                        ? 'border-red-500 dark:border-red-400'
                        : 'border-gray-300 dark:border-gray-600'
                    } bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {joinRoomId && !isValidRoomId(joinRoomId) && (
                    <p className="text-red-500 text-sm mt-1">
                      Room ID must be 3-20 characters and contain only letters, numbers, hyphens, or underscores
                    </p>
                  )}
                </div>
              )}

              {/* Display Room ID for Create Mode */}
              {!isJoinMode && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">Your Room ID:</p>
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 bg-white dark:bg-gray-700 px-3 py-2 rounded border text-gray-900 dark:text-gray-100 font-mono">
                      {connectionId}
                    </code>
                    <button
                      onClick={onCopyConnectionId}
                      className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      title="Copy Room ID"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">Share this ID with others to invite them</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={isJoinMode ? onJoinRoom : onCreateRoom}
                  disabled={isJoinMode && (!joinRoomId.trim() || !isValidRoomId(joinRoomId))}
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isJoinMode ? 'Join Room' : 'Create Room'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};