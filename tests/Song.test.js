import { screen, fireEvent } from '@testing-library/react';
import Song from '../src/components/Song/Song';
import { renderWithProviders } from './test-utils';

const baseProps = {
  id: '42',
  index: 1,
  title: 'Yellow',
  artist: 'Coldplay',
  album: 'Parachutes',
};

describe('Song', () => {
  test('muestra índice, título, artista y álbum', () => {
    renderWithProviders(<Song {...baseProps} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Yellow' })).toHaveAttribute('href', '/song/42');
    expect(screen.getByText('Coldplay')).toBeInTheDocument();
    expect(screen.getByText('Parachutes')).toBeInTheDocument();
  });

  test('muestra la duración solo si se proporciona', () => {
    const { rerender } = renderWithProviders(<Song {...baseProps} />);
    expect(screen.queryByText('4:29')).not.toBeInTheDocument();

    rerender(<Song {...baseProps} duration="4:29" />);
    expect(screen.getByText('4:29')).toBeInTheDocument();
  });

  test('sin onAdd ni onRemove no muestra botones', () => {
    renderWithProviders(<Song {...baseProps} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  test('el botón de agregar ejecuta onAdd', () => {
    const onAdd = jest.fn();
    renderWithProviders(<Song {...baseProps} onAdd={onAdd} />);

    fireEvent.click(screen.getByRole('button', { name: 'Agregar a mi biblioteca' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  test('si ya está agregada muestra "Agregada ✓" y no ejecuta onAdd', () => {
    const onAdd = jest.fn();
    renderWithProviders(<Song {...baseProps} onAdd={onAdd} isAdded />);

    fireEvent.click(screen.getByRole('button', { name: 'Agregada ✓' }));

    expect(onAdd).not.toHaveBeenCalled();
  });

  test('el botón Eliminar ejecuta onRemove', () => {
    const onRemove = jest.fn();
    renderWithProviders(<Song {...baseProps} onRemove={onRemove} />);

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
