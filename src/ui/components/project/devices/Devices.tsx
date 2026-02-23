import "./Devices.css"
import Device from "./Device.tsx";
import {useAppContext} from "../../../api/AppProvider.tsx";

function Devices() {

    const appContext = useAppContext();

    // const mockDevices: Array<ContextDeviceDto> = [
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    //     {
    //         id: "id",
    //         device: {
    //             id: "id2",
    //             name: "SW-1",
    //             vendor: "cisco",
    //             connectionConfig: {
    //                 host: "192.168.0.1",
    //                 username: "admin",
    //                 password: "secret",
    //                 port: 22,
    //                 allowLegacyAlgorithms: false,
    //             }
    //         },
    //         isConnected: true,
    //     },
    // ]

    return (
        <>
            <div className="devices-buttons-container">
                <div className="button-add-container">
                    <button className="glass-button top-left">Add device</button>
                </div>
                <div className="button-connect-all-container">
                    <button className="glass-button top-right">Connect all</button>
                </div>
            </div>
            <div className="devices-container">
                <div className="device-list">
                    {appContext.projectDevices.map((device) => (
                        <Device collapsed={false} device={device}/>
                    ))}
                </div>
            </div>
        </>
    )
}

export default Devices
