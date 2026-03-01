import './Device.css'
import React from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";
// import {IconEdit} from "../../../icons/IconEdit.tsx";

type DeviceProfileProps = {
    deviceProfile: DeviceProfileDto;
};

const DeviceProfile: React.FC<DeviceProfileProps> = ({deviceProfile}) => {
    const appContext = useAppContext();

    return (
        <div className="device">
            <div className="device-header">
                <div className="device-name-container">
                    {deviceProfile.name}
                </div>
                <div className="device-buttons">
                    <button
                        className="glass-button small"
                        onClick={() => {
                            appContext.attachDevices([deviceProfile.id])
                        }}
                    >
                        Add
                    </button>
                    {/*<button*/}
                    {/*    className="glass-button-round small"*/}
                    {/*    onClick={() => {*/}
                    {/*        // edit device*/}
                    {/*    }}*/}
                    {/*>*/}
                    {/*    <IconEdit/>*/}
                    {/*</button>*/}
                </div>
            </div>
            <div className="device-content">
                <div className="device-info">
                    <div className="device-info-text">
                        {"Host: " + deviceProfile.connectionConfig.host +
                            "\nPort: " + deviceProfile.connectionConfig.port +
                            "\nUsername: " + deviceProfile.connectionConfig.username +
                            "\nVendor: " + deviceProfile.vendor}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeviceProfile;
