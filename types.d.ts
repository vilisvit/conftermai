type ConnectPayload = {
    cfg: ConnectConfig;
    terminalSize: TerminalSize;
    allowLegacyAlgorithms: boolean;
}

type TerminalSize = {
    rows: number;
    cols: number;
}

interface Window {
    ssh: {
        connect(cfg: ConnectionConfig, terminalSize: TerminalSize, allowLegacyAlgorithms: boolean): Promise<boolean>;
        send(data: string): void;
        disconnect(): Promise<boolean>;
        onData(cb: (chunk: string) => void): () => void;
        onError(cb: (msg: string) => void): () => void;
        onClose(cb: () => void): () => void;
    }
}