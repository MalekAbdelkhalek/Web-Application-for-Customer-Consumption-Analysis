//components/techincalMan/cameras/CameraTable.js
import { FaEdit, FaTrash } from 'react-icons/fa';
import { format } from 'date-fns';
import { useTranslation } from "react-i18next";

const  CameraTable = ({ filteredCameras, handleEdit, handleDelete, handleWatchLive }) => {
  const { t } = useTranslation();
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "2rem" }}>
      <thead>
        <tr style={{ backgroundColor: "#f5f5f5", textAlign: "left" }}>
          <th style={{ padding: "12px" }}>{t("cameras.cameraNameLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.locationLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.cameraTypeLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.ipAddressLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.statusLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.lastCheckLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.editLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameras.deleteLabel")}</th>

        </tr> 
      </thead>
      <tbody>
        {filteredCameras.map((camera, index) => (
          <tr key={camera.id} style={{ borderBottom: "1px solid #e0e0e0" }}>
            <td style={{ padding: "12px" }}>{camera.name}</td>
            <td style={{ padding: "12px" }}>{camera.location}</td>
            <td style={{ padding: "12px" }}>{camera.camera_type}</td>
            <td style={{ padding: "12px" }}>{camera.ip_address}</td>
            <td style={{ padding: "12px" }}>{camera.status}</td>
            <td style={{ padding: "12px" }}>
              {format(new Date(camera.last_checked), 'MMM d, yyyy h:mm a')}
            </td>
            <td style={{ textAlign: "center" }}>
              <FaEdit
                className='edit-icon-UM'
                onClick={() => handleEdit(index)}
              />
            </td>
            <td style={{ textAlign: "center" }}>
              <FaTrash
                className='delete-icon'
                onClick={() => handleDelete(index)}
              />
            </td>
            <td style={{ textAlign: "center", padding: "12px" }}>
              <span 
                className="invite"
                onClick={() => handleWatchLive(camera)}
                style={{
                  color: '#1d4ed8',
                  textDecoration: 'underline',
                  cursor: 'pointer'
                }}
              >
                {t("cameras.liveCamera")}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CameraTable;