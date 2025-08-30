type ConnectPayload = {
    cfg: ConnectConfig;
    terminalSize: TerminalSize;
}

type TerminalSize = {
    rows: number;
    cols: number;
}

interface Window {
    ssh: {
        connect(cfg: ConnectionConfig, terminalSize: TerminalSize): Promise<boolean>;
        send(data: string): void;
        disconnect(): Promise<boolean>;
        onData(cb: (chunk: string) => void): () => void;
        onClose(cb: () => void): () => void;
        onError(cb: (msg: string) => void): () => void;
    }
}