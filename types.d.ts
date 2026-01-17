type IBufferNamespace = import('xterm').IBufferNamespace;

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

type TerminalSize = {
    rows: number;
    cols: number;
}

type TerminalViewHandle = {
    pushData(msg: string);
    getLog(): string;
}

type LLMChatHandle = {
    focusInputField(initialText: string): void;
}

type SSHConnectResult = {
    success: boolean;
    error?: string;
}

type DeviceVendor = "cisco" | "mikrotik";

type LanguageModel = "gemini-2"

type ContextOverviewDto = {
    id: string;
    name: string;
    aiOverview: string;
    attachedDeviceCount: number;
}

type CommandsSetDto = {
    id: string;
    contextDeviceId: string;
    text: string;
    isAccepted: boolean;
}

type ChatDto = {
    languageModel: LanguageModel;
    history: Array<ChatMessageDto>
}

type ChatMessageDto = {
    id: string;
    type: "userMessage";
    text: string;
} | {
    id: string;
    type: "LLMMessage";
    text: string;
    solution: Array<CommandsSetDto>;
}

type ContextDeviceDto = {
    id: string;
    device: DeviceProfileDto;
    isConnected: boolean;
}

type DeviceProfileDto = {
    id: string;
    name: string;
    vendor: DeviceVendor;
    connectionConfig: ConnectionConfig;
}

type AttachAndConnectResponse = {
    contextDevice: ContextDeviceDto;
    sshConnectResultPromise: Promise<SSHConnectResult>;
}


interface Window {
    electronAPI: {
        getContextList(): Promise<Array<ContextOverviewDto>>;

        openContext(contextId: string): Promise<ContextOverviewDto>;
        createContext(contextName: string): Promise<ContextOverviewDto>; // includes opening
        closeCurrentContext(): void;
        deleteContext(contextId: string): void;

        selectDevice(contextDeviceId: string, currentTerminalBuffer: IBufferNamespace | null): Promise<IBufferNamespace | null>; // returns buffer of selected device terminal

        loadChat(): Promise<ChatDto>;
        selectLanguageModel(languageModel: LanguageModel): void;
        sendMessage(message: string): void;
        onMessage(cb: (message: ChatMessageDto) => void): () => void;

        getDeviceProfilesList(): Promise<Array<DeviceProfileDto>>;

        getContextDevicesList(): Promise<Array<ContextDeviceDto>>;

        // adds DeviceProfile to profiles db and attaches device to context creating ContextDevice instance
        createDevice(deviceProfile: DeviceProfileDto): Promise<ContextDeviceDto>;

        connectToContextDevice(contextDeviceId: string, terminalSize: TerminalSize): void;
        createAndConnect(deviceProfile: DeviceProfileDto, terminalSize: TerminalSize): Promise<ContextDeviceDto>;
        attachDevices(deviceProfileIdList: Array<string>): Promise<Array<ContextDeviceDto>>;
        attachAndConnectDevices(deviceProfileIdList: Array<string>, terminalSize: TerminalSize): Promise<Array<ContextDeviceDto>>;

        onDeviceConnectionResult(cb: (connectionResult: SSHConnectResult) => void): () => void;

        detachDevice(contextDeviceId: string): void; // includes disconnecting
        detachAndDeleteDevice(contextDeviceId: string): void;

        getSolution(chatMessageId: string): Array<CommandsSetDto>;

        acceptCommandSet(commandSetId: string): Promise<CommandsSetDto>;

        sendDataToTerminal(data: string): void;

        disconnectDevice(contextDeviceId: string): void;

        // when terminal is not active data are being silently appending to device's buffer
        // but for active one they are immediately sent to frontend to not send entire content every time and so reduce latency on ipc
        onNewDataInTerminal(cb: (chunk: string) => void): () => void;

        onError(cb: (err: Error) => void): () => void;
    },
    dialog: {
        showError(error: Error): void;
    }
}