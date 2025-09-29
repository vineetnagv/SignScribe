import React, { useEffect, useRef } from 'react';
import { X, Eye, Type, Volume2, Smartphone, Palette } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { setFontSize, setHighContrast, setReducedMotion, updateVoiceSettings } from '../../store/slices/settingsSlice';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { useTheme } from '../../hooks/useTheme';
import { FocusManager, AriaUtils } from '../../utils/accessibility';

interface AccessibilityPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(state => state.settings);
  const { getVoices } = useTextToSpeech();
  const { colorblindMode, setColorblindMode } = useTheme();

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const modal = modalRef.current;
    if (!modal) return;

    // Set up focus trap
    const cleanupFocusTrap = FocusManager.trapFocus(modal);

    // Save current focus and restore on close
    const restoreFocus = FocusManager.saveFocus();

    // Announce modal opening
    FocusManager.announceToScreenReader('Accessibility settings dialog opened');

    // Handle escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      cleanupFocusTrap();
      restoreFocus();
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const voices = getVoices();

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="accessibility-title"
    >
      <div
        ref={modalRef}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 id="accessibility-title" className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <Eye className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <span>Accessibility Settings</span>
          </h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
            aria-label="Close accessibility settings"
          >
            <X className="h-5 w-5 text-gray-500" aria-hidden="true" />
          </button>
        </div>

        {/* Settings Content */}
        <div className="p-6 space-y-8">
          {/* Font Size */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Type className="h-5 w-5 text-gray-600" aria-hidden="true" />
              <span>Text Size</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['small', 'medium', 'large', 'extra-large'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => dispatch(setFontSize(size))}
                  className={`px-4 py-3 border rounded-lg text-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    settings.fontSize === size
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                  }`}
                  aria-label={`Set font size to ${size}`}
                >
                  <div className={`font-medium ${
                    size === 'small' ? 'text-sm' :
                    size === 'medium' ? 'text-base' :
                    size === 'large' ? 'text-lg' :
                    'text-xl'
                  }`}>
                    Aa
                  </div>
                  <div className="text-xs text-gray-500 mt-1 capitalize">{size}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Visual Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Visual Settings</h3>
            <div className="space-y-4">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) => dispatch(setHighContrast(e.target.checked))}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div>
                  <span className="text-gray-900 font-medium">High Contrast Mode</span>
                  <p className="text-sm text-gray-600">Increases contrast for better visibility</p>
                </div>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) => dispatch(setReducedMotion(e.target.checked))}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div>
                  <span className="text-gray-900 font-medium">Reduce Motion</span>
                  <p className="text-sm text-gray-600">Minimizes animations and transitions</p>
                </div>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={colorblindMode}
                  onChange={(e) => setColorblindMode(e.target.checked)}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div className="flex items-center space-x-2">
                  <Palette className="h-4 w-4 text-amber-600" />
                  <div>
                    <span className="text-gray-900 font-medium">Colorblind-Friendly Mode</span>
                    <p className="text-sm text-gray-600">Adjusts colors for better accessibility</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Voice Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-gray-600" aria-hidden="true" />
              <span>Voice Settings</span>
            </h3>
            
            <div className="space-y-4">
              {/* Voice Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Voice Selection
                </label>
                <select
                  value={settings.voiceSettings.voice}
                  onChange={(e) => dispatch(updateVoiceSettings({ voice: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="default">Default Voice</option>
                  {voices.map((voice, index) => (
                    <option key={index} value={voice.name}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>

              {/* Speed Control */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Speaking Speed: {settings.voiceSettings.speed}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={settings.voiceSettings.speed}
                  onChange={(e) => dispatch(updateVoiceSettings({ speed: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  aria-label="Adjust speaking speed"
                />
              </div>

              {/* Volume Control */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Volume: {Math.round(settings.voiceSettings.volume * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.voiceSettings.volume}
                  onChange={(e) => dispatch(updateVoiceSettings({ volume: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  aria-label="Adjust volume"
                />
              </div>
            </div>
          </div>

          {/* Keyboard Navigation Help */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2 flex items-center space-x-2">
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Keyboard Navigation</span>
            </h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <kbd className="bg-blue-200 px-1 rounded">Tab</kbd> - Navigate forward</li>
              <li>• <kbd className="bg-blue-200 px-1 rounded">Shift+Tab</kbd> - Navigate backward</li>
              <li>• <kbd className="bg-blue-200 px-1 rounded">Space</kbd> - Start/stop recording</li>
              <li>• <kbd className="bg-blue-200 px-1 rounded">Enter</kbd> - Activate buttons</li>
              <li>• <kbd className="bg-blue-200 px-1 rounded">Esc</kbd> - Close dialogs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};