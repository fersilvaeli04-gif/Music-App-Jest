import libraryReducer, { addSong, removeSong } from '../src/redux/slices/librarySlice';
import searchReducer, { fetchSongs, resetResults } from '../src/redux/slices/searchSlice';
import { setupStore } from '../src/redux/store';
import { mockSongs, emptySearchState, mockFetchSuccess, mockFetchStatus, mockFetchNetworkError } from './test-utils';

describe('librarySlice', () => {
  test('el estado inicial es un arreglo vacío', () => {
    expect(libraryReducer(undefined, { type: '@@INIT' })).toEqual([]);
  });

  test('addSong agrega una canción sin mutar el estado anterior', () => {
    const before = [];
    const after = libraryReducer(before, addSong(mockSongs[0]));

    expect(after).toEqual([mockSongs[0]]);
    expect(before).toEqual([]);
  });

  test('addSong no agrega canciones duplicadas', () => {
    const state = libraryReducer([mockSongs[0]], addSong(mockSongs[0]));

    expect(state).toHaveLength(1);
  });

  test('removeSong elimina la canción según su ID', () => {
    const state = libraryReducer(mockSongs, removeSong('2'));

    expect(state.map((s) => s.id)).toEqual(['1', '3']);
  });

  test('removeSong con un ID inexistente no cambia nada', () => {
    expect(libraryReducer(mockSongs, removeSong('999'))).toEqual(mockSongs);
  });
});

describe('searchSlice', () => {
  test('el estado inicial es results [], loading false, error null', () => {
    expect(searchReducer(undefined, { type: '@@INIT' })).toEqual(emptySearchState);
  });

  test('resetResults vuelve al estado inicial', () => {
    const dirty = { results: mockSongs, loading: true, error: 'x', query: 'Coldplay' };

    expect(searchReducer(dirty, resetResults())).toEqual(emptySearchState);
  });

  test('pending activa loading, limpia el error y guarda la consulta', () => {
    const state = searchReducer(
      { ...emptySearchState, error: 'viejo error' },
      fetchSongs.pending('req-1', 'Oasis')
    );

    expect(state).toMatchObject({ loading: true, error: null, query: 'Oasis' });
  });

  test('fulfilled guarda los resultados y desactiva loading', () => {
    const state = searchReducer(
      { ...emptySearchState, loading: true },
      fetchSongs.fulfilled(mockSongs, 'req-1', 'Coldplay')
    );

    expect(state.results).toEqual(mockSongs);
    expect(state.loading).toBe(false);
  });

  test('rejected guarda el mensaje de error (payload o mensaje del error)', () => {
    const withPayload = searchReducer(
      { ...emptySearchState, loading: true },
      fetchSongs.rejected(null, 'req-1', 'Oasis', 'Mensaje con payload')
    );
    expect(withPayload).toMatchObject({ loading: false, error: 'Mensaje con payload' });

    const withoutPayload = searchReducer(
      { ...emptySearchState, loading: true },
      fetchSongs.rejected(new Error('Fallo genérico'), 'req-2', 'Oasis')
    );
    expect(withoutPayload.error).toBe('Fallo genérico');
  });
});

describe('thunk fetchSongs', () => {
  test('transforma los álbumes de la API en canciones', async () => {
    mockFetchSuccess({
      album: [{ idAlbum: '5', strAlbum: 'Parachutes', strArtist: 'Coldplay' }],
    });
    const store = setupStore();

    await store.dispatch(fetchSongs('Coldplay'));

    expect(store.getState().search.results).toEqual([
      { id: '5', title: 'Parachutes', artist: 'Coldplay', album: 'Parachutes' },
    ]);
    expect(store.getState().search.error).toBeNull();
  });

  test('si la API devuelve album: null, los resultados quedan vacíos', async () => {
    mockFetchSuccess({ album: null });
    const store = setupStore();

    await store.dispatch(fetchSongs('Nadie'));

    expect(store.getState().search.results).toEqual([]);
    expect(store.getState().search.loading).toBe(false);
  });

  test('una respuesta HTTP de error rechaza con el estado', async () => {
    mockFetchStatus(404);
    const store = setupStore();

    await store.dispatch(fetchSongs('Coldplay'));

    expect(store.getState().search.error).toBe('La API respondió con el estado 404.');
  });

  test('un error de red rechaza con el mensaje del error', async () => {
    mockFetchNetworkError('Failed to fetch');
    const store = setupStore();

    await store.dispatch(fetchSongs('Coldplay'));

    expect(store.getState().search.error).toBe('Failed to fetch');
  });

  test('un error sin mensaje usa un texto por defecto', async () => {
    global.fetch.mockRejectedValue(new Error(''));
    const store = setupStore();

    await store.dispatch(fetchSongs('Coldplay'));

    expect(store.getState().search.error).toBe('No se pudo conectar con la API.');
  });
});
