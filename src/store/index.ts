import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import userSlice from './slices/userSlice';
import translationSlice from './slices/translationSlice';
import cameraSlice from './slices/cameraSlice';
import settingsSlice from './slices/settingsSlice';

export const store = configureStore({
  reducer: {
    user: userSlice,
    translation: translationSlice,
    camera: cameraSlice,
    settings: settingsSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['camera/setStream'],
        ignoredPaths: ['camera.stream'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;