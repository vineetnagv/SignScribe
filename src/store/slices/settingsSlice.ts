import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserPreferences } from '../../types';

const initialState: UserPreferences = {
  fontSize: 'medium',
  highContrast: false,
  reducedMotion: false,
  preferredLanguage: 'en',
  voiceSettings: {
    voice: 'default',
    speed: 1,
    pitch: 1,
    volume: 0.8,
  },
  interfaceMode: 'primary_user',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateSettings: (state, action: PayloadAction<Partial<UserPreferences>>) => {
      return { ...state, ...action.payload };
    },
    resetSettings: () => initialState,
    setFontSize: (state, action: PayloadAction<UserPreferences['fontSize']>) => {
      state.fontSize = action.payload;
    },
    setHighContrast: (state, action: PayloadAction<boolean>) => {
      state.highContrast = action.payload;
    },
    setReducedMotion: (state, action: PayloadAction<boolean>) => {
      state.reducedMotion = action.payload;
    },
    updateVoiceSettings: (state, action: PayloadAction<Partial<UserPreferences['voiceSettings']>>) => {
      state.voiceSettings = { ...state.voiceSettings, ...action.payload };
    },
  },
});

export const {
  updateSettings,
  resetSettings,
  setFontSize,
  setHighContrast,
  setReducedMotion,
  updateVoiceSettings,
} = settingsSlice.actions;
export default settingsSlice.reducer;