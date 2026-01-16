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

type ContextOverview = {
    id: number;
    aiOverview: boolean;
    attachedDeviceCount: number;
    name: string;
}

type CommandsSet = {
    commandSetId: number;
    contextDeviceId: number;
    text: string;
    isAccepted: boolean;
}

type ChatMessage = {
    id: number;
    type: "userMessage";
    text: string;
} | {
    id: number;
    type: "chatMessage";
    text: string;
    solution: Array<CommandsSet>;
}

type ContextDevice = {
    id: number;
    device: Device;
    isConnected: boolean;
}

type DeviceProfile = {
    id: number;
    name: string;
    vendor: DeviceVendor;
    connectionConfig: ConnectionConfig;
}

type CreateAndConnectResponse = {
    contextDevice: ContextDevice;
    sshConnectResultPromise: Promise<SSHConnectResult>;
}

type AttachAndConnectResponse = {
    contextDevice: ContextDevice;
    sshConnectResultPromise: Promise<SSHConnectResult>;
}


interface Window {
    electronAPI: {
        getContextList(): Promise<Array<ContextOverview>>;

        createContext(contextName: string): Promise<ContextOverview>;
        openContext(contextId: number): Promise<ContextOverview>;
        deleteContext(contextId: number): void;

        selectDevice(contextDeviceId: number, currentTerminalBuffer: IBufferNamespace): Promise<IBufferNamespace>; // returns buffer of selected device terminal

        loadChatHistory(): Promise<Array<ChatMessage>>;
        sendMessage(message: string): void;
        onMessage(cb: (message: ChatMessage) => void): () => void;

        getDeviceProfilesList(): Promise<Array<DeviceProfile>>;

        getContextDevicesList(): Promise<Array<ContextDevice>>;

        // adds DeviceProfile to profiles db and attaches device to context creating ContextDevice instance
        createDevice(deviceProfile: DeviceProfile): Promise<ContextDevice>;

        connectToContextDevice(contextDeviceId: number, terminalSize: TerminalSize): Promise<SSHConnectResult>;
        createAndConnect(deviceProfile: DeviceProfile, terminalSize: TerminalSize): Promise<CreateAndConnectResponse>;
        attachDeviceProfiles(deviceProfileIdList: Array<number>): Promise<ContextDevice>;
        attachAndConnect(deviceProfileIdList: Array<number>, terminalSize: TerminalSize): Promise<AttachAndConnectResponse>;

        detachDevice(contextDeviceId: number): void; // includes disconnecting
        detachAndDelete(contextDeviceId: number): void;

        getSolution(chatMessageId: number): Array<CommandsSet>;

        acceptCommandSet(commandSetId: number): Promise<CommandsSet>;

        sendDataToTerminal(data: string): void;

        disconnectDevice(contextDeviceId: number): void;

        // when terminal is not active data are being silently appending to device's buffer
        // but for active one they are immediately sent to frontend to not send entire content every time and so reduce latency on ipc
        onNewDataInTerminal(cb: (chunk: string) => void): () => void;

        onError(cb: (err: Error) => void): () => void;
    },
    dialog: {
        showError(error: Error): void;
    }
}