import React, { useRef, useEffect } from 'react';
import { useCamera } from '../../hooks/useCamera';
import { useRecordingTimer } from '../../hooks/useRecordingTimer';
import { useRecordingLogic } from '../../hooks/useRecordingLogic';
import { useAppSelector } from '../../store';
import { PermissionDeniedUI } from './VideoCapture/PermissionDeniedUI';
import { VideoDisplay } from './VideoCapture/VideoDisplay';
import { RecordingControls } from './VideoCapture/RecordingControls';

export const VideoCapture: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  const { isActive, stream, isRecording, error, permissionStatus } = useAppSelector(state => state.camera);
  const { processing } = useAppSelector(state => state.translation);

  const { requestCamera, stopCamera } = useCamera();
  const { formattedTime } = useRecordingTimer(isRecording);
  const { handleStartRecording, handleStopRecording } = useRecordingLogic();

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);


  const onStartRecording = () => handleStartRecording(requestCamera, isActive);

  if (permissionStatus === 'denied') {
    return <PermissionDeniedUI onRequestCamera={requestCamera} />;
  }

  return (
    <div className="w-full h-full">
      <VideoDisplay
        videoRef={videoRef}
        isActive={isActive}
        stream={stream}
        isRecording={isRecording}
        formattedTime={formattedTime}
        isProcessing={processing.isProcessing}
        progress={processing.progress}
        error={error}
      />

      <RecordingControls
        isActive={isActive}
        isRecording={isRecording}
        isProcessing={processing.isProcessing}
        onStartRecording={onStartRecording}
        onStopRecording={handleStopRecording}
        onRequestCamera={requestCamera}
        onStopCamera={stopCamera}
      />
    </div>
  );
};