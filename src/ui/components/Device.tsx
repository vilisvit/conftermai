import './Device.css'
import React from "react";

type DeviceProps = {
    collapsed: boolean,
    device: ContextDeviceDto;
};

const Device: React.FC<DeviceProps> = ({collapsed, device}) => {
    return (
        <div className="device">
            <div className="device-header">
                <div className="device-name-container">
                    {device.device.name}
                </div>
                <div className="device-buttons">

                </div>
            </div>
            <div className="device-container">
                <div className="device-info">
                    {"Host: " + device.device.connectionConfig.host + "\n"}
                    {!collapsed ?
                        "Port: " + device.device.connectionConfig.port +
                        "\nUsername: " + device.device.connectionConfig.username +
                        "\nVendor: " + device.device.vendor
                        : ""}
                </div>
            </div>
        </div>
    );
};

export default Device;
