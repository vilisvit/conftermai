import {randomUUID} from "node:crypto";
import {DeviceProfile} from "./deviceProfile.js";
import {Context} from "./context.js";
import {RequestHandler} from "../requestHandler.js";

export class ContextDevice {
    private readonly id: string;
    private deviceProfile: DeviceProfile;
    private isConnected: boolean;
    private log: string;
    private context: Context;

    public constructor(deviceProfile: DeviceProfile, context: Context) {
        this.id = randomUUID();
        this.deviceProfile = deviceProfile;
        this.isConnected = false;
        this.log = "Connected";
        this.context = context;
    }

    public getId(): string {
        return this.id;
    }

    public getLog(): string {
        return this.log;
    }

    public getDeviceProfile(): DeviceProfile {
        return this.deviceProfile;
    }

    public toDto(): ContextDeviceDto {
        return {
            id: this.id,
            device: this.deviceProfile.toDto(),
            isConnected: this.isConnected,
        }
    }

    public async connect(terminalSize: TerminalSize): Promise<SSHConnectResult> {
        // TODO connecting with SSH using sshService probably
    }

    public sendData(command: string) {
        // TODO
    }

    public handleTerminalResize(newTerminalSize: TerminalSize) {
        // TODO
    }

    private handleNewData(data: string): void {
        this.log += data;
        if (this.context.getCurrentSelectedContextDevice() === this) {
            RequestHandler.getInstance().sendDataFromSelectedDevice(data);
        }
    }
}
