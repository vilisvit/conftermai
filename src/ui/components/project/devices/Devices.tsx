import "./Devices.css"
import ProjectDevice from "./ProjectDevice.tsx";
import {useAppContext} from "../../../api/AppProvider.tsx";
import React, {useState} from "react";
import PopupWrapper from "../../popup/PopupWrapper.tsx";
import DeviceProfile from "./DeviceProfile.tsx";
import CreateDeviceProfilePopup from "./CreateDeviceProfilePopup.tsx";

const Devices: React.FC = () => {
    const appContext = useAppContext();

    const [attachDevicePopupOpened, setAttachDevicePopupOpened] = useState(false);
    const [createDevicePopupOpened, setCreateDevicePopupOpened] = useState(false);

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
                        <ProjectDevice key={device.id} collapsed={appContext.selectedDeviceId !== device.id}
                                       device={device}/>
                    ))}
                </div>
            </div>
            <PopupWrapper
                isOpen={attachDevicePopupOpened}
                onClose={() => setAttachDevicePopupOpened(false)}
            >
                <div className="add-device-popup">
                    <div className="device-profiles-list-container">
                        {appContext.deviceProfiles
                            .filter(
                                (deviceProfile) =>
                                    !appContext.projectDevices.some(
                                        (contextDevice) => contextDevice.deviceProfile.id === deviceProfile.id
                                    )
                            )
                            .map((deviceProfile) => (
                                <DeviceProfile key={deviceProfile.id} deviceProfile={deviceProfile}/>
                            ))}
                    </div>
                    <button
                        className="glass-button"
                        onClick={() => {
                            setCreateDevicePopupOpened(true);
                        }}>
                        Add device
                    </button>
                </div>
            </PopupWrapper>
            <PopupWrapper
                isOpen={createDevicePopupOpened}
                onClose={() => setCreateDevicePopupOpened(false)}
            >
                <CreateDeviceProfilePopup closeSelf={() => setCreateDevicePopupOpened(false)}/>
            </PopupWrapper>
        </>
    )
}

export default Devices
