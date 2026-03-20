type ConnectPayload = {
    cfg: ConnectionConfig;
    terminalSize: TerminalSize;
}

type ConnectionConfig = {
    host: string;
    username: string;
    password: string;
    port: number;
    allowLegacyAlgorithms: boolean;
}

type ConnectionConfigSafe = {
    host: string;
    username: string;
    port: number;
    allowLegacyAlgorithms: boolean;
}

type TerminalSize = {
    rows: number;
    cols: number;
}

type LLMChatHandle = {
    focusInputField(initialText: string): void;
}

type SSHConnectResult = {
    success: boolean;
    error?: string;
}

type DeviceVendor = "cisco" | "mikrotik" | "juniper";

type ModelProvider = "openai" | "google"

type LanguageModel = "gemini-2.5-flash" | "gpt-4o-mini" | "gpt-5.2"

type ContextOverviewDto = {
    id: string;
    name: string;
    aiOverview: string;
    attachedDeviceCount: number;
    selectedDeviceId: null | string;
}

type CommandsSetDto = {
    id: string;
    contextDeviceId: string;
    text: string;
    isAccepted: boolean;
}

type ChatDto = {
    languageModel: LanguageModel | null;
    history: Array<ChatMessageDto>
}

type ChatMessageDto = {
    id: string;
    type: "userMessage";
    text: string;
} | {
    id: string;
    type: "LLMMessage";
    languageModel: LanguageModel;
    text: string;
    solution: Array<CommandsSetDto>;
}

type ContextDeviceDto = {
    id: string;
    deviceProfile: DeviceProfileDto;
    isConnected: boolean;
}

type DeviceProfileDto = {
    id: string;
    name: string;
    descriptionForAi: string;
    vendor: DeviceVendor;
    connectionConfig: ConnectionConfigSafe;
}

type SetApiKeyResponse = {
    apiKeysProviders: Array<ModelProvider>;
    availableModels: Array<LanguageModel>;
    selectedLanguageModel?: LanguageModel | null;
}

interface Window {
    electronAPI: {
        getContextList(): Promise<Array<ContextOverviewDto>>;

        openContext(contextId: string): Promise<ContextOverviewDto>;
        createContext(contextName: string): Promise<ContextOverviewDto>; // includes opening
        closeCurrentContext(): void;
        renameContext(contextId: string, newName: string): Promise<ContextOverviewDto>;
        deleteContext(contextId: string): void;

        selectDevice(contextDeviceId: string): void;

        loadChat(): Promise<ChatDto>;
        selectLanguageModel(languageModel: LanguageModel): void;
        sendMessage(message: string): Promise<ChatMessageDto>;

        getDeviceProfilesList(): Promise<Array<DeviceProfileDto>>;

        getContextDevicesList(): Promise<Array<ContextDeviceDto>>;

        createDeviceProfile(name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig): Promise<DeviceProfileDto>;
        editDeviceProfile(deviceProfileId: string, name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig): Promise<DeviceProfileDto>;

        connectToContextDevice(contextDeviceId: string): void;
        disconnectFromDevice(contextDeviceId: string): void;
        createAndConnect(deviceProfile: DeviceProfileDto): Promise<ContextDeviceDto>;
        attachDevices(deviceProfileIdList: Array<string>): Promise<Array<ContextDeviceDto>>; // returns list of newly attached devices
        attachAndConnectDevices(deviceProfileIdList: Array<string>): Promise<Array<ContextDeviceDto>>;

        onDeviceConnectionResult(cb: (contextDeviceId: string, connectionResult: SSHConnectResult) => void): () => void;

        detachDevice(contextDeviceId: string): void; // includes disconnecting
        detachAndSoftDeleteDevice(contextDeviceId: string): void;
        softDeleteDeviceProfile(deviceProfileId: string): void;

        getSolution(chatMessageId: string): Array<CommandsSetDto>;

        acceptCommandSet(chatMessageId: string, commandSetId: string): Promise<CommandsSetDto>;

        sendDataToTerminal(data: string): void;
        getSelectedDeviceLog(): Promise<string>;

        setApiKey(modelProvider: ModelProvider, apiKey: string): Promise<SetApiKeyResponse>;
        getAvailableModels(): Promise<Array<LanguageModel>>;
        getApiKeysProviders(): Promise<Array<ModelProvider>>;

        onDeviceDisconnected(cb: (contextDeviceId: string) => void): () => void;

        // when terminal is not active data are being silently appending to device's buffer
        // but for active one they are immediately sent to frontend to not send entire content every time and so reduce latency on ipc
        onDataFromSelectedDevice(cb: (chunk: string) => void): () => void;

        onWindowMaximized(cb: (value: boolean) => void): () => void;

        updateTerminalSize(terminalSize: TerminalSize): void;

        onError(cb: (err: Error) => void): () => void;

        showErrorBox(error: Error): void;

        windowClose(): void;
        windowToggleMaximize(): void;
        windowMinimize(): void;
    },
}