import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff, Square, Circle, Loader2, Upload } from 'lucide-react';
import { useCamera } from '../../hooks/useCamera';
import { useAppDispatch, useAppSelector } from '../../store';
import { setRecording } from '../../store/slices/cameraSlice';
import { updateProcessing, addTranslation } from '../../store/slices/translationSlice';

export const VideoCapture: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout>();

  const dispatch = useAppDispatch();
  const { isActive, stream, isRecording, error, permissionStatus } = useAppSelector(state => state.camera);
  const { processing } = useAppSelector(state => state.translation);
  const { currentUser } = useAppSelector(state => state.user);
  
  const { requestCamera, stopCamera } = useCamera();

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setRecordingDuration(0);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording]);

  const handleStartRecording = async () => {
    if (!isActive) {
      await requestCamera();
    }
    
    dispatch(setRecording(true));
    dispatch(updateProcessing({ isProcessing: true, progress: 0 }));
    
    // Simulate processing progress
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += 10;
      dispatch(updateProcessing({ progress }));
      
      if (progress >= 100) {
        clearInterval(progressInterval);
      }
    }, 200);
  };

  const handleStopRecording = async () => {
    dispatch(setRecording(false));
    
    // Simulate translation processing
    setTimeout(() => {
      const mockTranslation = {
        id: Date.now().toString(),
        timestamp: new Date(),
        translatedText: "Hello, how are you today? It's nice to meet you.",
        confidence: 92,
        language: 'en',
        processingTime: 2.1,
      };
      
      dispatch(addTranslation(mockTranslation));
      dispatch(updateProcessing({ isProcessing: false, progress: 0 }));
    }, 2100);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      dispatch(updateProcessing({ isProcessing: true, progress: 0 }));
      
      // Simulate video processing
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 15;
        dispatch(updateProcessing({ progress }));
        
        if (progress >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => {
            const mockTranslation = {
              id: Date.now().toString(),
              timestamp: new Date(),
              translatedText: `Video translation: "${file.name}" - Hello, this is a sample translation from uploaded video.`,
              confidence: 88,
              language: currentUser?.preferences?.defaultOutputLanguage || 'en',
              processingTime: 1.8,
            };
            
            dispatch(addTranslation(mockTranslation));
            dispatch(updateProcessing({ isProcessing: false, progress: 0 }));
          }, 500);
        }
      }, 150);
    }
  };


  if (permissionStatus === 'denied') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <CameraOff className="h-12 w-12 text-red-500 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-lg font-semibold text-red-900 mb-2">Camera and Microphone Access Required</h3>
        <p className="text-red-700 mb-4">
          SignScribe needs camera and microphone access to capture sign language videos with audio for translation.
        </p>
        <button
          onClick={requestCamera}
          className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
        >
          Grant Camera and Microphone Access
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      {/* Video Display Area */}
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
            
            {/* Recording Indicator */}
            {isRecording && (
              <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-2 rounded-lg flex items-center space-x-2">
                <Circle className="h-3 w-3 fill-current animate-pulse" aria-hidden="true" />
                <span className="font-mono text-sm">{formatTime(recordingDuration)}</span>
              </div>
            )}

            {/* Processing Overlay */}
            {processing.isProcessing && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white rounded-lg p-6 text-center">
                  <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-4" aria-hidden="true" />
                  <p className="text-gray-900 font-semibold">Processing Sign Language...</p>
                  <div className="w-48 bg-gray-200 rounded-full h-2 mt-4">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${processing.progress}%` }}
                      role="progressbar"
                      aria-valuenow={processing.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{processing.progress}% complete</p>
                </div>
              </div>
            )}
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

      {/* Control Panel */}
      <div className="px-4 lg:px-6 pt-4 lg:pt-6 pb-2 lg:pb-3 bg-gray-50 dark:bg-gray-700">
        {/* Main Controls Row */}
        <div className="flex items-center justify-center space-x-4 mb-4">
          {isActive ? (
            <>
              <button
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                disabled={processing.isProcessing}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isRecording
                    ? 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500'
                    : 'bg-primary text-white hover:bg-blue-700 focus:ring-blue-500'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
              >
                {processing.isProcessing ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : isRecording ? (
                  <Square className="h-5 w-5 fill-current" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5" aria-hidden="true" />
                )}
                <span>{processing.isProcessing ? 'Processing...' : isRecording ? 'Stop Recording' : 'Start Recording'}</span>
              </button>


              <button
                onClick={stopCamera}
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
                onClick={requestCamera}
                className="flex items-center space-x-2 px-6 py-3 rounded-lg bg-primary text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                aria-label="Start Camera"
              >
                <Camera className="h-5 w-5" aria-hidden="true" />
                <span>Start Recording</span>
              </button>
              
              {/* Audio Upload Option */}
              <button
                onClick={() => audioInputRef.current?.click()}
                disabled={processing.isProcessing}
                className="flex items-center space-x-2 px-4 py-3 rounded-lg bg-green-600 text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Upload Video File"
              >
                <Upload className="h-5 w-5" aria-hidden="true" />
                <span>Upload Video</span>
              </button>
              
              <input
                ref={audioInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                className="hidden"
                aria-label="Select video file to upload"
              />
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
    </div>
  );
};