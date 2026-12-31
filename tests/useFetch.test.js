import { renderHook, waitFor, act } from '@testing-library/react';
import useFetch from '../src/hooks/useFetch';
import { mockFetchSuccess, mockFetchStatus, mockFetchNetworkError } from './test-utils';

describe('useFetch', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  test('con url null no hace ninguna petición', () => {
    const { result } = renderHook(() => useFetch(null));

    expect(global.fetch).not.toHaveBeenCalled();
    expect(result.current).toMatchObject({ data: null, loading: false, error: null });
  });

  test('pasa por loading y termina con los datos', async () => {
    mockFetchSuccess({ ok: 'datos' });
    const { result } = renderHook(() => useFetch('https://api.test/data'));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toEqual({ ok: 'datos' });
    expect(result.current.error).toBeNull();
    expect(global.fetch).toHaveBeenCalledWith('https://api.test/data');
  });

  test('guarda el error cuando la API responde con un estado de fallo', async () => {
    mockFetchStatus(500);
    const { result } = renderHook(() => useFetch('https://api.test/data'));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe('La API respondió con el estado 500.');
    expect(result.current.data).toBeNull();
  });

  test('guarda el error cuando falla la red', async () => {
    mockFetchNetworkError('Sin conexión');
    const { result } = renderHook(() => useFetch('https://api.test/data'));

    await waitFor(() => expect(result.current.error).toBe('Sin conexión'));
  });

  test('usa un mensaje por defecto si el error no trae mensaje', async () => {
    global.fetch.mockRejectedValue(new Error(''));
    const { result } = renderHook(() => useFetch('https://api.test/data'));

    await waitFor(() => expect(result.current.error).toBe('Ocurrió un error inesperado.'));
  });

  test('retry vuelve a lanzar la petición', async () => {
    mockFetchStatus(500);
    const { result } = renderHook(() => useFetch('https://api.test/data'));
    await waitFor(() => expect(result.current.error).not.toBeNull());

    mockFetchSuccess({ ok: 'ahora sí' });
    act(() => result.current.retry());

    await waitFor(() => expect(result.current.data).toEqual({ ok: 'ahora sí' }));
    expect(result.current.error).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  test('al cambiar la url pide los datos nuevos', async () => {
    mockFetchSuccess({ n: 1 });
    const { result, rerender } = renderHook(({ url }) => useFetch(url), {
      initialProps: { url: 'https://api.test/1' },
    });
    await waitFor(() => expect(result.current.data).toEqual({ n: 1 }));

    mockFetchSuccess({ n: 2 });
    rerender({ url: 'https://api.test/2' });

    await waitFor(() => expect(result.current.data).toEqual({ n: 2 }));
  });

  test('si la url pasa a null limpia los datos', async () => {
    mockFetchSuccess({ n: 1 });
    const { result, rerender } = renderHook(({ url }) => useFetch(url), {
      initialProps: { url: 'https://api.test/1' },
    });
    await waitFor(() => expect(result.current.data).toEqual({ n: 1 }));

    rerender({ url: null });

    await waitFor(() => expect(result.current.data).toBeNull());
  });

  test('ignora la respuesta si el componente se desmonta antes de recibirla', async () => {
    let resolveFetch;
    global.fetch.mockReturnValue(new Promise((resolve) => (resolveFetch = resolve)));
    const { result, unmount } = renderHook(() => useFetch('https://api.test/data'));

    unmount();
    await act(async () => {
      resolveFetch({ ok: true, status: 200, json: async () => ({ tarde: true }) });
    });

    expect(result.current.data).toBeNull();
  });
});
