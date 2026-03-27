import {Client, type ClientChannel} from "ssh2";
import {algorithms} from "./sshAlgorithms.js";
import {escapeRegex, sleep} from "../../util.js";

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

    // codeNextLine must substitute with return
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

function normalizeCmd(command: string): string {
    command = command.trimEnd();
    command += '\n';
    return command;
}

/**
 * Strip command_string from output string
 */
function stripCommand(command: string, output: string): string {

    // Cisco IOS adds backspaces into output for long commands (i.e. for commands that line wrap)
    const backspaceChar = "\x08";
    if (output.indexOf(backspaceChar) != undefined) {
        output = output.replaceAll(backspaceChar, '');
    }

    // Juniper has a weird case where the echoed command will be " \n"
    // i.e. there is an extra space there.
    const cmd = command.trim();
    if (output.startsWith(cmd)) {
        const outputLines = output.split('\n');
        const newOutput = outputLines.slice(1);
        return newOutput.join('\n');
    } else {
        return output;
    }
}

function stripPrompt(prompt: string, output: string) {
    const responseList = output.split('\n');

    if (output.includes(prompt)) {
        return responseList.slice(0, -1).join('\n');
    } else {
        return output;
    }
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

        await this.disconnect();

        this.client = new Client();

        await new Promise<void>((resolve, reject) => {
            this.client!.on("ready", () => {
                this.client?.setNoDelay(true);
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
                username: cfg.username,
                password: cfg.password,
                host: cfg.host,
                port: cfg.port,
                tryKeyboard: true,
                keepaliveInterval: 15_000,
                keepaliveCountMax: 3,
                algorithms: {
                    cipher: [
                        ...algorithms.secureCiphers,
                        ...(cfg.allowLegacyAlgorithms ? algorithms.legacyCiphers : []),
                    ],
                    hmac: [
                        ...algorithms.secureHmacs,
                        ...(cfg.allowLegacyAlgorithms ? algorithms.legacyHmacs : []),
                    ],
                    kex: [
                        ...algorithms.secureKexAlgorithms,
                        ...(cfg.allowLegacyAlgorithms ? algorithms.legacyKexAlgorithms : []),
                    ],
                    serverHostKey: [
                        ...algorithms.secureServerHostKey,
                        ...(cfg.allowLegacyAlgorithms ? algorithms.legacyServerHostKey : []),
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

// second session established with each device, which needed for parallel config fetching (or doing some other parallel management)
export class ManagementSession extends SSHSession {

    private static readonly TIME_KICK_INTERVAL_MS = 3_000;
    private idleKickTimer: NodeJS.Timeout | null = null;

    private readBuffer: string = "";

    public override async connect(connectPayload: ConnectPayload): Promise<void> {
        const result = super.connect(connectPayload);
        this.startIdleKick();
        return result;
    }

    protected override handleReceivedData(chunk: Buffer) {
        const str = chunk.toString("utf-8");
        this.readBuffer += str;
        // console.debug('chunk: ' + chunk);
        // console.debug('readBuffer: ' + this.readBuffer);
    }

    async findPrompt(delayFactor = 1.0): Promise<string> {
        let sleepTime = delayFactor * 0.25;

        await this.clearBuffer();

        this.write('\x15'); // Ctrl + U

        this.write("\n");

        let prompt;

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
        const lines = prompt.split(/\r?\n/);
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

    private async readUntilPattern(pattern: string, readTimeout: number): Promise<string> {
        let output = "";
        let matchStr = "";
        const loopDelay = 0.01;
        const startTime = Date.now();

        const regex = new RegExp(pattern);

        while ((Date.now() - startTime < readTimeout * 1000) || !readTimeout) {
            output += await this.readChannel();

            if (regex.test(output)) {
                const match = output.match(regex);
                if (!match) {
                    throw new Error(
                        `Unable to successfully split output based on pattern:\n` +
                        `pattern=${regex}\n` +
                        `output=${JSON.stringify(output)}`
                    );
                }

                matchStr = match[0];
                const index = match.index;
                if (index) {
                    output = output.slice(0, index);
                }

                output = output + matchStr;
                return output;
            }
            await sleep(loopDelay);
        }

        throw new Error(`Pattern not detected: ${JSON.stringify(pattern)} in output.`);
    }

    private async commandEchoRead(cmd: string, readTimeout: number) {
        let newData: string = await this.readUntilPattern(escapeRegex(cmd), readTimeout);

        console.debug('newData: ' + newData)

        // There can be echoed prompts that haven't been cleared before the cmd echo
        // this can later mess up the trailing prompt pattern detection. Clear this out.

        const lines = newData.split(cmd);
        if (lines.length == 2) {
            // lines[-1] should realistically just be the null string
            newData = `${cmd}${lines[lines.length - 1]}`;
        }

        return newData;
    }

    public async sendCommand(command: string, endPattern?: string): Promise<string> {
        if (!this.stream) {
            throw new Error("SSH not connected.");
        }

        this.stopIdleKick();

        const loopDelay = 0.025;
        const readTimeout = 10.0;

        const prompt = await this.findPrompt();
        if (!prompt) {
            this.startIdleKick();
            throw new Error("Unable to fetch cli prompt");
        }

        const searchPattern = endPattern
            ? new RegExp(endPattern)
            : new RegExp(escapeRegex(prompt));

        command = normalizeCmd(command);

        const startTime = Date.now();
        this.write(command);

        let newData = "";

        // Verify command echo
        const cmd = command.trim();
        if (cmd) {
            newData = await this.commandEchoRead(cmd, 10);
        }

        const maxChars = 2_000_000;
        let output = "";

        const pastReads: string[] = [];
        let firstLineProcessed = false;

        while (Date.now() - startTime < readTimeout * 1000) {
            if (newData) {
                output += newData;

                pastReads.push(newData);
                if (pastReads.length > 20) pastReads.shift();

                if (!firstLineProcessed) {
                    firstLineProcessed = true;
                    if (searchPattern.test(output)) break;
                } else {
                    if (output.length <= maxChars) {
                        if (searchPattern.test(output)) break;
                    } else {
                        const recentData = pastReads.join("");
                        if (searchPattern.test(recentData)) break;
                    }
                }
            }

            await sleep(loopDelay);
            newData = await this.readChannel();
        }

        if (!searchPattern.test(output)) {
            this.startIdleKick();
            throw new Error(
                `ReadTimeout: Pattern not detected: ${searchPattern} in output.`
            );
        }

        output = stripCommand(command, output);
        output = stripPrompt(prompt, output);

        this.startIdleKick();

        return output;
    }

    private startIdleKick() {
        this.stopIdleKick();

        this.idleKickTimer = setInterval(() => {
            if (!this.stream) return;

            // harmless terminal activity
            this.stream.write("\n");
        }, ManagementSession.TIME_KICK_INTERVAL_MS);
    }

    private stopIdleKick() {
        if (this.idleKickTimer) {
            clearInterval(this.idleKickTimer);
            this.idleKickTimer = null;
        }
    }

}