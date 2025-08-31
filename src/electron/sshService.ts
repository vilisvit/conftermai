import {Client, type ClientChannel} from "ssh2";
import {algorithms} from "./sshAlgorithms.js";


export class SSHSession {
    private client: Client | null = null;
    private stream: ClientChannel | null = null;
    private dataCb: ((chunk: string) => void) | null = null;
    private closeCb: (() => void) | null = null;
    private errorCb: ((msg: string) => void) | null = null;

    setOnDataCallback(cb: (chunk: string) => void) {
        this.dataCb = cb;
    }

    setOnCloseCallback(cb: () => void) {
        this.closeCb = cb;
    }

    setOnErrorCallback(cb: (msg: string) => void) {
        this.errorCb = cb;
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
                            this.errorCb?.(String(err));
                            reject(err);
                            return;
                        }
                        this.stream = stream;

                        stream.on("data", (buf: Buffer) => this.dataCb?.(buf.toString("utf8")));
                        stream.on("close", () => {
                            this.closeCb?.();
                            this.disconnect().catch(() => {
                            });
                        });

                        resolve();
                    }
                );
            });

            console.log(cfg.username)

            this.client!.on("error", (e) => {
                this.errorCb?.(String(e));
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
