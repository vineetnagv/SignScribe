import React, { PropsWithChildren } from 'react';
import { render } from '@testing-library/react';
import type { RenderOptions } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import type { PreloadedState } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

import type { AppStore, RootState } from '../store';
import { userSlice } from '../store/slices/userSlice';

// This type interface extends the default options for render from RTL, as well
// as allows the user to specify other things such as initialState, store.
interface ExtendedRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: PreloadedState<RootState>;
  store?: AppStore;
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState = {},
    // Automatically create a store instance if no store was passed in
    store = configureStore({
      reducer: {
        user: userSlice.reducer,
      },
      preloadedState,
    }),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: PropsWithChildren<{}>): JSX.Element {
    return (
      <Provider store={store}>
        <BrowserRouter>
          {children}
        </BrowserRouter>
      </Provider>
    );
  }

  // Return an object with the store and all of RTL's query functions
  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}

// Create mock user states for testing
export const mockUserStates = {
  authenticated: {
    user: {
      isAuthenticated: true,
      isLoading: false,
      currentUser: {
        id: 'test-user-id',
        name: 'Test User',
        email: 'test@example.com',
        userType: 'primary_user' as const,
        preferences: {
          fontSize: 'medium' as const,
          theme: 'light' as const,
          colorblindMode: false,
          reducedMotion: false,
          preferredLanguage: 'en',
          defaultOutputLanguage: 'en',
          interfaceMode: 'primary_user',
        },
        accessibilityNeeds: {
          screenReaderOptimized: false,
          keyboardNavigationOnly: false,
          gestureNavigation: false,
          vibrationFeedback: false,
          visualIndicatorsOnly: false,
        },
      },
      error: null,
    },
  },
  unauthenticated: {
    user: {
      isAuthenticated: false,
      isLoading: false,
      currentUser: null,
      error: null,
    },
  },
  loading: {
    user: {
      isAuthenticated: false,
      isLoading: true,
      currentUser: null,
      error: null,
    },
  },
  error: {
    user: {
      isAuthenticated: false,
      isLoading: false,
      currentUser: null,
      error: 'Test error message',
    },
  },
};