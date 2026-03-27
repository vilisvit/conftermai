import './CommandSet.css'
import React from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";

type CommandSetProps = {
    commandSet: CommandsSetDto;
};

const CommandSet: React.FC<CommandSetProps> = ({commandSet}) => {

    const appContext = useAppContext();

    if (appContext.selectedMessageId == null) {
        throw new Error('selectedMessageId is null, but trying to render command set. Should never happen if your logic is correct');
    }

    const projectDevice = appContext.projectDevices.find(projectDevice => projectDevice.id === commandSet.contextDeviceId);

    return (
        <div className="command-set">
            <div className="command-set-header">
                <div className="relevant-device-name-container">
                    {projectDevice?.deviceProfile.name || "[Unattached device]"}
                </div>
                <div className="accept-command-set-button-container">
                    <button className="glass-button top-right"
                            disabled={commandSet.isAccepted || projectDevice?.isConnected === false}
                            onClick={() => {
                                appContext.acceptCommandSet(commandSet.id);
                            }}
                    >
                        Accept
                    </button>
                </div>
            </div>
            <div className="command-set-content">
                <div className={"command-set-text-container" + (commandSet.isAccepted ? " text-accepted" : "")}>
                    {commandSet.text}
                </div>
            </div>
        </div>
    );
};

export default CommandSet;
