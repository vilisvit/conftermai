import React, {createContext, useContext, useEffect, useRef, useState} from "react";

// the same as in globals, but with connecting
export type ProjectDeviceType = {
    id: string;
    deviceProfile: DeviceProfileDto;
    isConnected: boolean;
    connecting: boolean;
    highlighted: boolean;
}

// on a frontend part "context" is a keyword so i will name it as "project"
// maybe later worth renaming it on backend in the same way
type ProjectContextType = {

    // properties
    projectList: ContextOverviewDto[];

    projectName: string | null;

    selectedLanguageModel: LanguageModel | null;

    chatHistory: Array<ChatMessageDto> | null;

    // terminal not needed as it would handle itself by itself

    projectDevices: Array<ProjectDeviceType>;

    commandSets: Array<CommandsSetDto>; // solution

    deviceProfiles: Array<DeviceProfileDto>;

    windowMaximized: boolean;

    selectedDeviceId: string | null;

    selectedMessageId: string | null;

    apiKeysProviders: Array<ModelProvider>; // list of providers for which api key is set

    availableModels: Array<LanguageModel>;

    // methods

    createAndOpenProject: (name: string) => void;
    refreshProjectList: () => void;
    openProject: (projectId: string) => void;
    closeCurrentProject: () => void;
    renameProject: (projectId: string, newName: string) => void;
    deleteProject: (projectId: string) => void;

    selectLanguageModel: (languageModel: LanguageModel) => void;
    sendMessage: (message: string) => void;

    createDeviceProfile: (name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => void;
    editDeviceProfile: (deviceProfileId: string, name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => void;
    connectToContextDevice: (contextDeviceId: string) => void;
    disconnectFromDevice: (contextDeviceId: string) => void;
    attachDevices: (deviceProfileIdList: Array<string>) => void;
    attachAndConnectDevices: (deviceProfileIdList: Array<string>) => void;
    detachDevice: (contextDeviceId: string) => void;
    detachAndSoftDeleteDevice: (contextDeviceId: string) => void;
    softDeleteDeviceProfile: (deviceProfileId: string) => void;
    selectDevice: (deviceId: string) => void;
    selectMessage: (messageId: string) => void;

    acceptCommandSet: (commandSetId: string) => void;

    setApiKey: (modelProvider: ModelProvider, apiKey: string) => void;
};

const AppContext = createContext<ProjectContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [projectList, setProjectList] = useState<ContextOverviewDto[]>([]);
    const [projectName, setProjectName] = useState<string | null>(null);
    const [chatHistory, setChatHistory] = useState<Array<ChatMessageDto>>([]);
    const [selectedLanguageModel, setSelectedLanguageModel] = useState<LanguageModel | null>(null);
    const [projectDevices, setProjectDevices] = useState<Array<ProjectDeviceType>>([]);
    const [commandSets, setCommandSets] = useState<Array<CommandsSetDto>>([]);
    const [deviceProfiles, setDeviceProfiles] = useState<Array<DeviceProfileDto>>([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
    const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
    const [windowMaximized, setWindowMaximized] = useState<boolean>(true);

    const [apiKeysProviders, setApiKeysProviders] = useState<Array<ModelProvider>>([]);
    const [availableModels, setAvailableModels] = useState<Array<LanguageModel>>([]);

    const highlightTimersRef = useRef<Map<string, number>>(new Map());
    const HIGHLIGHT_ANIMATION_MS = 2000;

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

    const refreshProjectList = () => {
        window.electronAPI.getContextList().then(contextList => {
            setProjectList(contextList);
        });
    };

    const highlightProjectDevice = (projectDeviceId: string) => {
        setProjectDevices(prev =>
            prev.map(d => (projectDeviceId === d.id ? {...d, highlighted: true} : d))
        );

        const old = highlightTimersRef.current.get(projectDeviceId);
        if (old) window.clearTimeout(old);

        const t = window.setTimeout(() => {
            setProjectDevices(prev => prev.map(d => (d.id === projectDeviceId ? {...d, highlighted: false} : d)));
            highlightTimersRef.current.delete(projectDeviceId);
        }, HIGHLIGHT_ANIMATION_MS);

        highlightTimersRef.current.set(projectDeviceId, t);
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

        refreshProjectList();

        window.electronAPI.getDeviceProfilesList().then(deviceProfiles => {
            setDeviceProfiles(deviceProfiles);
        });

        window.electronAPI.getApiKeysProviders().then(apiKeysProviders => {
            setApiKeysProviders(apiKeysProviders);
        });

        window.electronAPI.getAvailableModels().then(availableModels => {
            setAvailableModels(availableModels);
        });

        const unsubscribeWindowMaximized = window.electronAPI.onWindowMaximized((maximized) => {
            setWindowMaximized(maximized);
        })

        const unsubscribeDeviceDisconnected = window.electronAPI.onDeviceDisconnected((contextDeviceId) => {
            setConnectingById(contextDeviceId, false);
            setConnectedById(contextDeviceId, false);
        })

        return () => {
            unsubscribeDeviceConnectionResult();
            unsubscribeWindowMaximized();
            unsubscribeDeviceDisconnected();
            for (const t of highlightTimersRef.current.values()) window.clearTimeout(t);
            highlightTimersRef.current.clear();
        };
    }, []);

    const handleOpenProject = async (projectOverview: ContextOverviewDto) => {
        setProjectName(projectOverview.name);
        const chat = await window.electronAPI.loadChat()
        setChatHistory(chat.history);
        setSelectedMessageId(chat.history.at(chat.history.length - 1)?.id ?? null);
        setSelectedLanguageModel(chat.languageModel || availableModels.at(0) || null);
        const devices = await window.electronAPI.getContextDevicesList();
        setProjectDevices(devices.map(device => ({...device, connecting: false, highlighted: false})));
        const lastLlm = [...chat.history].reverse().find(
            (m: ChatMessageDto) => m.type === "LLMMessage"
        );
        setCommandSets(lastLlm?.solution ?? []);
        setSelectedDeviceId(projectOverview.selectedDeviceId);
    }

    const selectDevice = (deviceId: string) => {
        setSelectedDeviceId(deviceId); // order matters
        window.electronAPI.selectDevice(deviceId);
    }

    useEffect(() => {
        if (!selectedDeviceId) return;
        const message = chatHistory.find(message => message.id === selectedMessageId);
        if (!message || message.type !== "LLMMessage") {
            return;
            // throw new Error(`Unable to select a message - message with id ${selectedMessageId} not found`);
        }
        setCommandSets(message.solution);
    }, [selectedMessageId])

    const value: ProjectContextType = {
        projectList,
        apiKeysProviders,
        availableModels,
        projectName,
        chatHistory,
        selectedLanguageModel,
        projectDevices,
        commandSets,
        selectedDeviceId,
        selectedMessageId,
        deviceProfiles,
        windowMaximized,
        createAndOpenProject: async (name) => {
            const projectOverview = await window.electronAPI.createContext(name);
            setProjectList(prev => {
                if (prev.some(project => project.id === projectOverview.id)) {
                    return prev;
                }
                return [...prev, projectOverview];
            });
            await handleOpenProject(projectOverview);
        },
        refreshProjectList,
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
        renameProject: async (projectId: string, newName: string) => {
            const renamedProjectOverview = await window.electronAPI.renameContext(projectId, newName);
            setProjectList(prev =>
                prev.map(projectOverview =>
                    projectOverview.id === renamedProjectOverview.id
                        ? renamedProjectOverview
                        : projectOverview
                )
            );
        },
        deleteProject: (projectId: string) => {
            window.electronAPI.deleteContext(projectId);
            setProjectList(prev => prev.filter(projectOverview => projectOverview.id !== projectId));
        },
        selectLanguageModel: (languageModel: LanguageModel) => {
            window.electronAPI.selectLanguageModel(languageModel);
            setSelectedLanguageModel(languageModel);
        },
        sendMessage: async (message: string) => {
            // TODO: needs optimization, loading full chat after every message is ineffective
            window.electronAPI.sendMessage(message).then(async () => {
                const chat = await window.electronAPI.loadChat()
                setChatHistory(chat.history);
                const aiMessages = chat.history.filter(message => message.type === "LLMMessage");
                const message = aiMessages.at(aiMessages.length - 1);
                if (message) {
                    setSelectedMessageId(message.id);
                }
            });
            const chat = await window.electronAPI.loadChat();
            setChatHistory(chat.history);
        },
        createDeviceProfile: async (name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => {
            const newDeviceProfile = await window.electronAPI.createDeviceProfile(name, descriptionForAi, vendor, connectionConfig);
            setDeviceProfiles(prev => [...prev, newDeviceProfile]);
        },
        editDeviceProfile: async (deviceProfileId: string, name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => {
            const updatedDeviceProfile = await window.electronAPI.editDeviceProfile(deviceProfileId, name, descriptionForAi, vendor, connectionConfig);
            setDeviceProfiles(prev =>
                prev.map(profile =>
                    profile.id === deviceProfileId ? updatedDeviceProfile : profile
                )
            );

            setProjectDevices(prev =>
                prev.map(device =>
                    device.deviceProfile.id === deviceProfileId
                        ? {...device, deviceProfile: updatedDeviceProfile}
                        : device
                )
            );
        },
        connectToContextDevice: (contextDeviceId: string) => {
            window.electronAPI.connectToContextDevice(contextDeviceId);
            setConnectingById(contextDeviceId, true);
        },
        disconnectFromDevice: (contextDeviceId: string) => {
            window.electronAPI.disconnectFromDevice(contextDeviceId);
        },
        attachDevices: async (deviceProfileIdList: Array<string>) => {
            const newProjectDevices = await window.electronAPI.attachDevices(deviceProfileIdList);
            if (selectedDeviceId === null && newProjectDevices.length > 0) {
                selectDevice(newProjectDevices[0].id);
            }
            setProjectDevices(prev => [...prev, ...newProjectDevices.map(device => ({
                ...device,
                connecting: false,
                highlighted: false
            }))]);
        },
        attachAndConnectDevices: async (deviceProfileIdList: Array<string>) => {
            const newProjectDevices = await window.electronAPI.attachDevices(deviceProfileIdList);
            setProjectDevices(prev => [...prev, ...newProjectDevices.map(device => ({
                ...device,
                connecting: true,
                highlighted: false
            }))]);
        },
        detachDevice: (contextDeviceId: string) => {
            window.electronAPI.detachDevice(contextDeviceId);
            setProjectDevices(prev => [...prev.filter(d => d.id !== contextDeviceId)]);
        },
        detachAndSoftDeleteDevice: (contextDeviceId: string) => {
            window.electronAPI.detachAndSoftDeleteDevice(contextDeviceId);
            setProjectDevices(prev => [...prev.filter(d => d.id !== contextDeviceId)]);
            const deviceProfile = projectDevices.find((d) => d.id === contextDeviceId)?.deviceProfile;
            setDeviceProfiles(prev => [...prev.filter(d => d.id !== deviceProfile?.id)]);
        },
        softDeleteDeviceProfile: (deviceProfileId: string) => {
            window.electronAPI.softDeleteDeviceProfile(deviceProfileId);
            const deviceProfile = deviceProfiles.find((d) => d.id === deviceProfileId);
            setDeviceProfiles(prev => [...prev.filter(d => d.id !== deviceProfile?.id)]);
        },
        selectDevice,
        selectMessage: setSelectedMessageId,
        acceptCommandSet: async (commandSetId: string) => {
            if (!selectedMessageId) return;
            const commandSet = await window.electronAPI.acceptCommandSet(selectedMessageId, commandSetId);
            setCommandSets(prev => [...prev.map(cs => (cs.id === commandSetId ? {
                ...cs,
                isAccepted: commandSet.isAccepted
            } : cs))]);
            highlightProjectDevice(commandSet.contextDeviceId);
        },
        setApiKey: async (modelProvider, apiKey) => {
            const result = await window.electronAPI.setApiKey(modelProvider, apiKey);
            setApiKeysProviders(result.apiKeysProviders);
            console.log("api key providers: ", result.apiKeysProviders);
            setAvailableModels(result.availableModels);
            if (result.selectedLanguageModel !== undefined) {
                setSelectedLanguageModel(result.selectedLanguageModel);
            }
        },
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error("useAppContext must be used within AppProvider");
    return context;
};