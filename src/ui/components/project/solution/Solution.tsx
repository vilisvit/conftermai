import "./Solution.css"
import {useAppContext} from "../../../api/AppProvider.tsx";
import CommandSet from "./CommandSet.tsx";

function Solution() {

    const appContext = useAppContext();

    return (
        <div className="solution">
            <div className="solution-header">
                <div className="solution-title">Solution</div>
                <div className="solution-buttons-container">
                    <button
                        className="glass-button top-right"
                        disabled={appContext.commandSets.length === 0 ||
                            appContext.commandSets.length > 0 &&
                            appContext.commandSets.every(
                                cs => cs.isAccepted ||
                                    appContext.projectDevices.find(device => device.id === cs.contextDeviceId)?.isConnected === false
                            )}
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
