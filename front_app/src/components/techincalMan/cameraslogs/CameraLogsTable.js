//components/techincalMan/cameraslogs/CameraLogsTable.js
import { FaTrash } from 'react-icons/fa';
import { useTranslation } from "react-i18next";


const  CameraLogsTable = ({ filteredCamerasLogs, handleDelete }) => {
  const { t } = useTranslation();
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "2rem" }}>
      <thead>
        <tr style={{ backgroundColor: "#f5f5f5", textAlign: "left" }}>
          <th style={{ padding: "12px" }}>{t("cameraLogs.eventTypeLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameraLogs.cameraLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameraLogs.descriptionLabel")}</th>
          <th style={{ padding: "12px" }}>{t("cameraLogs.deleteLabel")}</th>

        </tr>
      </thead>
      <tbody>
        {filteredCamerasLogs.map((cameraLog, index) => (
          <tr key={cameraLog.id} style={{ borderBottom: "1px solid #e0e0e0" }}>
            <td style={{ padding: "12px" }}>{cameraLog.event_type}</td>
            <td style={{ padding: "12px" }}>{cameraLog.camera_name}</td>
            <td style={{ padding: "12px" }}>{cameraLog.description}</td>
            <td style={{ textAlign: "center" }}>
              <FaTrash
                data-testid={`delete-icon-${index}`} // ← wrap the icon in a span
                className='delete-icon'
                onClick={() => handleDelete(index)}
              />
            </td>
          </tr> 
        ))}
      </tbody>
    </table>
  );
};

export default CameraLogsTable;