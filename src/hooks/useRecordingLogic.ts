import { useRef, useEffect } from 'react';
import { useAppDispatch } from '../store';
import { setRecording } from '../store/slices/cameraSlice';
import { updateProcessing, addTranslation } from '../store/slices/translationSlice';

export const useRecordingLogic = () => {
  const dispatch = useAppDispatch();
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const translationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleStartRecording = async (requestCamera: () => Promise<void>, isActive: boolean) => {
    if (!isActive) {
      await requestCamera();
    }

    dispatch(setRecording(true));
    dispatch(updateProcessing({ isProcessing: true, progress: 0 }));

    // Clear any existing interval
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    // Simulate processing progress
    let progress = 0;
    progressIntervalRef.current = setInterval(() => {
      progress += 10;
      dispatch(updateProcessing({ progress }));

      if (progress >= 100) {
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = null;
        }
      }
    }, 200);
  };

  const handleStopRecording = async () => {
    dispatch(setRecording(false));

    // Clear any existing intervals/timeouts
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }

    if (translationTimeoutRef.current) {
      clearTimeout(translationTimeoutRef.current);
    }

    // Simulate translation processing
    translationTimeoutRef.current = setTimeout(() => {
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
      translationTimeoutRef.current = null;
    }, 2100);
  };

  // Cleanup function to prevent memory leaks
  const cleanup = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    if (translationTimeoutRef.current) {
      clearTimeout(translationTimeoutRef.current);
      translationTimeoutRef.current = null;
    }
  };

  // Automatic cleanup on component unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  return {
    handleStartRecording,
    handleStopRecording,
    cleanup,
  };
};