import { useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { setActive, setStream, setPermissionStatus, setError } from '../store/slices/cameraSlice';

export const useCamera = () => {
  const dispatch = useAppDispatch();
  const { isActive, stream, permissionStatus, error } = useAppSelector(state => state.camera);

  const requestCamera = useCallback(async () => {
    try {
      // Check if we're in a secure context
      if (!window.isSecureContext) {
        throw new Error('Camera and microphone access requires a secure context (HTTPS). Please enable HTTPS in development or use in production.');
      }

      // Check if getUserMedia is available
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera and microphone access is not supported in this browser.');
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280, min: 640 },
          height: { ideal: 720, min: 480 },
          frameRate: { ideal: 30, min: 15 },
          facingMode: 'user'
        },
        audio: true
      });
      
      dispatch(setStream(mediaStream));
      dispatch(setPermissionStatus('granted'));
      dispatch(setActive(true));
      dispatch(setError(undefined));
    } catch (err) {
      let errorMessage = 'Camera and microphone access denied';
      
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          errorMessage = 'Permission denied. Please allow camera and microphone access to use SignScribe.';
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'No camera or microphone found. Please check your devices.';
        } else if (err.name === 'NotReadableError') {
          errorMessage = 'Camera or microphone is already in use by another application.';
        } else if (err.name === 'OverconstrainedError') {
          errorMessage = 'Camera settings are not supported. Please try with different settings.';
        } else {
          errorMessage = err.message;
        }
      }
      
      dispatch(setError(errorMessage));
      dispatch(setPermissionStatus('denied'));
      console.error('Camera and microphone access error:', err);
    }
  }, [dispatch]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      dispatch(setStream(undefined));
      dispatch(setActive(false));
    }
  }, [stream, dispatch]);

  const checkPermissions = useCallback(async () => {
    try {
      const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
      dispatch(setPermissionStatus(permission.state === 'granted' ? 'granted' : 
                                  permission.state === 'denied' ? 'denied' : 'prompt'));
    } catch (err) {
      console.error('Permission check error:', err);
    }
  }, [dispatch]);

  useEffect(() => {
    checkPermissions();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [checkPermissions, stream]);

  return {
    isActive,
    stream,
    permissionStatus,
    error,
    requestCamera,
    stopCamera,
  };
};