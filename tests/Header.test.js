import { screen } from '@testing-library/react';
import Header from '../src/components/Header/Header';
import { renderWithProviders } from './test-utils';

describe('Header', () => {
  test('muestra el título y el subtítulo de la aplicación', () => {
    renderWithProviders(<Header />);

    expect(screen.getByRole('heading', { level: 1, name: 'Crates' })).toBeInTheDocument();
    expect(screen.getByText('tu colección de canciones favoritas')).toBeInTheDocument();
  });

  test('no muestra contenido adicional', () => {
    const { container } = renderWithProviders(<Header />);

    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(container.querySelector('header')).toHaveTextContent(
      /^\/\/\/\s*Crates\s*tu colección de canciones favoritas$/
    );
  });
});
