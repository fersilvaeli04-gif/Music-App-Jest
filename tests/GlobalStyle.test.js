import { render } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import GlobalStyle from '../src/GlobalStyle';
import theme from '../src/theme';

describe('GlobalStyle y tema', () => {
  test('aplica al body los colores y la tipografía del tema', () => {
    render(
      <ThemeProvider theme={theme}>
        <GlobalStyle />
      </ThemeProvider>
    );

    const body = getComputedStyle(document.body);
    expect(body.backgroundColor).toBe('rgb(27, 31, 42)'); // theme.colors.ink #1b1f2a
    expect(body.color).toBe('rgb(242, 239, 233)'); // theme.colors.paper #f2efe9
    expect(body.margin).toBe('0px');
    expect(body.fontFamily).toContain('Work Sans');
  });

  test('el tema define los valores comunes de la app', () => {
    expect(theme.colors).toEqual(
      expect.objectContaining({
        ink: expect.any(String),
        paper: expect.any(String),
        amber: expect.any(String),
        teal: expect.any(String),
        sky: expect.any(String),
        error: expect.any(String),
      })
    );
    expect(theme.fonts.serif).toContain('Source Serif 4');
    expect(theme.fonts.sans).toContain('Work Sans');
    expect(theme.breakpoints.mobile).toBe('480px');
  });
});
