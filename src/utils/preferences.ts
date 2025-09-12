import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserPreferences } from '../types';

const PREFERENCES_STORAGE_KEY = 'signscribe-preferences';

// Save preferences to localStorage
export const savePreferencesToStorage = (preferences: Partial<UserPreferences>) => {
  try {
    const existingPrefs = getPreferencesFromStorage();
    const updatedPrefs = { ...existingPrefs, ...preferences };
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updatedPrefs));
  } catch (error) {
    console.error('Failed to save preferences to localStorage:', error);
  }
};

// Get preferences from localStorage
export const getPreferencesFromStorage = (): Partial<UserPreferences> => {
  try {
    const stored = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Failed to get preferences from localStorage:', error);
    return {};
  }
};

// Save preferences to Supabase (if configured and user is authenticated)
export const savePreferencesToSupabase = async (
  userId: string, 
  preferences: Partial<UserPreferences>
) => {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping remote preference save');
    return;
  }

  try {
    const { error } = await supabase
      .from('user_profiles')
      .update({
        preferences: preferences,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) {
      console.error('Failed to save preferences to Supabase:', error);
      throw error;
    }

    console.log('Preferences saved to Supabase successfully');
  } catch (error) {
    console.error('Error saving preferences to Supabase:', error);
    // Don't throw - fall back to localStorage only
  }
};

// Combined save function that handles both storage methods
export const savePreferences = async (
  userId: string | null,
  preferences: Partial<UserPreferences>
) => {
  // Always save to localStorage for immediate access
  savePreferencesToStorage(preferences);

  // Save to Supabase if user is authenticated
  if (userId) {
    await savePreferencesToSupabase(userId, preferences);
  }
};

// Initialize preferences from storage on app start
export const initializePreferencesFromStorage = (): Partial<UserPreferences> => {
  const storedPrefs = getPreferencesFromStorage();
  
  // Set default values if not present
  const defaultPreferences: UserPreferences = {
    fontSize: 'medium',
    theme: 'light',
    colorblindMode: false,
    reducedMotion: false,
    preferredLanguage: 'en',
    defaultOutputLanguage: 'en',
    interfaceMode: 'primary_user'
  };

  return { ...defaultPreferences, ...storedPrefs };
};