import { act } from '@testing-library/react';
import useExpired from '../../hooks/useExpired';

// ✅ Clear Zustand store between tests
beforeEach(() => {
  const { resetExpired } = useExpired.getState();
  act(() => resetExpired());
});

describe('useExpired Zustand store', () => {
  it('should have default value of isExpired as false', () => {
    const { isExpired } = useExpired.getState();
    expect(isExpired).toBe(false);
  });

  it('should set isExpired to true using setExpired', () => {
    act(() => {
      useExpired.getState().setExpired(true);
    });

    const { isExpired } = useExpired.getState();
    expect(isExpired).toBe(true);
  });

  it('should reset isExpired to false using resetExpired', () => {
    act(() => {
      useExpired.getState().setExpired(true);
      useExpired.getState().resetExpired();
    });

    const { isExpired } = useExpired.getState();
    expect(isExpired).toBe(false);
  });

  it('should set isExpired to true when handleSessionError detects session expired', () => {
    const error = { response: { data: { detail: 'Session expired' } } };

    act(() => {
      useExpired.getState().handleSessionError(error);
    });

    const { isExpired } = useExpired.getState();
    expect(isExpired).toBe(true);
  });

  it('should not change isExpired for other errors', () => {
    const error = { response: { data: { detail: 'Other error' } } };

    act(() => {
      useExpired.getState().handleSessionError(error);
    });

    const { isExpired } = useExpired.getState();
    expect(isExpired).toBe(false);
  });

  it('should log messages without throwing errors', () => {
    const error = { response: { data: { detail: 'Session expired' } } };
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});

    act(() => {
      useExpired.getState().handleSessionError(error);
    });

    expect(consoleError).toHaveBeenCalledWith('Session expired:', 'Session expired');
    expect(consoleLog).toHaveBeenCalled();

    consoleError.mockRestore();
    consoleLog.mockRestore();
  });
});
