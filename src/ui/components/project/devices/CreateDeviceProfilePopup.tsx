// import "./CreateDeviceProfilePopup.css"

import React, {useState} from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";
import {DEVICE_VENDORS} from "../../../../shared/enums.ts";

type CreateDeviceProfilePopupProps = {
    closeSelf: () => void;
}

const CreateDeviceProfilePopup: React.FC<CreateDeviceProfilePopupProps> = ({closeSelf}) => {
    const appContext = useAppContext();

    const [deviceName, setDeviceName] = useState<string>("");
    const [deviceVendor, setDeviceVendor] = useState<DeviceVendor>("cisco");
    const [host, setHost] = useState<string>("");
    const [port, setPort] = useState<number>(22);
    const [username, setUsername] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [allowLegacyAlgorithms, setAllowLegacyAlgorithms] = useState<boolean>(false);

    function allFieldsCorrect() {
        return deviceName.trim() && username.trim();
    }

    return (
        <div className="create-device-popup">
            <input
                placeholder="Device name"
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
            />
            <select
                className="device-vendor-selector"
                value={"cisco"}
                onChange={(e) => setDeviceVendor(e.target.value as DeviceVendor)}
            >
                {DEVICE_VENDORS.map((vendor) => (
                    <option key={vendor} value={vendor}>
                        {vendor}
                    </option>
                ))}
            </select>
            <input
                placeholder="IP address or Hostname"
                value={host}
                onChange={(e) => setHost(e.target.value)}
            />
            <input
                placeholder="Port"
                value={port}
                type="number"
                onChange={(e) => setPort(Number(e.target.value) || 22)}
            />
            <input
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />
            <input
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <input
                type="checkbox"
                checked={allowLegacyAlgorithms}
                onChange={(e) => setAllowLegacyAlgorithms(e.target.checked)}
            />
            <div className="create-device-buttons">
                <button
                    className="glass-button"
                    onClick={() => {
                        if (allFieldsCorrect()) {
                            appContext.createDeviceProfile(
                                deviceName,
                                deviceVendor,
                                {
                                    host,
                                    port,
                                    username,
                                    password,
                                    allowLegacyAlgorithms
                                }
                            );
                            closeSelf();
                        }
                    }}>
                    Create
                </button>
            </div>
        </div>
    )
}

export default CreateDeviceProfilePopup
