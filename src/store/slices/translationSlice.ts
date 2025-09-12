import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Translation, TranslationSession, ProcessingState } from '../../types';

interface TranslationState {
  currentSession: TranslationSession | null;
  translations: Translation[];
  processing: ProcessingState;
  history: Translation[];
  selectedLanguage: string;
}

const initialState: TranslationState = {
  currentSession: null,
  translations: [],
  processing: {
    isProcessing: false,
    progress: 0,
  },
  history: [],
  selectedLanguage: 'en',
};

const translationSlice = createSlice({
  name: 'translation',
  initialState,
  reducers: {
    startSession: (state, action: PayloadAction<TranslationSession>) => {
      state.currentSession = action.payload;
    },
    endSession: (state) => {
      if (state.currentSession) {
        state.currentSession.endTime = new Date();
        state.history = [...state.history, ...state.translations];
        state.translations = [];
      }
      state.currentSession = null;
    },
    addTranslation: (state, action: PayloadAction<Translation>) => {
      state.translations.push(action.payload);
    },
    updateProcessing: (state, action: PayloadAction<Partial<ProcessingState>>) => {
      state.processing = { ...state.processing, ...action.payload };
    },
    setSelectedLanguage: (state, action: PayloadAction<string>) => {
      state.selectedLanguage = action.payload;
    },
    clearHistory: (state) => {
      state.history = [];
    },
    exportTranslations: () => {
      // Export logic would be handled by a side effect
    },
  },
});

export const {
  startSession,
  endSession,
  addTranslation,
  updateProcessing,
  setSelectedLanguage,
  clearHistory,
  exportTranslations,
} = translationSlice.actions;
export default translationSlice.reducer;