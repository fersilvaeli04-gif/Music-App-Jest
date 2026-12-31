import { screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../src/App';
import { renderWithProviders, mockFetchSuccess, mockFetchStatus } from './test-utils';

const apiResponse = {
  album: [
    { idAlbum: '10', strAlbum: 'Parachutes', strArtist: 'Coldplay' },
    { idAlbum: '11', strAlbum: 'Viva la Vida', strArtist: 'Coldplay' },
  ],
};

// App trae su propio router, por eso no se envuelve en MemoryRouter
const renderApp = (options = {}) =>
  renderWithProviders(<App />, { withRouter: false, ...options });

const search = (artist) => {
  fireEvent.change(screen.getByPlaceholderText(/busca un artista/i), {
    target: { value: artist },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));
};

describe('App', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    window.location.hash = '#/';
  });

  afterEach(() => {
    console.log.mockRestore();
  });

  test('renderiza Header, SearchBar, SearchResults y Library', () => {
    renderApp();

    // Header
    expect(screen.getByRole('heading', { level: 1, name: 'Crates' })).toBeInTheDocument();
    // SearchBar
    expect(screen.getByRole('heading', { name: 'Buscar canciones' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/busca un artista/i)).toBeInTheDocument();
    // SearchResults
    expect(screen.getByRole('heading', { name: 'Resultados' })).toBeInTheDocument();
    // Library
    expect(screen.getByRole('heading', { name: 'Mi biblioteca' })).toBeInTheDocument();
  });

  test('imprime en consola cada vez que la biblioteca se actualiza', () => {
    renderApp();

    expect(console.log).toHaveBeenCalledWith('La biblioteca se ha actualizado:', []);
  });

  test('buscar un artista muestra los resultados de la API', async () => {
    mockFetchSuccess(apiResponse);
    renderApp();

    search('Coldplay');

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Parachutes' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Viva la Vida' })).toBeInTheDocument();
    expect(screen.queryByText('Cargando...')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Agregar a mi biblioteca' })).toHaveLength(2);
  });

  test('agregar una canción la muestra en la biblioteca y se puede eliminar', async () => {
    mockFetchSuccess(apiResponse);
    renderApp();
    search('Coldplay');
    await screen.findByRole('link', { name: 'Parachutes' });

    fireEvent.click(screen.getAllByRole('button', { name: 'Agregar a mi biblioteca' })[0]);

    // aparece en Resultados (marcada como agregada) y también en Library
    expect(screen.getAllByRole('link', { name: 'Parachutes' })).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Agregada ✓' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /mi biblioteca\s*1/i })).toBeInTheDocument();
    expect(screen.queryByText(/Todavía no has agregado canciones/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(screen.getAllByRole('link', { name: 'Parachutes' })).toHaveLength(1);
    expect(screen.getByText(/Todavía no has agregado canciones/)).toBeInTheDocument();
  });

  test('muestra un error y permite reintentar cuando la API falla', async () => {
    mockFetchStatus(404);
    renderApp();

    search('Coldplay');

    expect(
      await screen.findByText('Hubo un problema al cargar los datos. Intenta nuevamente.')
    ).toBeInTheDocument();

    mockFetchSuccess(apiResponse);
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('link', { name: 'Parachutes' })).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.queryByText('Hubo un problema al cargar los datos. Intenta nuevamente.')
      ).not.toBeInTheDocument()
    );
  });

  test('navegar al detalle de una canción muestra la página SongDetail', async () => {
    mockFetchSuccess(apiResponse);
    renderApp();
    search('Coldplay');
    fireEvent.click(await screen.findByRole('link', { name: 'Parachutes' }));

    // la petición del detalle devuelve el álbum completo
    mockFetchSuccess({
      album: [
        { strAlbum: 'Parachutes', strArtist: 'Coldplay', intYearReleased: '2000', strGenre: 'Alternative Rock' },
      ],
    });
    expect(await screen.findByRole('link', { name: /volver a la búsqueda/i })).toBeInTheDocument();
  });
});
