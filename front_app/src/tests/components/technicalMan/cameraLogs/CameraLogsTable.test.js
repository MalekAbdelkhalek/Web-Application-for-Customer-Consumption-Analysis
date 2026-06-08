import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CameraLogsTable from '../../../../components/techincalMan/cameraslogs/CameraLogsTable';

// Mock translation
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe('CameraLogsTable Component', () => {
  const filteredCamerasLogs = [
    { id: 1, event_type: 'Motion', camera_name: 'Camera 1', description: 'Detected motion' },
    { id: 2, event_type: 'Offline', camera_name: 'Camera 2', description: 'Camera disconnected' },
  ];

  const handleDelete = jest.fn();

  test('renders all logs correctly', () => {
    render(<CameraLogsTable filteredCamerasLogs={filteredCamerasLogs} handleDelete={handleDelete} />);
    
    expect(screen.getByText('Motion')).toBeInTheDocument();
    expect(screen.getByText('Camera 1')).toBeInTheDocument();
    expect(screen.getByText('Detected motion')).toBeInTheDocument();

    expect(screen.getByText('Offline')).toBeInTheDocument();
    expect(screen.getByText('Camera 2')).toBeInTheDocument();
    expect(screen.getByText('Camera disconnected')).toBeInTheDocument();
  });

  test('calls handleDelete when trash icon is clicked', () => {
    render(<CameraLogsTable filteredCamerasLogs={filteredCamerasLogs} handleDelete={handleDelete} />);
    
    const firstDeleteIcon = screen.getByTestId('delete-icon-1');
    fireEvent.click(firstDeleteIcon);

    expect(handleDelete).toHaveBeenCalledWith(1);
  });
});
