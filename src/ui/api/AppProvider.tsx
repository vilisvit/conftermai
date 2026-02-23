import React, {createContext, useContext, useEffect, useState} from "react";

// the same as in globals, but with connecting
type ProjectDevice = {
    id: string;
    device: DeviceProfileDto;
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

    projectDevices: Array<ProjectDevice>;

    commandSets: Array<CommandsSetDto>; // solution

    deviceProfiles: Array<DeviceProfileDto>;

    selectedDeviceId: string | null;

    // methods

    createAndOpenProject: (name: string) => void;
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
    selectDevice: (deviceId: string) => void;

    acceptCommandSet: (commandSetId: string) => void;
};

const AppContext = createContext<ProjectContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [projectName, setProjectName] = useState<string | null>(null);
    const [chatHistory, setChatHistory] = useState<Array<ChatMessageDto>>([]);
    const [selectedLanguageModel, setSelectedLanguageModel] = useState<LanguageModel | null>(null);
    const [projectDevices, setProjectDevices] = useState<Array<ProjectDevice>>([]);
    const [commandSets, setCommandSets] = useState<Array<CommandsSetDto>>([]);
    const [deviceProfiles, setDeviceProfiles] = useState<Array<DeviceProfileDto>>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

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
            if (connectionResult.success) {
                setConnectingById(contextDeviceId, false);
            }
        });

        return () => {
            unsubscribeDeviceConnectionResult();
        };
    }, []);

    const handleOpenProject = async (projectOverview: ContextOverviewDto) => {
        setProjectName(projectOverview.name);
        const chat = await window.electronAPI.loadChat()
        setChatHistory(chat.history);
        setSelectedLanguageModel(chat.languageModel);
        const devices = await window.electronAPI.getContextDevicesList();
        setProjectDevices(devices.map(device => ({...device, connecting: false})));
        const lastLlm = [...chat.history].reverse().find(
            (m: ChatMessageDto) => m.type === "LLMMessage"
        );
        setCommandSets(lastLlm?.solution ?? []);
    }

    const value: ProjectContextType = {
        projectName,
        chatHistory,
        selectedLanguageModel,
        projectDevices,
        commandSets,
        selectedDeviceId,
        deviceProfiles,
        createAndOpenProject: async (name) => {
            const projectOverview = await window.electronAPI.createContext(name);
            await handleOpenProject(projectOverview);
        },
        openProject: async (projectId: string) => {
            const projectOverview = await window.electronAPI.openContext(projectId)
            console.log(`opened project with id ${projectId}: `, projectOverview);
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
            window.electronAPI.sendMessage(message).then(async () => {
                const chat = await window.electronAPI.loadChat()
                setChatHistory(chat.history);
            });
            const chat = await window.electronAPI.loadChat()
            setChatHistory(chat.history);
        },
        createDevice: async (deviceProfile: DeviceProfileDto) => {
            const newProjectDevice = await window.electronAPI.createDevice(deviceProfile);
            setProjectDevices(prev => [...prev, {...newProjectDevice, connecting: false}]);
            setDeviceProfiles(prev => [...prev, deviceProfile]);
        },
        connectToContextDevice: (contextDeviceId: string) => {
            window.electronAPI.connectToContextDevice(contextDeviceId);
            setConnectingById(contextDeviceId, true);
        },
        disconnectFromDevice: (contextDeviceId: string) => {
            window.electronAPI.disconnectFromDevice(contextDeviceId);
            setConnectedById(contextDeviceId, false);
        },
        createAndConnect: async (deviceProfile: DeviceProfileDto) => {
            const newDevice = await window.electronAPI.createAndConnect(deviceProfile);
            setProjectDevices(prev => [...prev, {...newDevice, connecting: true}]);
            setDeviceProfiles(prev => [...prev, deviceProfile]);
        },
        attachDevices: async (deviceProfileIdList: Array<string>) => {
            const newProjectDevices = await window.electronAPI.attachDevices(deviceProfileIdList);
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
            const deviceProfile = projectDevices.find((d) => d.id === contextDeviceId)?.device;
            setDeviceProfiles(prev => [...prev.filter(d => d.id !== deviceProfile?.id)]);
        },
        selectDevice: setSelectedDeviceId,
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