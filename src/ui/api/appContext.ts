import {createContext} from "react";

export type ProjectDevice = {
    id: string;
    device: DeviceProfileDto;
    isConnected: boolean;
    connecting: boolean;
};

export type ProjectContextType = {
    projectName: string | null;
    selectedLanguageModel: LanguageModel | null;
    chatHistory: Array<ChatMessageDto> | null;

    projectDevices: Array<ProjectDevice>;
    commandSets: Array<CommandsSetDto>;
    deviceProfiles: Array<DeviceProfileDto>;

    openProject: (contextId: string) => void;
    closeCurrentProject: () => void;

    selectLanguageModel: (languageModel: LanguageModel) => void;
    sendMessage: (message: string) => void;

    createDevice: (deviceProfile: DeviceProfileDto) => void;
    connectToContextDevice: (contextDeviceId: string) => void;
    disconnectFromDevice: (contextDeviceId: string) => void;
    createAndConnect: (deviceProfile: DeviceProfileDto) => void;
    attachDevices: (deviceProfileIdList: Array<string>) => void;
    attachAndConnectDevices: (deviceProfileIdList: Array<string>) => void;
    detachDevice: (contextDeviceId: string) => void;
    detachAndDeleteDevice: (contextDeviceId: string) => void;

    acceptCommandSet: (commandSetId: string) => void;
};

export const AppContext = createContext<ProjectContextType | undefined>(undefined);