import { screen, fireEvent, waitFor, within } from '@testing-library/react';
import SearchResults from '../src/components/SearchResults/SearchResults';
import {
  renderWithProviders,
  mockSongs,
  emptySearchState,
  mockFetchSuccess,
} from './test-utils';

const withResults = (extra = {}) => ({
  search: { ...emptySearchState, results: mockSongs, query: 'Coldplay' },
  ...extra,
});

describe('SearchResults', () => {
  test('renderiza la lista de canciones con datos simulados', () => {
    renderWithProviders(<SearchResults />, { preloadedState: withResults() });

    expect(screen.getByRole('heading', { name: /resultados/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Agregar a mi biblioteca' })).toHaveLength(3);
    // el contador de resultados aparece junto al título
    expect(screen.getByRole('heading', { name: /resultados\s*3/i })).toBeInTheDocument();
  });

  test('cada canción muestra título, artista y álbum', () => {
    renderWithProviders(<SearchResults />, { preloadedState: withResults() });

    mockSongs.forEach((song) => {
      expect(screen.getByRole('link', { name: song.title })).toBeInTheDocument();
      expect(screen.getByText(song.album)).toBeInTheDocument();
    });
    expect(screen.getAllByText('Coldplay')).toHaveLength(3);
  });

  test('cada título enlaza a la página de detalle de la canción', () => {
    renderWithProviders(<SearchResults />, { preloadedState: withResults() });

    expect(screen.getByRole('link', { name: 'Yellow' })).toHaveAttribute('href', '/song/1');
    expect(screen.getByRole('link', { name: 'Fix You' })).toHaveAttribute('href', '/song/3');
  });

  test('"Agregar a mi biblioteca" agrega la canción al store', () => {
    const { store } = renderWithProviders(<SearchResults />, {
      preloadedState: withResults(),
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Agregar a mi biblioteca' })[0]);

    expect(store.getState().library).toEqual([mockSongs[0]]);
    // el botón de esa canción pasa a "Agregada ✓"
    expect(screen.getByRole('button', { name: 'Agregada ✓' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Agregar a mi biblioteca' })).toHaveLength(2);
  });

  test('una canción que ya está en la biblioteca aparece como "Agregada ✓" y no se duplica', () => {
    const { store } = renderWithProviders(<SearchResults />, {
      preloadedState: withResults({ library: [mockSongs[1]] }),
    });

    const added = screen.getByRole('button', { name: 'Agregada ✓' });
    fireEvent.click(added);

    expect(store.getState().library).toHaveLength(1);
  });

  test('muestra "Cargando..." mientras se hace la petición y oculta la lista', () => {
    renderWithProviders(<SearchResults />, {
      preloadedState: {
        search: { ...emptySearchState, results: mockSongs, loading: true, query: 'Coldplay' },
      },
    });

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Yellow' })).not.toBeInTheDocument();
  });

  test('muestra un mensaje de error con opción de reintentar', async () => {
    mockFetchSuccess({ album: [{ idAlbum: '9', strAlbum: 'Reintento', strArtist: 'Oasis' }] });
    const { store } = renderWithProviders(<SearchResults />, {
      preloadedState: {
        search: { ...emptySearchState, error: 'La API respondió con el estado 404.', query: 'Oasis' },
      },
    });

    expect(
      screen.getByText('Hubo un problema al cargar los datos. Intenta nuevamente.')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(global.fetch.mock.calls[0][0]).toContain('s=Oasis');
    expect(await screen.findByRole('link', { name: 'Reintento' })).toBeInTheDocument();
    expect(store.getState().search.error).toBeNull();
  });

  test('muestra un mensaje cuando no hay resultados para la búsqueda', () => {
    renderWithProviders(<SearchResults />, {
      preloadedState: { search: { ...emptySearchState, query: 'xyzxyz' } },
    });

    expect(screen.getByText(/No se encontraron resultados para "xyzxyz"/)).toBeInTheDocument();
  });

  test('antes de buscar invita al usuario a escribir un artista', () => {
    renderWithProviders(<SearchResults />);

    expect(screen.getByText(/Busca un artista para ver sus álbumes/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /agregar/i })).not.toBeInTheDocument();
  });
});
