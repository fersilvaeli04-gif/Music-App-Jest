import '@testing-library/jest-dom';

// jsdom no trae fetch: lo reemplazamos por un mock limpio en cada test
beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.clearAllMocks();
});
