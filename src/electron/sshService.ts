import {Client, type ClientChannel} from "ssh2";
import {algorithms} from "./sshAlgorithms.js";


export class SSHSession {
    private client: Client | null = null;
    private stream: ClientChannel | null = null;
    private onDataCb: ((chunk: string) => void) | null = null;
    private onCloseCb: (() => void) | null = null;
    private onErrorCb: ((err: Error) => void) | null = null;

    setOnDataCallback(cb: (chunk: string) => void) {
        this.onDataCb = cb;
    }

    setOnCloseCallback(cb: () => void) {
        this.onCloseCb = cb;
    }

    setOnErrorCallback(cb: (err: Error) => void) {
        this.onErrorCb = cb;
    }

    protected handleReceivedData(buf: Buffer) {
        this.onDataCb?.(buf.toString("utf-8"))
    }

    async connect(connectPayload: ConnectPayload): Promise<void> {

        const cfg = connectPayload.cfg;
        const terminalSize = connectPayload.terminalSize;
        const allowLegacyAlgorithms = connectPayload.allowLegacyAlgorithms;

        await this.disconnect();

        this.client = new Client();

        await new Promise<void>((resolve, reject) => {
            this.client!.on("ready", () => {
                this.client!.shell(
                    {term: "xterm-256color", cols: terminalSize.cols ?? 80, rows: terminalSize.rows ?? 24},
                    (err, stream) => {
                        if (err) {
                            this.onErrorCb?.(err);
                            reject(err);
                            return;
                        }
                        this.stream = stream;

                        stream.on("data", (buf: Buffer) => this.handleReceivedData(buf));
                        stream.on("close", () => {
                            this.onCloseCb?.();
                            this.disconnect().catch(() => {
                            });
                        });

                        resolve();
                    }
                );
            });

            console.log(cfg.username)

            this.client!.on("error", (e) => {
                this.onErrorCb?.(e);
                reject(e);
            });

            this.client!.connect({
                ...cfg,
                tryKeyboard: true,
                keepaliveInterval: 15_000,
                keepaliveCountMax: 3,
                algorithms: {
                    cipher: [
                        ...algorithms.secureCiphers,
                        ...(allowLegacyAlgorithms ? algorithms.legacyCiphers : []),
                    ],
                    hmac: [
                        ...algorithms.secureHmacs,
                        ...(allowLegacyAlgorithms ? algorithms.legacyHmacs : []),
                    ],
                    kex: [
                        ...algorithms.secureKexAlgorithms,
                        ...(allowLegacyAlgorithms ? algorithms.legacyKexAlgorithms : []),
                    ],
                    serverHostKey: [
                        ...algorithms.secureServerHostKey,
                        ...(allowLegacyAlgorithms ? algorithms.legacyServerHostKey : []),
                    ]
                }

            });
        });
    }

    write(data: string) {
        this.stream?.write(data);
    }

    async disconnect(): Promise<void> {
        try {
            this.stream?.end();
        } catch (e) {
            console.warn(e);
        }
        this.stream = null;
        try {
            this.client?.end();
        } catch (e) {
            console.warn(e);
        }
        this.client = null;
    }
}

export class ConfigSession extends SSHSession {

    protected override handleReceivedData(buf: Buffer) {
        const data = buf.toString("utf-8");
        console.log('Subclass received data: ' + data);
    }

    async findPrompt(delayFactor = 1.0): Promise<string> {
        throw new Error("Function not implemented")
    }

}