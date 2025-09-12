import React, { useRef, useEffect, useState } from 'react';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, Users, MessageCircle, Languages, Copy } from 'lucide-react';
import { useAppSelector } from '../store';
import { useNavigate } from 'react-router-dom';

interface VideoChatProps {
  onExit?: () => void;
}

export const VideoChat: React.FC<VideoChatProps> = ({ onExit }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionId] = useState(() => Math.random().toString(36).substr(2, 9));
  const [messages, setMessages] = useState<Array<{id: string, text: string, sender: 'local' | 'remote', timestamp: Date}>>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showTranslations, setShowTranslations] = useState(true);
  const [roomMode, setRoomMode] = useState<'setup' | 'connected'>('setup');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [isJoinMode, setIsJoinMode] = useState(false);
  
  const { currentUser } = useAppSelector(state => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    initializeMedia();
    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []); // Remove localStream dependency to prevent re-initialization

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

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30, max: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      
      setLocalStream(stream);
    } catch (error) {
      console.error('Error accessing media devices:', error);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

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

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message = {
        id: Date.now().toString(),
        text: newMessage,
        sender: 'local' as const,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // Simulate translation
      setTimeout(() => {
        const translatedMessage = {
          id: (Date.now() + 1).toString(),
          text: `[Translation] ${newMessage}`,
          sender: 'remote' as const,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, translatedMessage]);
      }, 1000);
    }
  };

  const copyConnectionId = () => {
    navigator.clipboard.writeText(connectionId);
    // You might want to show a toast notification here
  };

  // Room Setup Interface
  if (roomMode === 'setup') {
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
                    onChange={(e) => setJoinRoomId(e.target.value)}
                    placeholder="Enter room ID..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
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
                      onClick={copyConnectionId}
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
                  onClick={isJoinMode ? handleJoinRoom : handleCreateRoom}
                  disabled={isJoinMode && !joinRoomId.trim()}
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
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Live Video Chat</h1>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Room ID:</span>
                <code className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-sm">{connectionId}</code>
                <button
                  onClick={copyConnectionId}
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
                onClick={handleDisconnect}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              >
                Exit Chat
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Video Area */}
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
                  You ({currentUser?.name})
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

          {/* Chat & Controls */}
          <div className="space-y-4">
            {/* Controls */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Controls</h3>
              
              <div className="space-y-3">
                {!isConnected ? (
                  <button
                    onClick={handleConnect}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
                  >
                    <Phone className="h-5 w-5" />
                    <span>Start Call</span>
                  </button>
                ) : (
                  <button
                    onClick={handleDisconnect}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                  >
                    <PhoneOff className="h-5 w-5" />
                    <span>End Call</span>
                  </button>
                )}
                
                <button
                  onClick={toggleVideo}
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
                  onClick={toggleAudio}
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
                  onClick={() => setShowTranslations(!showTranslations)}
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

            {/* Chat Messages */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
              <div className="bg-gray-100 dark:bg-gray-700 px-4 py-3 border-b border-gray-200 dark:border-gray-600">
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center space-x-2">
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat & Translations</span>
                </h3>
              </div>
              
              <div className="h-64 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-center text-sm">
                    Messages and translations will appear here
                  </p>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.sender === 'local' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                        message.sender === 'local'
                          ? 'bg-blue-600 text-white'
                          : message.text.startsWith('[Translation]')
                          ? 'bg-purple-100 dark:bg-purple-900 text-purple-900 dark:text-purple-100'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                      }`}>
                        {message.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-600 p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Type a message..."
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};