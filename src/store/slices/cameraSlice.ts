import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CameraState } from '../../types';

const initialState: CameraState = {
  isActive: false,
  isRecording: false,
  permissionStatus: 'prompt',
};

const cameraSlice = createSlice({
  name: 'camera',
  initialState,
  reducers: {
    setActive: (state, action: PayloadAction<boolean>) => {
      state.isActive = action.payload;
    },
    setStream: (state, action: PayloadAction<MediaStream | undefined>) => {
      state.stream = action.payload;
    },
    setRecording: (state, action: PayloadAction<boolean>) => {
      state.isRecording = action.payload;
    },
    setPermissionStatus: (state, action: PayloadAction<'granted' | 'denied' | 'prompt'>) => {
      state.permissionStatus = action.payload;
    },
    setError: (state, action: PayloadAction<string | undefined>) => {
      state.error = action.payload;
    },
    resetCamera: (state) => {
      state.isActive = false;
      state.stream = undefined;
      state.isRecording = false;
      state.error = undefined;
    },
  },
});

export const {
  setActive,
  setStream,
  setRecording,
  setPermissionStatus,
  setError,
  resetCamera,
} = cameraSlice.actions;
export default cameraSlice.reducer;