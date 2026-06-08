//components/techincalMan/cameras/EditModal.js
import { format } from 'date-fns';
import { useEffect } from 'react';
import { useTranslation } from "react-i18next";

const types = [
  'IP',
  'RTSP',
  'HTTP',
];

const EditModal = ({ editCamera, setEditCamera, handleSaveEdit }) => {
  const { t } = useTranslation();
  useEffect(() => {
    setEditCamera(prev => ({
      ...prev,
      camera_type: types[0]
    }));
    // eslint-disable-next-line
  }, []);
  return (
    <div className="modal-overlay">
      <div className="modal"> 
        <h3>{t("cameras.editCameraTitle")}</h3>
        <input
          name= "name"
          value={editCamera.name}
          onChange={(e) => setEditCamera({ ...editCamera, name: e.target.value })}
          placeholder={t("cameras.cameraNameLabel")}
        />
        <input
          name= "location"
          value={editCamera.location}
          onChange={(e) => setEditCamera({ ...editCamera, location: e.target.value })}
          placeholder={t("cameras.locationLabel")}
        />
        <select
          name="camera_type"
          value={editCamera.camera_type || ''} // Fallback to empty string if null
          onChange={(e) => setEditCamera({ ...editCamera, camera_type: e.target.value })}
        >
          {types.map((type, i) => (
            <option key={i} value={type}>{type}</option>
          ))}
        </select>
        <input
          name= "ip_address"
          value={editCamera.ip_address}
          disabled
          placeholder={t("cameras.ipAddressLabel")}
        />
        <input
          name="status"
          value={editCamera.status}
          disabled
          placeholder={t("cameras.statusLabel")}
        />
        <input
          value={format(new Date(editCamera.last_checked), 'MMM d, yyyy h:mm a')}
          disabled
          placeholder={t("cameras.lastCheckLabel")}
        />
        <div className="modal-actions">
          <button onClick={handleSaveEdit}>{t("buttons.save")}</button>
          <button onClick={() => setEditCamera(null)}>{t("buttons.cancel")}</button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;