import './Device.css'
import React from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";
import {IconThreeDots} from "../../icons/IconThreeDots.tsx";
import {DropdownMenu} from "../../primitives/DropdownMenu.tsx";

type DeviceProfileProps = {
    deviceProfile: DeviceProfileDto;
    editDevice: (deviceProfile: DeviceProfileDto) => void;
};

const DeviceProfile: React.FC<DeviceProfileProps> = ({deviceProfile, editDevice}) => {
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
                    <DropdownMenu
                        button={({toggle}) => (
                            <button
                                className="glass-button-round"
                                onClick={toggle}
                                type="button"
                                style={{WebkitAppRegion: "no-drag"} as any}
                            >
                                <IconThreeDots/>
                            </button>
                        )}
                        items={[
                            {
                                label: "Edit", onClick: () => editDevice(deviceProfile),
                            },
                            {
                                label: "Delete", onClick: () => {
                                }
                            }, // TODO
                        ]}
                    />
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
