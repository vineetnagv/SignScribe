import { useState, useEffect, useCallback } from 'react';
import { User as SupabaseUser, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { useAppDispatch } from '../store';
import { setUser, setLoading, setError, logout } from '../store/slices/userSlice';

export const useAuth = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoadingState] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const fetchUserProfile = useCallback(async (user: SupabaseUser) => {
    try {
      let { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // User profile doesn't exist, create it
        try {
          const { error: insertError } = await supabase
            .from('user_profiles')
            .insert([
              {
                id: user.id,
                email: user.email || '',
                full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                user_type: 'primary_user',
                preferences: {
                  fontSize: 'medium',
                  theme: 'light',
                  colorblindMode: false,
                  reducedMotion: false,
                  defaultLanguage: 'en',
                  defaultOutputLanguage: 'en',
                  interfaceLanguage: 'en',
                },
                accessibility_settings: {
                  screenReaderOptimized: false,
                  keyboardNavigationOnly: false,
                  gestureNavigation: false,
                  vibrationFeedback: false,
                  visualIndicatorsOnly: false,
                },
              },
            ]);
          if (insertError) throw insertError;
          
          // Retry fetching the profile
          const { data: newProfile, error: newError } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', user.id)
            .single();
          
          if (newError) throw newError;
          profile = newProfile;
        } catch (createError) {
          console.error('Error creating user profile:', createError);
          dispatch(setError('Failed to create user profile'));
          return;
        }
      } else if (error) {
        throw error;
      }

      if (!profile) {
        // Profile doesn't exist but no error occurred - this shouldn't happen
        console.warn('Profile is null but no error occurred');
        return;
      }

      const preferences = profile.preferences as Record<string, unknown> || {};
      const accessibilitySettings = profile.accessibility_settings as Record<string, unknown> || {};

      dispatch(setUser({
        id: profile.id,
        name: profile.full_name || 'User',
        email: profile.email || '',
        userType: profile.user_type || 'primary_user',
        preferences: {
          fontSize: (preferences.fontSize as string) || 'medium',
          theme: (preferences.theme as string) || 'light',
          colorblindMode: Boolean(preferences.colorblindMode),
          reducedMotion: Boolean(preferences.reducedMotion),
          preferredLanguage: (preferences.interfaceLanguage as string) || 'en',
          defaultOutputLanguage: (preferences.defaultOutputLanguage as string) || 'en',
          interfaceMode: profile.user_type || 'primary_user',
        },
        accessibilityNeeds: {
          screenReaderOptimized: Boolean(accessibilitySettings.screenReaderOptimized),
          keyboardNavigationOnly: Boolean(accessibilitySettings.keyboardNavigationOnly),
          gestureNavigation: Boolean(accessibilitySettings.gestureNavigation),
          vibrationFeedback: Boolean(accessibilitySettings.vibrationFeedback),
          visualIndicatorsOnly: Boolean(accessibilitySettings.visualIndicatorsOnly),
        },
      }));
    } catch (error) {
      console.error('Error fetching user profile:', error);
      dispatch(setError('Failed to load user profile'));
    }
  }, [dispatch]);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const initAuth = async () => {
      try {
        
        // Add timeout to prevent infinite loading - reduced to 2 seconds
        timeoutId = setTimeout(() => {
          setAuthError('Authentication service timeout - please try again');
          setLoadingState(false);
          // Force dispatch logout to clear any partial state
          dispatch(logout());
        }, 2000);

        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          setAuthError(`Authentication error: ${error.message}`);
          setLoadingState(false);
          clearTimeout(timeoutId);
          return;
        }

        setSession(session);
        
        if (session?.user) {
          try {
            await fetchUserProfile(session.user);
          } catch (error) {
            console.error('Failed to fetch user profile during init:', error);
            // Set fallback user object if profile fetch fails
            dispatch(setUser({
              id: session.user.id,
              name: session.user.email?.split('@')[0] || 'User',
              email: session.user.email || '',
              userType: 'primary_user',
              preferences: {
                fontSize: 'medium',
                theme: 'light',
                colorblindMode: false,
                reducedMotion: false,
                preferredLanguage: 'en',
                defaultOutputLanguage: 'en',
                interfaceMode: 'primary_user'
              },
              accessibilityNeeds: {
                screenReaderOptimized: false,
                keyboardNavigationOnly: false,
                gestureNavigation: false,
                vibrationFeedback: false,
                visualIndicatorsOnly: false
              }
            }));
          }
        } else {
        }
        
        clearTimeout(timeoutId);
        setLoadingState(false);
      } catch (error) {
        console.error('Auth initialization error:', error);
        setAuthError('Failed to initialize authentication');
        clearTimeout(timeoutId);
        setLoadingState(false);
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        setSession(session);
        if (session?.user) {
          try {
            await fetchUserProfile(session.user);
          } catch (error) {
            console.error('Failed to fetch user profile during auth state change:', error);
            // Set fallback user object if profile fetch fails
            dispatch(setUser({
              id: session.user.id,
              name: session.user.email?.split('@')[0] || 'User',
              email: session.user.email || '',
              userType: 'primary_user',
              preferences: {
                fontSize: 'medium',
                theme: 'light',
                colorblindMode: false,
                reducedMotion: false,
                preferredLanguage: 'en',
                defaultOutputLanguage: 'en',
                interfaceMode: 'primary_user'
              },
              accessibilityNeeds: {
                screenReaderOptimized: false,
                keyboardNavigationOnly: false,
                gestureNavigation: false,
                vibrationFeedback: false,
                visualIndicatorsOnly: false
              }
            }));
          }
        } else {
          dispatch(logout());
        }
      } catch (error) {
        console.error('Auth state change error:', error);
        setAuthError('Authentication state error');
      }
    });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      subscription.unsubscribe();
    };
  }, [dispatch, fetchUserProfile]);

  const signIn = async (email: string, password: string) => {
    try {
      dispatch(setLoading(true));
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      const authError = error as AuthError;
      dispatch(setError(authError.message));
      return { data: null, error: authError };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      dispatch(setLoading(true));
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      const authError = error as AuthError;
      dispatch(setError(authError.message));
      return { data: null, error: authError };
    } finally {
      dispatch(setLoading(false));
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      dispatch(logout());
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return {
    session,
    loading,
    authError,
    signIn,
    signUp,
    signOut,
  };
};