import React, { useState, useRef, useEffect } from 'react';
import { Type } from 'lucide-react';

interface FontSizeSliderProps {
  value: string; // 'small', 'medium', 'large', 'extra-large'
  onChange: (size: string) => void;
  showPreview?: boolean;
}

export const FontSizeSlider: React.FC<FontSizeSliderProps> = ({ 
  value, 
  onChange, 
  showPreview = true 
}) => {
  // Map font sizes to slider values (0-100)
  const fontSizeMap = {
    'small': 0,
    'medium': 33,
    'large': 66,
    'extra-large': 100
  };

  // Reverse mapping for converting slider value back to size
  const sliderToSize = {
    0: 'small',
    33: 'medium', 
    66: 'large',
    100: 'extra-large'
  };

  // Convert continuous slider values to discrete font sizes
  const getClosestSize = (sliderValue: number): string => {
    const values = Object.keys(sliderToSize).map(Number);
    const closest = values.reduce((prev, curr) => 
      Math.abs(curr - sliderValue) < Math.abs(prev - sliderValue) ? curr : prev
    );
    return sliderToSize[closest as keyof typeof sliderToSize];
  };

  const [sliderValue, setSliderValue] = useState(fontSizeMap[value as keyof typeof fontSizeMap] || 33);
  const [previewSize, setPreviewSize] = useState(value);
  const sliderRef = useRef<HTMLInputElement>(null);

  // Update slider when prop value changes
  useEffect(() => {
    const newSliderValue = fontSizeMap[value as keyof typeof fontSizeMap] || 33;
    setSliderValue(newSliderValue);
    setPreviewSize(value);
  }, [value]);

  // Handle slider changes
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSliderValue = parseInt(e.target.value);
    setSliderValue(newSliderValue);
    
    // Update preview immediately for real-time feedback
    const newSize = getClosestSize(newSliderValue);
    setPreviewSize(newSize);
    
    // Debounce actual onChange to avoid excessive updates
    clearTimeout(window.fontSizeTimeout);
    window.fontSizeTimeout = setTimeout(() => {
      onChange(newSize);
    }, 100);
  };

  // Get preview text size class
  const getPreviewClass = (size: string) => {
    switch (size) {
      case 'small': return 'text-sm';
      case 'medium': return 'text-base';
      case 'large': return 'text-lg';
      case 'extra-large': return 'text-xl';
      default: return 'text-base';
    }
  };

  // Get size label
  const getSizeLabel = (size: string) => {
    return size.charAt(0).toUpperCase() + size.slice(1).replace('-', ' ');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 flex items-center space-x-2">
          <Type className="h-4 w-4 text-gray-600 dark:text-gray-400" aria-hidden="true" />
          <span>Text Size</span>
        </h4>
        <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">
          {getSizeLabel(previewSize)}
        </span>
      </div>

      {/* Custom Slider */}
      <div className="relative">
        <input
          ref={sliderRef}
          type="range"
          min="0"
          max="100"
          step="1"
          value={sliderValue}
          onChange={handleSliderChange}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label="Font size slider"
          aria-describedby="font-size-preview"
        />
        
        {/* Slider Track Marks */}
        <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1 px-1">
          <span>S</span>
          <span>M</span>
          <span>L</span>
          <span>XL</span>
        </div>
      </div>

      {/* Preview Text */}
      {showPreview && (
        <div 
          id="font-size-preview"
          className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-center transition-all duration-200"
        >
          <p className={`font-medium text-gray-900 dark:text-gray-100 transition-all duration-200 ${getPreviewClass(previewSize)}`}>
            Sample text at {getSizeLabel(previewSize).toLowerCase()} size
          </p>
          <p className={`text-gray-600 dark:text-gray-400 mt-2 transition-all duration-200 ${getPreviewClass(previewSize)}`}>
            This is how your text will appear throughout the application.
          </p>
        </div>
      )}

      {/* Reset Button */}
      <div className="text-center">
        <button
          onClick={() => {
            const defaultSize = 'medium';
            const defaultSliderValue = fontSizeMap[defaultSize];
            setSliderValue(defaultSliderValue);
            setPreviewSize(defaultSize);
            onChange(defaultSize);
          }}
          className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 focus:outline-none focus:underline transition-colors"
        >
          Reset to Default
        </button>
      </div>
    </div>
  );
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    fontSizeTimeout: number;
  }
}