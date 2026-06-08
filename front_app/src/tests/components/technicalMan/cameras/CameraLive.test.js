import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CameraLive from '../../../../components/techincalMan/cameras/CameraLive';

// Mock i18n
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

// Mock fetch
global.fetch = jest.fn();

describe('CameraLive Component', () => {
  const camera = {
    name: 'Cam1',
    ip_address: '192.168.1.100'
  };

  const onOpen = jest.fn();
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading spinner initially', () => {
    render(<CameraLive camera={camera} onOpen={onOpen} onClose={onClose} />);
    expect(screen.getByText('cameras.checkingCameraConnection')).toBeInTheDocument();
  });

  it('renders live camera feed if fetch succeeds', async () => {
    fetch.mockResolvedValueOnce({ ok: true });
    render(<CameraLive camera={camera} onOpen={onOpen} onClose={onClose} />);

    await waitFor(() => expect(onOpen).toHaveBeenCalled());
    expect(screen.getByAltText('Live camera feed')).toBeInTheDocument();
    expect(screen.getByText(/Cam1 cameras.feed/i)).toBeInTheDocument();
  });

  it('renders offline view if fetch fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));
    render(<CameraLive camera={camera} onOpen={onOpen} onClose={onClose} />);

    await waitFor(() => expect(screen.getByText(/Cam1 cameras.offline/i)).toBeInTheDocument());
    expect(screen.getByText('cameras.cameraFeedNotAvailable')).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    fetch.mockResolvedValueOnce({ ok: true });
    render(<CameraLive camera={camera} onOpen={onOpen} onClose={onClose} />);

    await waitFor(() => expect(onOpen).toHaveBeenCalled());
    const closeBtn = screen.getByTitle('cameras.closeCamera');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });

  it('retry button triggers stream check in offline mode', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));
    render(<CameraLive camera={camera} onOpen={onOpen} onClose={onClose} />);

    await waitFor(() => screen.getByText(/retryConnection/i));
    const retryBtn = screen.getByText('cameras.retryConnection');
    fireEvent.click(retryBtn);

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  });
});
