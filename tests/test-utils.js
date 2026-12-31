import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import theme from '../src/theme';
import { setupStore } from '../src/redux/store';

// Datos ficticios: título y álbum distintos para poder distinguirlos en pantalla
export const mockSongs = [
  { id: '1', title: 'Yellow', artist: 'Coldplay', album: 'Parachutes' },
  { id: '2', title: 'Clocks', artist: 'Coldplay', album: 'A Rush of Blood' },
  { id: '3', title: 'Fix You', artist: 'Coldplay', album: 'X&Y' },
];

export const emptySearchState = {
  results: [],
  loading: false,
  error: null,
  query: '',
};

// Respuestas simuladas de fetch
export const mockFetchSuccess = (data) =>
  global.fetch.mockResolvedValue({ ok: true, status: 200, json: async () => data });

export const mockFetchStatus = (status) =>
  global.fetch.mockResolvedValue({ ok: false, status, json: async () => ({}) });

export const mockFetchNetworkError = (message = 'Failed to fetch') =>
  global.fetch.mockRejectedValue(new Error(message));

// Renderiza un componente con store de Redux real (aislado por test), tema y router
export function renderWithProviders(
  ui,
  {
    preloadedState,
    store = setupStore(preloadedState),
    withRouter = true, // App ya trae su propio router: usar false
    route = '/',
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          {withRouter ? (
            <MemoryRouter
              initialEntries={[route]}
              future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
            >
              {children}
            </MemoryRouter>
          ) : (
            children
          )}
        </ThemeProvider>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper }) };
}
