import { screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '../src/components/SearchBar/SearchBar';
import {
  renderWithProviders,
  mockFetchSuccess,
  emptySearchState,
  mockSongs,
} from './test-utils';

const apiResponse = {
  album: [
    { idAlbum: '10', strAlbum: 'Parachutes', strArtist: 'Coldplay' },
    { idAlbum: '11', strAlbum: 'Viva la Vida', strArtist: 'Coldplay' },
  ],
};

const getInput = () => screen.getByPlaceholderText(/busca un artista/i);

describe('SearchBar', () => {
  test('renderiza el input y el botón Buscar', () => {
    renderWithProviders(<SearchBar />);

    expect(getInput()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Limpiar' })).not.toBeInTheDocument();
  });

  test('el usuario puede escribir y el valor del input cambia', () => {
    renderWithProviders(<SearchBar />);

    fireEvent.change(getInput(), { target: { value: 'Coldplay' } });

    expect(getInput()).toHaveValue('Coldplay');
  });

  test('ejecuta la búsqueda al hacer clic en "Buscar"', async () => {
    mockFetchSuccess(apiResponse);
    const { store } = renderWithProviders(<SearchBar />);

    fireEvent.change(getInput(), { target: { value: 'Coldplay' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][0]).toContain('searchalbum.php?s=Coldplay');
    await waitFor(() => expect(store.getState().search.results).toHaveLength(2));
    expect(store.getState().search.query).toBe('Coldplay');
  });

  test('ejecuta la búsqueda al presionar Enter', async () => {
    mockFetchSuccess(apiResponse);
    const { store } = renderWithProviders(<SearchBar />);

    await userEvent.type(getInput(), 'Oasis{enter}');

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch.mock.calls[0][0]).toContain('searchalbum.php?s=Oasis');
    await waitFor(() => expect(store.getState().search.loading).toBe(false));
  });

  test('codifica en la URL los nombres con espacios o caracteres especiales', async () => {
    mockFetchSuccess({ album: null });
    const { store } = renderWithProviders(<SearchBar />);

    fireEvent.change(getInput(), { target: { value: 'Daft Punk' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(global.fetch.mock.calls[0][0]).toContain('s=Daft%20Punk');
    await waitFor(() => expect(store.getState().search.loading).toBe(false));
  });

  test('no busca si el campo está vacío o solo tiene espacios', () => {
    renderWithProviders(<SearchBar />);

    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    fireEvent.change(getInput(), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('muestra el spinner y deshabilita el botón mientras carga', () => {
    renderWithProviders(<SearchBar />, {
      preloadedState: { search: { ...emptySearchState, loading: true, query: 'Coldplay' } },
    });

    const button = screen.getByRole('button', { name: /buscando/i });
    expect(button).toBeDisabled();
  });

  test('no lanza otra búsqueda si ya hay una en curso', () => {
    renderWithProviders(<SearchBar />, {
      preloadedState: { search: { ...emptySearchState, loading: true, query: 'Coldplay' } },
    });

    fireEvent.change(getInput(), { target: { value: 'Oasis' } });
    fireEvent.submit(getInput());

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('"Limpiar" vacía el input y reinicia los resultados', () => {
    const { store } = renderWithProviders(<SearchBar />, {
      preloadedState: {
        search: { ...emptySearchState, results: mockSongs, query: 'Coldplay' },
      },
    });

    fireEvent.change(getInput(), { target: { value: 'Cold' } });
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar' }));

    expect(getInput()).toHaveValue('');
    expect(store.getState().search).toEqual(emptySearchState);
  });
});
