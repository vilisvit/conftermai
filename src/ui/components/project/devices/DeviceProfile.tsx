import './DeviceProfile.css'
import React from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";

type DeviceProfileProps = {
    deviceProfile: DeviceProfileDto;
};

const DeviceProfile: React.FC<DeviceProfileProps> = ({deviceProfile}) => {
    const appContext = useAppContext();

    return (
        <div className="device">
            <div className="device-header">
                <div className="device-buttons">
                    <button
                        className="glass-button-round"
                        onClick={() => {
                            appContext.attachDevices([deviceProfile.id])
                        }}>
                        {/* icon */}
                    </button>
                </div>
            </div>
            <div className="device-content">
                <div className="device-info">
                    {"Host: " + deviceProfile.connectionConfig.host +
                        "\nPort: " + deviceProfile.connectionConfig.port +
                        "\nUsername: " + deviceProfile.connectionConfig.username +
                        "\nVendor: " + deviceProfile.vendor}
                </div>
            </div>
        </div>
    );
};

export default DeviceProfile;
