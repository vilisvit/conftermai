import './Device.css'
import React from "react";
import {type ProjectDeviceType, useAppContext} from "../../../api/AppProvider.tsx";
import ConnectSwitch from "./ConnectSwitch.tsx";
import {DropdownMenu} from "../../primitives/DropdownMenu.tsx";
import {IconThreeDots} from "../../icons/IconThreeDots.tsx";

type ProjectDeviceProps = {
    collapsed: boolean,
    device: ProjectDeviceType;
    editDevice: (deviceProfile: DeviceProfileDto) => void;
};

const ProjectDevice: React.FC<ProjectDeviceProps> = ({collapsed, device, editDevice}) => {
    const appContext = useAppContext();

    return (
        <div
            className="device"
            onClick={() => {
                if (appContext.selectedDeviceId !== device.id) {
                    appContext.selectDevice(device.id)
                }
            }}
        >
            {device.highlighted ? (<div className="highlighting-overlay"/>) : ""}
            <div className="device-header">
                <div className="device-name-container">
                    {device.deviceProfile.name}
                </div>
                <div className="device-buttons">
                    <ConnectSwitch
                        connected={device.isConnected}
                        connecting={device.connecting}
                        connect={() => appContext.connectToContextDevice(device.id)}
                        disconnect={() => appContext.disconnectFromDevice(device.id)}
                    />
                    <DropdownMenu
                        button={({toggle}) => (
                            <button
                                className="glass-button-round"
                                onClick={(e) => {
                                    toggle();
                                    e.stopPropagation();
                                }}
                                type="button"
                            >
                                <IconThreeDots/>
                            </button>
                        )}
                        items={[
                            {
                                label: "Edit", onClick: () => editDevice(device.deviceProfile)
                            },
                            {label: "Detach", onClick: () => appContext.detachDevice(device.id)},
                            {
                                label: "Detach and delete",
                                onClick: () => appContext.detachAndSoftDeleteDevice(device.id)
                            },
                        ]}
                    />
                </div>
            </div>
            <div className="device-content">
                <div className="device-info">
                    <div className={"device-info-text " + (collapsed ? "device-info-text-collapsed" : "")}>
                        {"Host: " + device.deviceProfile.connectionConfig.host +
                            "\nPort: " + device.deviceProfile.connectionConfig.port +
                            "\nUsername: " + device.deviceProfile.connectionConfig.username +
                            "\nVendor: " + device.deviceProfile.vendor}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDevice;
