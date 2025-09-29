import React, { useRef } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store';
import { updateProcessing, addTranslation } from '../../../store/slices/translationSlice';
import { validateVideoFile, sanitizeString } from '../../../utils/validation';

export const VideoUploadButton: React.FC = () => {
  const audioInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();
  const { processing } = useAppSelector(state => state.translation);
  const { currentUser } = useAppSelector(state => state.user);

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate the uploaded file
    const validation = validateVideoFile(file);
    if (!validation.isValid) {
      alert(`Upload failed: ${validation.error}`);
      // Clear the input so the same file can be selected again
      if (audioInputRef.current) {
        audioInputRef.current.value = '';
      }
      return;
    }

    dispatch(updateProcessing({ isProcessing: true, progress: 0 }));

    // Simulate video processing
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += 15;
      dispatch(updateProcessing({ progress }));

      if (progress >= 100) {
        clearInterval(progressInterval);
        setTimeout(() => {
          const sanitizedFileName = sanitizeString(file.name);
          const mockTranslation = {
            id: Date.now().toString(),
            timestamp: new Date(),
            translatedText: `Video translation: "${sanitizedFileName}" - Hello, this is a sample translation from uploaded video.`,
            confidence: 88,
            language: currentUser?.preferences?.defaultOutputLanguage || 'en',
            processingTime: 1.8,
          };

          dispatch(addTranslation(mockTranslation));
          dispatch(updateProcessing({ isProcessing: false, progress: 0 }));

          // Clear the input for next upload
          if (audioInputRef.current) {
            audioInputRef.current.value = '';
          }
        }, 500);
      }
    }, 150);
  };

  return (
    <>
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
    </>
  );
};