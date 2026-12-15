import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from 'vitest';

import {
  experimentApi,
  isTerminal,
  ApiError,
} from './experimentApi';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Experiment API', () => {
  it('recognizes terminal statuses', () => {
    expect(isTerminal('completed')).toBe(true);
    expect(isTerminal('failed')).toBe(true);
    expect(isTerminal('cancelled')).toBe(true);
  });

  it('recognizes non-terminal statuses', () => {
    expect(isTerminal('draft')).toBe(false);
    expect(isTerminal('queued')).toBe(false);
    expect(isTerminal('running')).toBe(false);
  });

  it('creates experiments through the real API path', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'test-id' }),
    });

    vi.stubGlobal('fetch', fetchMock);

    await experimentApi.create(
      'Test experiment',
      'research',
      { protocol: 'yellowstone-calibration-v1' },
    );

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/experiments',
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });

  it('uses the execution endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'queued' }),
    });

    vi.stubGlobal('fetch', fetchMock);

    await experimentApi.run('test-id');

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/experiments/test-id/run',
      expect.objectContaining({
        method: 'POST',
      }),
    );
  });

  it('propagates API errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({
        message: 'Experiment already running.',
      }),
    }));

    await expect(
      experimentApi.run('test-id'),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('propagates network failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(
        new Error('Network unavailable'),
      ),
    );

    await expect(
      experimentApi.list(),
    ).rejects.toThrow('Network unavailable');
  });
});
