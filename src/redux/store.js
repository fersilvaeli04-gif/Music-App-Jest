import { configureStore, combineReducers } from '@reduxjs/toolkit';
import libraryReducer from './slices/librarySlice';
import searchReducer from './slices/searchSlice';

// El estado global queda como { library: [...], search: { results, loading, error, query } }
export const rootReducer = combineReducers({
  library: libraryReducer,
  search: searchReducer,
});

// Fábrica de stores: la app usa una instancia; los tests crean una nueva por prueba.
// configureStore activa Redux DevTools y thunk automáticamente.
export const setupStore = (preloadedState) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
  });

const store = setupStore();

export default store;
