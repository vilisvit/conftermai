import {randomUUID} from "node:crypto";
import xtermHeadless from '@xterm/headless';
import {DeviceProfile} from "./deviceProfile.js";
import {Context} from "./context.js";
import {RequestHandler} from "../requestHandler.js";
import {ManagementSession, SSHSession} from "../services/ssh/sshService.js";
import {dialog} from "electron";
import {ContextHandler} from "./contextHandler.js";
import {persistenceService} from "../services/persistence/persistenceService.js";

export class ContextDeviceError extends Error {
}

export class ContextDevice {
    private readonly id: string;
    private readonly deviceProfile: DeviceProfile;
    private isConnected: boolean;
    private log: string;
    private readonly context: Context;

    private mainSession: SSHSession | null = null;
    private managementSession: ManagementSession | null = null;

    public constructor(deviceProfile: DeviceProfile, context: Context);
    public constructor(deviceProfile: DeviceProfile, context: Context, id: string, log: string);

    public constructor(deviceProfile: DeviceProfile, context: Context, id?: string, log?: string) {
        this.id = id ?? randomUUID();
        this.deviceProfile = deviceProfile;
        this.isConnected = false;
        this.log = log ?? "";
        this.context = context;
    }

    public getId(): string {
        return this.id;
    }

    /*
    Rendered with xterm.js raw log. Represents what you actually see in terminal.
     */
    public async getLogRendered(): Promise<string> {
        // const startedAt = performance.now();

        const {Terminal} = xtermHeadless;
        const term = new Terminal({
            cols: ContextHandler.getInstance().getTerminalSize().cols,
            rows: ContextHandler.getInstance().getTerminalSize().rows,
            scrollback: 1000,
            allowProposedApi: true,
        });

        await new Promise<void>((resolve) => {
            term.write(this.log, () => resolve());
        });

        const buffer = term.buffer.active;
        const lines: string[] = [];

        for (let i = 0; i < buffer.length; i++) {
            const line = buffer.getLine(i);
            if (!line) {
                continue;
            }
            lines.push(line.translateToString(true));
        }

        term.dispose();

        // const finishedAt = performance.now();
        // console.log(`getLogRendered() executed in ${(finishedAt - startedAt).toFixed(2)} ms`);

        return lines.join("\n").trimEnd();
    }

    public getDeviceProfile(): DeviceProfile {
        return this.deviceProfile;
    }

    public toDto(): ContextDeviceDto {
        return {
            id: this.id,
            deviceProfile: this.deviceProfile.toDto(),
            isConnected: this.isConnected,
        }
    }

    public async disconnect() {
        // well maybe we should just ignore it and not throw an error but nevermind (for now)
        if (!this.isConnected) {
            return;
        }

        this.managementSession?.disconnect();
        this.managementSession = null;

        this.mainSession?.disconnect();
        this.mainSession = null;

        this.isConnected = false;

        const disconnectedMessage = "\r\n\n[Disconnected]\n\n\r";
        this.log += disconnectedMessage;
        RequestHandler.getInstance().sendDataFromSelectedDevice(disconnectedMessage);

        RequestHandler.getInstance().notifyDeviceDisconnected(this.id);
    }

    public async connect(): Promise<SSHConnectResult> {
        if (this.isConnected) {
            throw new ContextDeviceError("ProjectDevice already connected");
        }

        this.mainSession = new SSHSession();
        this.managementSession = new ManagementSession();

        this.mainSession.setOnDataCallback((chunk: string) => this.handleNewData(chunk));

        this.mainSession.setOnCloseCallback(() => this.disconnect());
        this.managementSession.setOnCloseCallback(() => this.disconnect());

        this.mainSession.setOnErrorCallback((err: Error) => RequestHandler.getInstance().sendError(err));
        this.managementSession.setOnErrorCallback((err: Error) => RequestHandler.getInstance().sendError(err));

        const connectPayload: ConnectPayload = {
            cfg: this.deviceProfile.getConnectionConfig(),
            terminalSize: ContextHandler.getInstance().getTerminalSize()
        }

        try {
            await this.mainSession.connect(connectPayload);
            console.log('Main session established');
            this.isConnected = true;
            try {
                await this.managementSession.connect(connectPayload);
                if (this.deviceProfile.getVendor() === "juniper") {
                    await this.managementSession.sendCommand("cli", "(?:^|\\n)(?:\\{[^\\n]+\\}\\n)?[^\\n]*[>#] ?$");
                }
                console.log('Management session established');
                return {success: true};
            } catch {
                const choice = dialog.showMessageBoxSync({
                    type: 'warning',
                    title: 'SSH Session Limit',
                    message: 'This app requires two parallel SSH sessions.\n\nIt looks like a device only allows one session or other users are connected.\n\nDo you want to continue with a single session? (Some features might be unavailable.)',
                    buttons: ['Yes', 'No'],
                    defaultId: 1,
                    cancelId: 1,
                });

                if (choice === 0) {
                    return {success: true};
                } else {
                    await this.mainSession?.disconnect();
                    this.isConnected = false;
                    return {success: false, error: "User declined to continue with a single SSH session"};
                }
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            return {success: false, error: errorMessage};
        }
    }

    public async fetchConfig(): Promise<string> {
        if (!this.managementSession) {
            throw new ContextDeviceError("No management sessions found");
        }

        try {
            switch (this.deviceProfile.getVendor()) {
                case "cisco": {
                    await this.managementSession.sendCommand("terminal length 0");
                    return await this.managementSession.sendCommand("show running-config");
                }
                case "juniper": {
                    return await this.managementSession.sendCommand(
                        "show configuration | display set | no-more"
                    );
                }
                case "mikrotik": {
                    return await this.managementSession.sendCommand("/export");
                }
            }
        } catch (err) {
            return `Unable to fetch device config. - ${err}`;
        }
    }

    public sendData(data: string) {
        this.mainSession?.write(data);
    }

    public getTerminalLog() {
        return this.log;
    }

    private handleNewData(data: string): void {
        this.log += data;
        persistenceService.saveDeviceLog(this.id, this.log);
        if (this.context.getCurrentSelectedContextDevice() === this) {
            RequestHandler.getInstance().sendDataFromSelectedDevice(data);
        }
    }
}
