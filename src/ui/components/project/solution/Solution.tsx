import "./Solution.css"
import {useAppContext} from "../../../api/AppProvider.tsx";
import CommandSet from "./CommandSet.tsx";

function Solution() {

    const appContext = useAppContext();

    // const mockSolution: Array<CommandsSetDto> = [
    //     {
    //         id: "id-1",
    //         contextDeviceId: "context-device-id-1",
    //         text: "enable",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-2",
    //         contextDeviceId: "context-device-id-2",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-3",
    //         contextDeviceId: "context-device-id-3",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-4",
    //         contextDeviceId: "context-device-id-4",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-5",
    //         contextDeviceId: "context-device-id-5",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-6",
    //         contextDeviceId: "context-device-id-6",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-7",
    //         contextDeviceId: "context-device-id-7",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-8",
    //         contextDeviceId: "context-device-id-8",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-9",
    //         contextDeviceId: "context-device-id-9",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    //     {
    //         id: "id-10",
    //         contextDeviceId: "context-device-id-10",
    //         text: "enable\nshow run",
    //         isAccepted: false,
    //     },
    // ];


    return (
        <div className="solution">
            <div className="solution-header">
                <div className="solution-title">Solution</div>
                <div className="solution-buttons-container">
                    <button
                        className="glass-button top-right"
                        disabled={appContext.commandSets.length === 0 || appContext.commandSets.length > 0 && appContext.commandSets.every(cs => cs.isAccepted)}
                        onClick={() => {
                            appContext.commandSets.forEach(commandSet => appContext.acceptCommandSet(commandSet.id))
                        }}
                    >Accept All
                    </button>
                </div>
            </div>
            <div className="solution-content">
                <div className="command-set-list">
                    {
                        appContext.commandSets.map((commandSet) => (
                            <CommandSet key={commandSet.id} commandSet={commandSet}/>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Solution
