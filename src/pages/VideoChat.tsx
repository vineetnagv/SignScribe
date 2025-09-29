import React, { useRef, useEffect, useState } from 'react';
import { useAppSelector } from '../store';
import { useMediaStream } from '../hooks/useMediaStream';
import { useChatMessages } from '../hooks/useChatMessages';
import { RoomSetup } from '../components/features/VideoChat/RoomSetup';
import { VideoCallHeader } from '../components/features/VideoChat/VideoCallHeader';
import { VideoDisplay } from '../components/features/VideoChat/VideoDisplay';
import { CallControls } from '../components/features/VideoChat/CallControls';
import { ChatPanel } from '../components/features/VideoChat/ChatPanel';

interface VideoChatProps {
  onExit?: () => void;
}

export const VideoChat: React.FC<VideoChatProps> = ({ onExit }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const [isConnected, setIsConnected] = useState(false);
  const [connectionId] = useState(() => Math.random().toString(36).substr(2, 9));
  const [showTranslations, setShowTranslations] = useState(true);
  const [roomMode, setRoomMode] = useState<'setup' | 'connected'>('setup');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [isJoinMode, setIsJoinMode] = useState(false);

  const { currentUser } = useAppSelector(state => state.user);

  const {
    localStream,
    isVideoEnabled,
    isAudioEnabled,
    initializeMedia,
    toggleVideo,
    toggleAudio,
    cleanup
  } = useMediaStream();

  const {
    messages,
    newMessage,
    setNewMessage,
    sendMessage
  } = useChatMessages();

  useEffect(() => {
    initializeMedia();
    return cleanup;
  }, []);

  // Separate effect to update video element when stream changes
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
      // Ensure video element is ready to play
      localVideoRef.current.addEventListener('canplay', () => {
        localVideoRef.current?.play().catch(console.error);
      }, { once: true });
    }
  }, [localStream]);

  const handleCreateRoom = () => {
    // In a real implementation, this would create a new WebRTC room
    setRoomMode('connected');
    setIsConnected(true);
  };

  const handleJoinRoom = () => {
    if (joinRoomId.trim()) {
      // In a real implementation, this would join existing WebRTC room
      setRoomMode('connected');
      setIsConnected(true);
    }
  };

  const handleConnect = () => {
    // In a real implementation, this would establish WebRTC connection
    setRoomMode('connected');
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setRoomMode('setup');
    setJoinRoomId('');
    setIsJoinMode(false);
    if (onExit) onExit();
  };

  const copyConnectionId = () => {
    navigator.clipboard.writeText(connectionId);
    // You might want to show a toast notification here
  };

  // Room Setup Interface
  if (roomMode === 'setup') {
    return (
      <RoomSetup
        localVideoRef={localVideoRef}
        localStream={localStream}
        isVideoEnabled={isVideoEnabled}
        connectionId={connectionId}
        isJoinMode={isJoinMode}
        joinRoomId={joinRoomId}
        setIsJoinMode={setIsJoinMode}
        setJoinRoomId={setJoinRoomId}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        onCopyConnectionId={copyConnectionId}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        <VideoCallHeader
          connectionId={connectionId}
          isConnected={isConnected}
          isAudioEnabled={isAudioEnabled}
          isVideoEnabled={isVideoEnabled}
          onCopyConnectionId={copyConnectionId}
          onDisconnect={handleDisconnect}
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <VideoDisplay
            localVideoRef={localVideoRef}
            remoteVideoRef={remoteVideoRef}
            localStream={localStream}
            isVideoEnabled={isVideoEnabled}
            isConnected={isConnected}
            showTranslations={showTranslations}
            currentUserName={currentUser?.name}
          />

          {/* Chat & Controls */}
          <div className="space-y-4">
            <CallControls
              isConnected={isConnected}
              isVideoEnabled={isVideoEnabled}
              isAudioEnabled={isAudioEnabled}
              showTranslations={showTranslations}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              onToggleVideo={toggleVideo}
              onToggleAudio={toggleAudio}
              onToggleTranslations={() => setShowTranslations(!showTranslations)}
            />

            <ChatPanel
              messages={messages}
              newMessage={newMessage}
              setNewMessage={setNewMessage}
              onSendMessage={sendMessage}
            />
          </div>
        </div>
      </div>
    </div>
  );
};