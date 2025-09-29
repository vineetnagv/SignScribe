import React, { useEffect } from 'react';
import { Users, VideoOff } from 'lucide-react';

interface VideoDisplayProps {
  localVideoRef: React.RefObject<HTMLVideoElement>;
  remoteVideoRef: React.RefObject<HTMLVideoElement>;
  localStream: MediaStream | null;
  isVideoEnabled: boolean;
  isConnected: boolean;
  showTranslations: boolean;
  currentUserName?: string;
}

export const VideoDisplay: React.FC<VideoDisplayProps> = ({
  localVideoRef,
  remoteVideoRef,
  localStream,
  isVideoEnabled,
  isConnected,
  showTranslations,
  currentUserName,
}) => {
  // Connect local stream to video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }

    // Cleanup when stream changes or component unmounts
    return () => {
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
    };
  }, [localStream, localVideoRef]);
  return (
    <div className="lg:col-span-3 space-y-4">
      {/* Remote Video (Partner) */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 border-b border-gray-200 dark:border-gray-600">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>Communication Partner</span>
          </h3>
        </div>
        <div className="relative bg-black aspect-video">
          {isConnected ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
              onLoadedMetadata={() => {
                // Ensure remote video plays smoothly once metadata is loaded
                if (remoteVideoRef.current) {
                  remoteVideoRef.current.play().catch(console.error);
                }
              }}
              aria-label="Partner video feed"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white">
                <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">Waiting for partner to join</p>
                <p className="text-sm opacity-75">Share the Room ID above</p>
              </div>
            </div>
          )}

          {/* Translation Overlay */}
          {showTranslations && isConnected && (
            <div className="absolute bottom-4 left-4 right-4 bg-black bg-opacity-75 text-white p-3 rounded-lg">
              <p className="text-sm">Live Translation: "Hello, nice to meet you!"</p>
              <div className="text-xs opacity-75 mt-1">Confidence: 94% • ASL → English</div>
            </div>
          )}
        </div>
      </div>

      {/* Local Video (You) */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gray-100 dark:bg-gray-700 px-4 py-2 border-b border-gray-200 dark:border-gray-600">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            You ({currentUserName})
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
            aria-label="Your video feed"
          />

          {!isVideoEnabled && (
            <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
              <VideoOff className="h-16 w-16 text-gray-400" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};