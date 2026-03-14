import "./ProjectDevices.css"
import ProjectDevice from "./ProjectDevice.tsx";
import {useAppContext} from "../../../api/AppProvider.tsx";
import React, {useState} from "react";
import PopupWrapper from "../../popup/PopupWrapper.tsx";
import DeviceProfile from "./DeviceProfile.tsx";
import CreateOrEditDeviceProfilePopup from "./CreateOrEditDeviceProfilePopup.tsx";
import {IconClose} from "../../icons/IconClose.tsx";

const ProjectDevices: React.FC = () => {
    const appContext = useAppContext();

    const [attachDevicePopupOpened, setAttachDevicePopupOpened] = useState(false);
    const [createDevicePopupOpened, setCreateDevicePopupOpened] = useState(false);
    const [editingDevice, setEditingDevice] = useState<DeviceProfileDto | null>(null);

    return (
        <>
            <div className="devices-buttons-container">
                <div className="button-add-container">
                    <button
                        className="glass-button top-left"
                        onClick={() => {
                            setAttachDevicePopupOpened(true);
                        }}
                    >Add device
                    </button>
                </div>
                <div className="button-connect-all-container">
                    <button
                        className="glass-button top-right"
                        onClick={() => {
                            appContext.projectDevices.forEach((device) => appContext.connectToContextDevice(device.id));
                        }}
                    >Connect all
                    </button>
                </div>
            </div>
            <div className="devices-container">
                <div className="device-list">
                    {appContext.projectDevices.map((device) => (
                        <ProjectDevice
                            key={device.id}
                            collapsed={appContext.selectedDeviceId !== device.id}
                            device={device}
                            editDevice={(deviceProfile: DeviceProfileDto) => setEditingDevice(deviceProfile)}
                        />
                    ))}
                </div>
            </div>
            <PopupWrapper
                isOpen={attachDevicePopupOpened}
                onClose={() => setAttachDevicePopupOpened(false)}
            >
                <div className="popup" style={{width: "414px", height: "688px"}}>
                    <div className="popup-header">
                        <div className="popup-title">Attach Device</div>
                        <div className="popup-buttons-container">
                            <button
                                className="glass-button"
                                onClick={() => {
                                    setCreateDevicePopupOpened(true);
                                }}>
                                New Device
                            </button>
                            <button
                                className="glass-button-round small"
                                onClick={() => setAttachDevicePopupOpened(false)}
                            >
                                <IconClose/>
                            </button>
                        </div>
                    </div>
                    <div className="popup-container">
                        <div className="popup-content">
                            <div className="popup-filler"/>
                            <div className="popup-items">
                                <div className="device-profiles-list-container">
                                    {appContext.deviceProfiles
                                        .filter(
                                            (deviceProfile) =>
                                                !appContext.projectDevices.some(
                                                    (contextDevice) => contextDevice.deviceProfile.id === deviceProfile.id
                                                )
                                        )
                                        .map((deviceProfile) => (
                                            <DeviceProfile
                                                key={deviceProfile.id}
                                                deviceProfile={deviceProfile}
                                                editDevice={(deviceProfile: DeviceProfileDto) => setEditingDevice(deviceProfile)}
                                            />
                                        ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </PopupWrapper>
            <PopupWrapper
                isOpen={createDevicePopupOpened}
                onClose={() => setCreateDevicePopupOpened(false)}
            >
                <CreateOrEditDeviceProfilePopup closeSelf={() => setCreateDevicePopupOpened(false)}
                                                deviceProfile={null}/>
            </PopupWrapper>

            <PopupWrapper
                isOpen={editingDevice !== null}
                onClose={() => setEditingDevice(null)}
            >
                <CreateOrEditDeviceProfilePopup
                    closeSelf={() => setEditingDevice(null)}
                    deviceProfile={editingDevice}
                />
            </PopupWrapper>
        </>
    )
}

export default ProjectDevices
