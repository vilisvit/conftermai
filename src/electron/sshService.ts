import {Client, type ClientChannel} from "ssh2";
import {algorithms} from "./sshAlgorithms.js";
import { sleep } from "./util.js";

function stripAnsiEscapeCodes(buffer: string) {
    if (!buffer) return "";

    const ESC = "\x1b";

    // Regex patterns for different ANSI sequences
    const codePositionCursor = new RegExp(ESC + "\\[\\d+;\\d+H", "g");
    const codeShowCursor = new RegExp(ESC + "\\[\\?25h", "g");
    const codeNextLine = new RegExp(ESC + "E", "g");
    const codeEraseLineEnd = new RegExp(ESC + "\\[K", "g");
    const codeEraseLine = new RegExp(ESC + "\\[2K", "g");
    const codeEraseStartLine = new RegExp(ESC + "\\[K", "g");
    const codeEnableScroll = new RegExp(ESC + "\\[\\d+;\\d+r", "g");
    const codeInsertLine = new RegExp(ESC + "\\[(\\d+)L", "g");
    const codeCarriageReturn = new RegExp(ESC + "\\[1M", "g");
    const codeDisableLineWrapping = new RegExp(ESC + "\\[\\?7l", "g");
    const codeResetModeScreenOptions = new RegExp(ESC + "\\[\\?\\d+l", "g");
    const codeResetGraphicsMode = new RegExp(ESC + "\\[00m", "g");
    const codeEraseDisplay = new RegExp(ESC + "\\[2J", "g");
    const codeEraseDisplay0 = new RegExp(ESC + "\\[J", "g");
    const codeGraphicsMode = new RegExp(ESC + "\\[\\dm", "g");
    const codeGraphicsMode1 = new RegExp(ESC + "\\[\\d\\d;\\d\\dm", "g");
    const codeGraphicsMode2 = new RegExp(ESC + "\\[\\d\\d;\\d\\d;\\d\\dm", "g");
    const codeGraphicsMode3 = new RegExp(ESC + "\\[(3|4)\\dm", "g");
    const codeGraphicsMode4 = new RegExp(ESC + "\\[(9|10)[0-7]m", "g");
    const codeGraphicsMode5 = new RegExp(ESC + "\\[\\d;\\d\\dm", "g");
    const codeGetCursorPosition = new RegExp(ESC + "\\[6n", "g");
    const codeCursorPosition = new RegExp(ESC + "\\[m", "g");
    const codeAttrsOff = new RegExp(ESC + "\\[0m", "g");
    const codeReverse = new RegExp(ESC + "\\[7m", "g");
    const codeCursorLeft = new RegExp(ESC + "\\[\\d+D", "g");
    const codeCursorForward = new RegExp(ESC + "\\[\\d*C", "g");
    const codeCursorUp = new RegExp(ESC + "\\[\\d*A", "g");
    const codeCursorDown = new RegExp(ESC + "\\[\\d*B", "g");
    const codeWrapAround = new RegExp(ESC + "\\[\\?7h", "g");
    const codeEnableBracketedPaste = new RegExp(ESC + "\\[\\?2004h", "g");
    const codeDisableBracketedPaste = new RegExp(ESC + "\\[\\?2004l", "g");
    const codeUnderline = new RegExp(ESC + "\\[4m", "g");
    const codeQueryDevice = new RegExp(ESC + "\\[c", "g");

    let output = buffer;

    // apply all stripping rules
    const codeSet = [
        codePositionCursor,
        codeShowCursor,
        codeEraseLine,
        codeEnableScroll,
        codeEraseStartLine,
        codeCarriageReturn,
        codeDisableLineWrapping,
        codeEraseLineEnd,
        codeResetModeScreenOptions,
        codeResetGraphicsMode,
        codeEraseDisplay,
        codeGraphicsMode,
        codeGraphicsMode1,
        codeGraphicsMode2,
        codeGraphicsMode3,
        codeGraphicsMode4,
        codeGraphicsMode5,
        codeGetCursorPosition,
        codeCursorPosition,
        codeEraseDisplay,
        codeEraseDisplay0,
        codeAttrsOff,
        codeReverse,
        codeCursorLeft,
        codeCursorUp,
        codeCursorDown,
        codeCursorForward,
        codeWrapAround,
        codeEnableBracketedPaste,
        codeDisableBracketedPaste,
        codeUnderline,
        codeQueryDevice,
    ];

    for (const regex of codeSet) {
        output = output.replace(regex, "");
    }

    // CODE_NEXT_LINE must substitute with return
    output = output.replace(codeNextLine, "\n");

    // Handle insert line (Aruba / ProCurve) → insert multiple newlines
    output = output.replace(codeInsertLine, (match, p1) => {
        const count = parseInt(p1, 10);
        return "\n".repeat(count);
    });

    return output;
}

function normalizeLinefeeds(input: string): string {
    if (!input) return "";

    const newlineRegex = /(\r\r\r\n|\r\r\n|\r\n|\n\r)/g;

    let output = input.replace(newlineRegex, '\n');

    output = output.replace(/\r/g, '\n');

    return output;
}

export class SSHSession {
    protected client: Client | null = null;
    protected stream: ClientChannel | null = null;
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

    protected handleReceivedData(chunk: Buffer) {
        this.onDataCb?.(chunk.toString("utf-8"))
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

    private readBuffer: string = "";

    protected override handleReceivedData(chunk: Buffer) {
        const str = chunk.toString("utf-8");
        this.readBuffer += str;
    }

async findPrompt(delayFactor = 1.0): Promise<string> {
        let sleepTime = delayFactor * 0.25;

        await this.clearBuffer();

        this.write('\x15'); // Ctrl + U

        this.write("\n");

        let prompt = "";

        // Initial read
        await sleep(sleepTime);
        prompt = (await this.readChannel()).trim();

        let count = 0;
        while (count <= 12 && !prompt) {
            if (!prompt) {
                this.write("\n");
                await sleep(sleepTime);
                prompt = (await this.readChannel()).trim();

                if (sleepTime <= 3) {
                    sleepTime *= 2;
                } else {
                    sleepTime += 1;
                }
            }
            count += 1;
        }

        // If multiple lines in the output, take the last line
        let lines = prompt.split(/\r?\n/);
        prompt = lines[lines.length - 1].trim();

        await this.clearBuffer();

        if (!prompt) {
            throw new Error(`Unable to find prompt: ${prompt}`);
        }

        return prompt;
    }

    /**
     * Read any data available in the channel.
    */
    private async clearBuffer(delayFactor = 1, backoff = true, backoffMax = 3.0) {
        
        let sleepTime = 0.1 * delayFactor;
        let output = "";

        for (let i = 0; i < 10; i++) {
            await sleep(sleepTime);
            let data = await this.readChannel();
            data = stripAnsiEscapeCodes(data);
            output += data;

            if (!data) {
                break;
            }

            console.debug("clearBuffer detects data in the channel");

            // Double sleep time each time we detect data

            if (backoff) {
                sleepTime = sleepTime * 2;
                if (sleepTime >= backoffMax) {
                    sleepTime = backoffMax;
                }
            }
        }

        return output;
    }

    private async readChannel(): Promise<string> {
        let newData = this.readBuffer;
        this.readBuffer = "";

        if (!newData) return "";

        const start = Date.now();
        // If output ends with '\r' but contains '\n', wait briefly for more
        while (newData.includes("\n") && (Date.now() - start < 1000)) {
            if (newData.endsWith("\r")) {
                await sleep(0.01);
                newData += this.readBuffer;
                this.readBuffer = "";
            } else {
                break;
            }
        }

        newData = normalizeLinefeeds(newData);

        newData = stripAnsiEscapeCodes(newData);

        return newData;
    }

    async sendCommand(command: string): Promise<string> {
        return new Promise(async (resolve, reject) => {

            if (!this.stream) {
                reject(new Error("SSH not connected."));
                return;
            }

            this.stream.write(command.trim() + '\n');

            const data = await this.readChannel();
            resolve(data);
        });
    }

}