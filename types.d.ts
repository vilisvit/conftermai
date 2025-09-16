type ConnectPayload = {
    cfg: ConnectConfig;
    terminalSize: TerminalSize;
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

type RouterType = "cisco" | "mikrotik";

interface Window {
    ssh: {
        connect(cfg: ConnectionConfig, terminalSize: TerminalSize, allowLegacyAlgorithms: boolean): Promise<SSHConnectResult>;
        send(data: string): void;
        disconnect(): Promise<boolean>;
        onData(cb: (chunk: string) => void): () => void;
        onError(cb: (err: Error) => void): () => void;
        onClose(cb: () => void): () => void;
        fetchConfig(routerType: RouterType): Promise<string>;
    },
    dialog: {
        showError(error: Error): void;
    }
}