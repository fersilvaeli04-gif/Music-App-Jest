import { screen, fireEvent } from '@testing-library/react';
import Library from '../src/components/Library/Library';
import { renderWithProviders, mockSongs } from './test-utils';

describe('Library', () => {
  test('muestra las canciones agregadas a la biblioteca', () => {
    renderWithProviders(<Library />, { preloadedState: { library: mockSongs } });

    expect(screen.getByRole('heading', { name: /mi biblioteca\s*3/i })).toBeInTheDocument();
    mockSongs.forEach((song) => {
      expect(screen.getByRole('link', { name: song.title })).toBeInTheDocument();
      expect(screen.getByText(song.album)).toBeInTheDocument();
    });
    expect(screen.getAllByText('Coldplay')).toHaveLength(3);
  });

  test('cada canción tiene un botón "Eliminar"', () => {
    renderWithProviders(<Library />, { preloadedState: { library: mockSongs } });

    expect(screen.getAllByRole('button', { name: 'Eliminar' })).toHaveLength(3);
    // en la biblioteca no se ofrece volver a agregar
    expect(screen.queryByRole('button', { name: /agregar/i })).not.toBeInTheDocument();
  });

  test('"Eliminar" quita la canción de la biblioteca y del store', () => {
    const { store } = renderWithProviders(<Library />, {
      preloadedState: { library: mockSongs },
    });

    // "Clocks" es la segunda canción: se elimina con el segundo botón "Eliminar"
    fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[1]);

    expect(screen.queryByRole('link', { name: 'Clocks' })).not.toBeInTheDocument();
    expect(store.getState().library.map((s) => s.id)).toEqual(['1', '3']);
    expect(screen.getAllByRole('button', { name: 'Eliminar' })).toHaveLength(2);
  });

  test('al eliminar la última canción vuelve el mensaje de biblioteca vacía', () => {
    renderWithProviders(<Library />, { preloadedState: { library: [mockSongs[0]] } });

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(screen.getByText(/Todavía no has agregado canciones/)).toBeInTheDocument();
  });

  test('una biblioteca vacía muestra un mensaje y no muestra contador', () => {
    renderWithProviders(<Library />);

    expect(screen.getByText(/Todavía no has agregado canciones/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mi biblioteca' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Eliminar' })).not.toBeInTheDocument();
  });
});
