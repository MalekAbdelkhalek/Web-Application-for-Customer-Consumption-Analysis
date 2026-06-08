//components/techincalMan/cameras/CameraLive.js
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from "react-i18next";

const CameraLive = ({camera, onOpen, onClose}) => {
  const { t } = useTranslation();
  const [isStreamAvailable, setIsStreamAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const streamRef = useRef(null);
  const cameraIp = camera.ip_address;
  const streamUrl = `http://${cameraIp}:8080/video`;

  // Function to check if stream is available
 const checkStreamAvailability = async () =>  {
  setIsLoading(true);
  
  // Create a timeout promise that rejects after 8 seconds
  const timeoutPromise = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Timeout: Camera did not respond within 8 seconds')), 8000);
  });

  try {
    // Race the fetch against the timeout
      await Promise.race([
      fetch(streamUrl, {
        method: 'HEAD',
        mode: 'no-cors',
      }),
      timeoutPromise
    ]);
    
    onOpen();
    setIsStreamAvailable(true);
  } catch (error) {
    console.log('Stream not available:', error);
    if (isFullscreen && document.fullscreenElement) {
      document.exitFullscreen();
    }
    setIsStreamAvailable(false);
  } finally {
    setIsLoading(false);
  }
};

  const toggleFullscreen = () => {
    if (!streamRef.current) return;

    if (!document.fullscreenElement) {
      streamRef.current.requestFullscreen().catch(err => {
        console.error('Error attempting to enable fullscreen:', err);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleFullscreenChange = () => {
    setIsFullscreen(!!document.fullscreenElement);
  };

  const handleClose = () => {
    // Exit fullscreen if active
    if (isFullscreen && document.fullscreenElement) {
      document.exitFullscreen();
    }
    onClose(); 
  };

  // Check stream on component mount
  useEffect(() => {
    checkStreamAvailability();
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
    // eslint-disable-next-line
  }, [camera]);

  if (isLoading) {
    return (
      <div className="camera-live-wrapper">
        <div className="stream-status loading">
          <div className="spinner-cam"></div>
          <p>{t("cameras.checkingCameraConnection")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`camera-live-container ${isFullscreen ? 'fullscreen' : ''}`}>
      {isStreamAvailable ? (
        <div className="camera-card" ref={streamRef}>
          <div className="camera-card-header">
            <div className="camera-info">
              <h3 className="camera-title">{t("cameras.live")} {camera.name} {t("cameras.feed")}</h3>
              <p className="camera-ip">IP: {cameraIp}</p>
            </div>
            <div className="header-actions">
              <div className="camera-status-indicator">
                <span className="status-dot live"></span>
                <span className="status-text">{t("cameras.live")}</span>
              </div>
              
              <button 
                className="close-btn-camera"
                title={t("cameras.closeCamera")}
                onClick={handleClose} 
              >
                ✕
              </button>
            </div>
          </div>
          
          <div className="camera-stream-container">
            <img 
              src={streamUrl}
              alt="Live camera feed"
              className="camera-stream"
              onError={(e) => {
                console.log('Stream failed to load');
                setIsStreamAvailable(false);
              }}
              onLoad={() => console.log('Stream loaded successfully')}
            />
          </div>

          <div className="camera-card-footer">
            <div className="camera-actions">
              <button 
                className="action-btn" 
                title={t("cameras.refreshStream")}
                onClick={checkStreamAvailability}
              >
                🔄
              </button>
              <button 
                className="action-btn" 
                title={isFullscreen ? t("cameras.exitFullscreen") : t("cameras.enterFullscreen")}
                onClick={toggleFullscreen}
              >
                {isFullscreen ? "⧉" : "⛶"}
              </button>
            </div>
            <span className="timestamp">
              {t("cameras.lastUpdated")} {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      ) : (
        <div className="stream-status offline">
          <div className="offline-icon">📷❌</div>
          <h3>{camera.name} {t("cameras.offline")}</h3>
          <p>{t("cameras.cameraFeedNotAvailable")}</p>
          <div className="offline-actions">
            <button 
              onClick={checkStreamAvailability}
              className="retry-btn"
            >
              {t("cameras.retryConnection")}
            </button>
            <button 
              className="close-btn-secondary"
              onClick={handleClose} 
            >
              {t("buttons.close")}
            </button>
          </div>
          <div className="camera-info">
            <small>{t("cameras.cameraIP")} {cameraIp}</small>
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraLive;