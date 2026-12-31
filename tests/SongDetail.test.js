import { screen, fireEvent } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import SongDetail from '../src/pages/SongDetail/SongDetail';
import { renderWithProviders, mockFetchSuccess } from './test-utils';

const renderDetail = (id = '2115888') =>
  renderWithProviders(
    <Routes>
      <Route path="/song/:id" element={<SongDetail />} />
    </Routes>,
    { route: `/song/${id}` }
  );

const fullAlbum = {
  album: [
    {
      strAlbum: 'Definitely Maybe',
      strArtist: 'Oasis',
      intYearReleased: '1994',
      strGenre: 'Britpop',
    },
  ],
};

describe('SongDetail', () => {
  test('lee el id de la URL y pide los detalles a la API', async () => {
    mockFetchSuccess(fullAlbum);
    renderDetail('2115888');

    expect(global.fetch.mock.calls[0][0]).toContain('album.php?m=2115888');
    await screen.findByRole('heading', { name: 'Definitely Maybe' });
  });

  test('muestra "Cargando..." mientras llegan los datos', async () => {
    mockFetchSuccess(fullAlbum);
    renderDetail();

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Definitely Maybe' });
    expect(screen.queryByText('Cargando...')).not.toBeInTheDocument();
  });

  test('muestra título, artista, álbum, año y género', async () => {
    mockFetchSuccess(fullAlbum);
    renderDetail();

    expect(await screen.findByRole('heading', { name: 'Definitely Maybe' })).toBeInTheDocument();
    expect(screen.getByText(/Artista:/).parentElement).toHaveTextContent('Oasis');
    expect(screen.getByText(/Álbum:/).parentElement).toHaveTextContent('Definitely Maybe');
    expect(screen.getByText(/Año de lanzamiento:/).parentElement).toHaveTextContent('1994');
    expect(screen.getByText(/Género:/).parentElement).toHaveTextContent('Britpop');
  });

  test('omite año y género cuando la API no los trae', async () => {
    mockFetchSuccess({ album: [{ strAlbum: 'Sin datos', strArtist: 'Anónimo' }] });
    renderDetail();

    await screen.findByRole('heading', { name: 'Sin datos' });
    expect(screen.queryByText(/Año de lanzamiento:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Género:/)).not.toBeInTheDocument();
  });

  test('muestra un mensaje si no se encontró información', async () => {
    mockFetchSuccess({ album: null });
    renderDetail('0');

    expect(await screen.findByText('No se encontró información para esta canción.')).toBeInTheDocument();
  });

  test('muestra el error y "Reintentar" vuelve a pedir los datos', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch
      .mockResolvedValueOnce({ ok: false, status: 500, json: async () => ({}) })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => fullAlbum });
    renderDetail();

    expect(
      await screen.findByText('Hubo un problema al cargar los datos. Intenta nuevamente.')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('heading', { name: 'Definitely Maybe' })).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(2);
    console.error.mockRestore();
  });

  test('tiene un enlace para volver a la búsqueda', async () => {
    mockFetchSuccess(fullAlbum);
    renderDetail();

    expect(screen.getByRole('link', { name: /volver a la búsqueda/i })).toHaveAttribute('href', '/');
    await screen.findByRole('heading', { name: 'Definitely Maybe' });
  });
});
