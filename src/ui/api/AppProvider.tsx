import React, {createContext, useContext, useEffect, useState} from "react";
import {DEFAULT_MODEL} from "../../electron/shared/enums.js";

// the same as in globals, but with connecting
export type ProjectDeviceType = {
    id: string;
    deviceProfile: DeviceProfileDto;
    isConnected: boolean;
    connecting: boolean;
}

// on a frontend part "context" is a keyword so i will name it as "project"
// maybe later worth renaming it on backend in the same way
type ProjectContextType = {

    // properties
    projectName: string | null;

    selectedLanguageModel: LanguageModel | null;

    chatHistory: Array<ChatMessageDto> | null;

    // terminal not needed as it would handle itself by itself

    projectDevices: Array<ProjectDeviceType>;

    commandSets: Array<CommandsSetDto>; // solution

    deviceProfiles: Array<DeviceProfileDto>;

    windowMaximized: boolean;

    selectedDeviceId: string | null;

    // methods

    createAndOpenProject: (name: string) => void;
    openProject: (contextId: string) => void;
    closeCurrentProject: () => void;

    selectLanguageModel: (languageModel: LanguageModel) => void;
    sendMessage: (message: string) => void;

    createDeviceProfile: (name: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => void;
    connectToContextDevice: (contextDeviceId: string) => void;
    disconnectFromDevice: (contextDeviceId: string) => void;
    attachDevices: (deviceProfileIdList: Array<string>) => void;
    attachAndConnectDevices: (deviceProfileIdList: Array<string>) => void;
    detachDevice: (contextDeviceId: string) => void;
    detachAndDeleteDevice: (contextDeviceId: string) => void;
    selectDevice: (deviceId: string) => void;

    acceptCommandSet: (commandSetId: string) => void;
};

const AppContext = createContext<ProjectContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [projectName, setProjectName] = useState<string | null>(null);
    const [chatHistory, setChatHistory] = useState<Array<ChatMessageDto>>([]);
    const [selectedLanguageModel, setSelectedLanguageModel] = useState<LanguageModel | null>(null);
    const [projectDevices, setProjectDevices] = useState<Array<ProjectDeviceType>>([]);
    const [commandSets, setCommandSets] = useState<Array<CommandsSetDto>>([]);
    const [deviceProfiles, setDeviceProfiles] = useState<Array<DeviceProfileDto>>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
    const [windowMaximized, setWindowMaximized] = useState<boolean>(true);

    const setConnectingById = (id: string, value: boolean) => {
        setProjectDevices(prev =>
            prev.map(d => (d.id === id ? {...d, connecting: value} : d))
        );
    };

    const setConnectedById = (id: string, value: boolean) => {
        setProjectDevices(prev =>
            prev.map(d => (d.id === id ? {...d, isConnected: value} : d))
        );
    };

    useEffect(() => {
        const unsubscribeDeviceConnectionResult = window.electronAPI.onDeviceConnectionResult((contextDeviceId, connectionResult) => {
            setConnectingById(contextDeviceId, false);
            if (connectionResult.success) {
                setConnectedById(contextDeviceId, true);
            } else {
                setConnectingById(contextDeviceId, false);
                // console.log(`Unable to connect device: ${connectionResult.error}`);
                window.electronAPI.showErrorBox(new Error(`Unable to connect device: ${connectionResult.error}`)); // temporary solution
            }
        });

        const unsubscribeWindowMaximized = window.electronAPI.onWindowMaximized((maximized) => {
            setWindowMaximized(maximized);
        })

        return () => {
            unsubscribeDeviceConnectionResult();
            unsubscribeWindowMaximized();
        };
    }, []);

    const handleOpenProject = async (projectOverview: ContextOverviewDto) => {
        setProjectName(projectOverview.name);
        const chat = await window.electronAPI.loadChat()
        setChatHistory(chat.history);
        setSelectedLanguageModel(chat.languageModel || DEFAULT_MODEL);
        const devices = await window.electronAPI.getContextDevicesList();
        setProjectDevices(devices.map(device => ({...device, connecting: false})));
        const lastLlm = [...chat.history].reverse().find(
            (m: ChatMessageDto) => m.type === "LLMMessage"
        );
        setCommandSets(lastLlm?.solution ?? []);
    }

    const selectDevice = (deviceId: string) => {
        setSelectedDeviceId(deviceId); // order matters
        window.electronAPI.selectDevice(deviceId);
    }

    const value: ProjectContextType = {
        projectName,
        chatHistory,
        selectedLanguageModel,
        projectDevices,
        commandSets,
        selectedDeviceId,
        deviceProfiles,
        windowMaximized,
        createAndOpenProject: async (name) => {
            const projectOverview = await window.electronAPI.createContext(name);
            await handleOpenProject(projectOverview);
        },
        openProject: async (projectId: string) => {
            const projectOverview = await window.electronAPI.openContext(projectId)
            await handleOpenProject(projectOverview);
        },
        closeCurrentProject: () => {
            setProjectName(null);
            setChatHistory([]);
            setSelectedLanguageModel(null);
            setProjectDevices([]);
            setCommandSets([]);
            window.electronAPI.closeCurrentContext();
        },
        selectLanguageModel: (languageModel: LanguageModel) => {
            window.electronAPI.selectLanguageModel(languageModel);
            setSelectedLanguageModel(languageModel);
        },
        sendMessage: async (message: string) => {
            // TODO: needs optimisation, loading full chat after every message is ineffective
            window.electronAPI.sendMessage(message).then(async () => {
                const chat = await window.electronAPI.loadChat()
                setChatHistory(chat.history);
                const aiMessages = chat.history.filter(message => message.type === "LLMMessage");
                setCommandSets(aiMessages.at(aiMessages.length - 1)?.solution || commandSets);
            });
            const chat = await window.electronAPI.loadChat();
            setChatHistory(chat.history);
        },
        createDeviceProfile: async (name: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => {
            const newDeviceProfile = await window.electronAPI.createDeviceProfile(name, vendor, connectionConfig);
            setDeviceProfiles(prev => [...prev, newDeviceProfile]);
        },
        connectToContextDevice: (contextDeviceId: string) => {
            window.electronAPI.connectToContextDevice(contextDeviceId);
            setConnectingById(contextDeviceId, true);
        },
        disconnectFromDevice: (contextDeviceId: string) => {
            window.electronAPI.disconnectFromDevice(contextDeviceId);
            setConnectedById(contextDeviceId, false);
        },
        attachDevices: async (deviceProfileIdList: Array<string>) => {
            const newProjectDevices = await window.electronAPI.attachDevices(deviceProfileIdList);
            if (selectedDeviceId === null && newProjectDevices.length > 0) {
                selectDevice(newProjectDevices[0].id);
            }
            setProjectDevices(prev => [...prev, ...newProjectDevices.map(device => ({...device, connecting: false}))]);
        },
        attachAndConnectDevices: async (deviceProfileIdList: Array<string>) => {
            const newProjectDevices = await window.electronAPI.attachDevices(deviceProfileIdList);
            setProjectDevices(prev => [...prev, ...newProjectDevices.map(device => ({...device, connecting: true}))]);
        },
        detachDevice: (contextDeviceId: string) => {
            window.electronAPI.detachDevice(contextDeviceId);
            setProjectDevices(prev => [...prev.filter(d => d.id !== contextDeviceId)]);
        },
        detachAndDeleteDevice: (contextDeviceId: string) => {
            window.electronAPI.detachDevice(contextDeviceId);
            setProjectDevices(prev => [...prev.filter(d => d.id !== contextDeviceId)]);
            const deviceProfile = projectDevices.find((d) => d.id === contextDeviceId)?.deviceProfile;
            setDeviceProfiles(prev => [...prev.filter(d => d.id !== deviceProfile?.id)]);
        },
        selectDevice,
        acceptCommandSet: async (commandSetId: string) => {
            const commandSet = await window.electronAPI.acceptCommandSet(commandSetId);
            setCommandSets(prev => [...prev.map(cs => (cs.id === commandSetId ? {
                ...cs,
                isAccepted: commandSet.isAccepted
            } : cs))]);
        },
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error("useAppContext must be used within AppProvider");
    return context;
};