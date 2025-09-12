import React from 'react';
import { X, Settings, Shield, ShieldCheck, Globe, Bell, Eye, Palette, Monitor, Volume2, Smartphone } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { updatePreferences } from '../../store/slices/userSlice';
import { setFontSize, setHighContrast, setReducedMotion, updateVoiceSettings } from '../../store/slices/settingsSlice';
import { useTheme } from '../../hooks/useTheme';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { UserType } from '../../types';
import { FontSizeSlider } from '../ui/FontSizeSlider';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();
  const { currentUser } = useAppSelector(state => state.user);
  const settings = useAppSelector(state => state.settings);
  const { theme, colorblindMode, setTheme, setColorblindMode } = useTheme();
  const { getVoices } = useTextToSpeech();

  if (!isOpen) return null;

  const preferences = currentUser?.preferences;
  const voices = getVoices();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 flex items-center space-x-2">
            <Settings className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>Settings & Preferences</span>
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500"
            aria-label="Close settings"
          >
            <X className="h-5 w-5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
          </button>
        </div>

        {/* Settings Content */}
        <div className="p-6 space-y-8">
          {/* User Preferences */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center space-x-2">
              <Globe className="h-5 w-5 text-gray-600 dark:text-gray-400" aria-hidden="true" />
              <span>User Preferences</span>
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Default User Mode
                </label>
                <select
                  value={currentUser?.userType || 'primary_user'}
                  onChange={(e) => dispatch(updatePreferences({ interfaceMode: e.target.value as UserType }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="primary_user">Sign Language User</option>
                  <option value="communication_partner">Communication Partner</option>
                  <option value="educator">Educator</option>
                  <option value="researcher">Researcher</option>
                  <option value="general_public">General Public</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Default Translation Language
                </label>
                <select
                  value={preferences?.defaultOutputLanguage || 'en'}
                  onChange={(e) => dispatch(updatePreferences({ defaultOutputLanguage: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="bn">বাংলা (Bengali)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="ta">தமিழ் (Tamil)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="de">Deutsch (German)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Interface Language
                </label>
                <select
                  value={preferences?.preferredLanguage || 'en'}
                  onChange={(e) => dispatch(updatePreferences({ preferredLanguage: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="bn">বাংলা (Bengali)</option>
                  <option value="te">తెలుగు (Telugu)</option>
                  <option value="mr">मराठी (Marathi)</option>
                  <option value="ta">தমিழ় (Tamil)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="de">Deutsch (German)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Appearance & Accessibility Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center space-x-2">
              <Eye className="h-5 w-5 text-gray-600 dark:text-gray-400" aria-hidden="true" />
              <span>Appearance & Accessibility</span>
            </h3>
            
            {/* Font Size Slider */}
            <div className="mb-6">
              <FontSizeSlider
                value={settings.fontSize || 'medium'}
                onChange={(size) => dispatch(setFontSize(size))}
                showPreview={true}
              />
            </div>

            {/* Theme Settings */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-800 dark:text-gray-200 mb-3 flex items-center space-x-2">
                <Monitor className="h-4 w-4 text-gray-600 dark:text-gray-400" aria-hidden="true" />
                <span>Theme</span>
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {(['light', 'dark'] as const).map((themeOption) => (
                  <button
                    key={themeOption}
                    onClick={() => setTheme(themeOption)}
                    className={`px-4 py-3 border rounded-lg text-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      theme === themeOption
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                        : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="capitalize font-medium">{themeOption}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Options */}
            <div className="space-y-4">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) => dispatch(setHighContrast(e.target.checked))}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div>
                  <span className="text-gray-900 dark:text-gray-100 font-medium">High Contrast Mode</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Increases contrast for better visibility</p>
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
                  <span className="text-gray-900 dark:text-gray-100 font-medium">Reduce Motion</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Minimizes animations and transitions</p>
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
                    <span className="text-gray-900 dark:text-gray-100 font-medium">Colorblind-Friendly Mode</span>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Adjusts colors for better accessibility</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Privacy & Security */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center space-x-2">
              <Shield className="h-5 w-5 text-gray-600 dark:text-gray-400" aria-hidden="true" />
              <span>Privacy & Security</span>
            </h3>
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2 flex items-center space-x-2">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Your Privacy is Protected</span>
                </h4>
                <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                  <li>• Video processing happens locally on your device</li>
                  <li>• No video data is stored on our servers</li>
                  <li>• End-to-end encryption for all communications</li>
                  <li>• Full GDPR and CCPA compliance</li>
                </ul>
              </div>
              
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  defaultChecked={false}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div>
                  <span className="text-gray-900 dark:text-gray-100 font-medium">Allow anonymous usage analytics</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Help us improve SignScribe with anonymous usage data</p>
                </div>
              </label>
            </div>
          </div>

          {/* Voice Settings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-gray-600 dark:text-gray-400" aria-hidden="true" />
              <span>Voice Settings</span>
            </h3>
            
            <div className="space-y-4">
              {/* Voice Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Voice Selection
                </label>
                <select
                  value={settings.voiceSettings.voice}
                  onChange={(e) => dispatch(updateVoiceSettings({ voice: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center space-x-2">
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>Keyboard Navigation</span>
            </h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• <kbd className="bg-blue-200 dark:bg-blue-800 px-1 rounded">Tab</kbd> - Navigate forward</li>
              <li>• <kbd className="bg-blue-200 dark:bg-blue-800 px-1 rounded">Shift+Tab</kbd> - Navigate backward</li>
              <li>• <kbd className="bg-blue-200 dark:bg-blue-800 px-1 rounded">Space</kbd> - Start/stop recording</li>
              <li>• <kbd className="bg-blue-200 dark:bg-blue-800 px-1 rounded">Enter</kbd> - Activate buttons</li>
              <li>• <kbd className="bg-blue-200 dark:bg-blue-800 px-1 rounded">Esc</kbd> - Close dialogs</li>
            </ul>
          </div>

          {/* Notifications */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center space-x-2">
              <Bell className="h-5 w-5 text-gray-600 dark:text-gray-400" aria-hidden="true" />
              <span>Notifications</span>
            </h3>
            <div className="space-y-4">
              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  defaultChecked={true}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div>
                  <span className="text-gray-900 dark:text-gray-100 font-medium">Translation complete notifications</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Get notified when translations are ready</p>
                </div>
              </label>

              <label className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  defaultChecked={false}
                  className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <div>
                  <span className="text-gray-900 dark:text-gray-100 font-medium">Low accuracy warnings</span>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Alert when translation confidence is low</p>
                </div>
              </label>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};