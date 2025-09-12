import React, { useRef } from 'react';
import { UnifiedVideoTranslation } from '../components/features/UnifiedVideoTranslation';
import { StakeholderInterface } from '../components/features/StakeholderInterface';
import { useAppDispatch } from '../store';
import { updateProcessing, addTranslation } from '../store/slices/translationSlice';

interface DashboardProps {
  onSettingsClick?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = () => {
  const audioInputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();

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
              translatedText: `Video translation: "${file.name}" processed successfully! Sign language detected and translated.`,
              confidence: 91,
              language: 'en',
              processingTime: 2350,
            };
            
            dispatch(addTranslation(mockTranslation));
            dispatch(updateProcessing({ isProcessing: false, progress: 0 }));
          }, 1200);
        }
      }, 200);
    }
  };



  return (
    <>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 md:pl-28 py-8 pb-24">
        {/* New Unified Layout */}
        <div className="space-y-8">
          {/* Main Video + Translation - Side by Side */}
          <div className="w-full">
            <UnifiedVideoTranslation />
          </div>

          {/* Stakeholder Interface - For user type specific features */}
          <div className="w-full">
            <StakeholderInterface />
          </div>
        </div>
      </main>



      {/* Hidden Video Input */}
      <input
        ref={audioInputRef}
        type="file"
        accept="video/*"
        onChange={handleVideoUpload}
        className="hidden"
      />

    </>
  );
};