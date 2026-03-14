import "./CreateDeviceProfilePopup.css"

import React, {useState} from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";
import {DEVICE_VENDORS} from "../../../../electron/shared/enums.js";
import {IconClose} from "../../icons/IconClose.tsx";
import Switch from "../../primitives/Switch.tsx";
import {Select} from "../../primitives/Select.tsx";

type CreateDeviceProfilePopupProps = {
    closeSelf: () => void;
    deviceProfile: DeviceProfileDto | null;
}

const CreateOrEditDeviceProfilePopup: React.FC<CreateDeviceProfilePopupProps> = ({closeSelf, deviceProfile}) => {
    const appContext = useAppContext();

    const [deviceName, setDeviceName] = useState<string>(deviceProfile?.name || "");
    const [deviceDescription, setDeviceDescription] = useState<string>(deviceProfile?.descriptionForAi || "");
    const [deviceVendor, setDeviceVendor] = useState<DeviceVendor>(deviceProfile?.vendor || "cisco");
    const [host, setHost] = useState<string>(deviceProfile?.connectionConfig?.host || "");
    const [port, setPort] = useState<string>(deviceProfile?.connectionConfig?.port.toString() || "22");
    const [username, setUsername] = useState<string>(deviceProfile?.connectionConfig?.username || "");
    const [password, setPassword] = useState<string>("");
    const [allowLegacyAlgorithms, setAllowLegacyAlgorithms] = useState<boolean>(deviceProfile?.connectionConfig?.allowLegacyAlgorithms || false);

    function allFieldsCorrect() {
        return deviceName.trim() && username.trim() && port.trim();
    }

    const edit = deviceProfile !== null;

    return (
        <div className="popup" style={{width: "600px"}}>
            <div className="popup-header">
                <div className="popup-title">{edit ? "Edit Device" : "Create Device"}</div>
                <div className="popup-buttons-container">
                    <button
                        className="glass-button-round small"
                        onClick={() => closeSelf()}
                    >
                        <IconClose/>
                    </button>
                </div>
            </div>
            <div className="popup-container">
                <div className="popup-content">
                    <div className="popup-filler"/>
                    <div className="popup-items">
                        <div className="left-column">
                            <div className="form-input-wrap">
                                <input
                                    className="form-input"
                                    placeholder="Device name"
                                    value={deviceName}
                                    onChange={(e) => setDeviceName(e.target.value)}
                                />
                            </div>
                            <div className="form-input-wrap device-description">
                                <textarea
                                    className="form-input"
                                    placeholder="Device description for AI"
                                    value={deviceDescription}
                                    onChange={(e) => setDeviceDescription(e.target.value)}
                                />
                            </div>
                            <div className="field-container">
                                Vendor:
                                <Select
                                    value={deviceVendor}
                                    options={DEVICE_VENDORS.map((vendor) => {
                                        return {value: vendor, label: vendor}
                                    })}
                                    onChange={setDeviceVendor}
                                />
                            </div>
                        </div>
                        <div className="right-column">
                            <div className="field-container">
                                <div className="form-input-wrap">
                                    <input
                                        className="form-input"
                                        placeholder="IP or Hostname"
                                        value={host}
                                        onChange={(e) => setHost(e.target.value)}
                                    />
                                </div>
                                <div className="form-input-wrap port-container">
                                    <input
                                        className="form-input"
                                        placeholder="Port"
                                        value={port}
                                        type="number"
                                        onChange={(e) => setPort(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="form-input-wrap">
                                <input
                                    className="form-input"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                />
                            </div>
                            <div className="form-input-wrap">
                                <input
                                    className="form-input"
                                    placeholder="Password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <div className="field-container">
                                Allow legacy algorithms:
                                <Switch checked={allowLegacyAlgorithms}
                                        onChange={(newValue) => setAllowLegacyAlgorithms(newValue)}/>
                            </div>
                        </div>
                    </div>
                    <div className="popup-filler"/>
                </div>
                <div className="popup-bottom">
                    <div className="left-bottom-button-container">
                        <button
                            className="glass-button"
                            onClick={closeSelf}>
                            Cancel
                        </button>
                    </div>
                    <div className="right-bottom-button-container">
                        <button
                            className="glass-button"
                            onClick={() => {
                                if (allFieldsCorrect()) {
                                    if (edit) {
                                        appContext.editDeviceProfile(
                                            deviceProfile.id,
                                            deviceName,
                                            deviceDescription,
                                            deviceVendor,
                                            {
                                                host,
                                                port: Number(port),
                                                username,
                                                password,
                                                allowLegacyAlgorithms
                                            }
                                        );
                                        closeSelf();
                                    } else {
                                        appContext.createDeviceProfile(
                                            deviceName,
                                            deviceDescription,
                                            deviceVendor,
                                            {
                                                host,
                                                port: Number(port),
                                                username,
                                                password,
                                                allowLegacyAlgorithms
                                            }
                                        );
                                        closeSelf();
                                    }
                                }
                            }}>
                            {edit ? "Save" : "Create"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CreateOrEditDeviceProfilePopup
