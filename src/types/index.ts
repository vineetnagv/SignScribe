export interface Translation {
  id: string;
  timestamp: Date;
  originalVideo?: string;
  translatedText: string;
  confidence: number;
  language: string;
  processingTime: number;
  userId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  userType: UserType;
  preferences: UserPreferences;
  accessibilityNeeds: AccessibilitySettings;
}

export interface UserPreferences {
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  theme: 'light' | 'dark' | 'system';
  colorblindMode: boolean;
  reducedMotion: boolean;
  preferredLanguage: string;
  defaultOutputLanguage: string;
  interfaceMode: UserType;
}

export interface VoiceSettings {
  voice: string;
  speed: number;
  pitch: number;
  volume: number;
}

export interface AccessibilitySettings {
  screenReaderOptimized: boolean;
  keyboardNavigationOnly: boolean;
  gestureNavigation: boolean;
  vibrationFeedback: boolean;
  visualIndicatorsOnly: boolean;
}

export type UserType = 
  | 'primary_user'           // Deaf and Hard-of-hearing
  | 'communication_partner'  // Family, Friends, Colleagues  
  | 'educator'              // Teachers, Service Providers
  | 'researcher'            // Language Professionals, Researchers
  | 'general_public';       // General Awareness Users

export interface TranslationSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  translations: Translation[];
  participants: string[];
  context: string;
}

export interface CameraState {
  isActive: boolean;
  stream?: MediaStream;
  isRecording: boolean;
  error?: string;
  permissionStatus: 'granted' | 'denied' | 'prompt';
}

export interface ProcessingState {
  isProcessing: boolean;
  progress: number;
  estimatedTimeRemaining?: number;
  error?: string;
}

export interface AppState {
  user: User | null;
  currentSession: TranslationSession | null;
  camera: CameraState;
  processing: ProcessingState;
  translations: Translation[];
  settings: UserPreferences;
  isOffline: boolean;
}