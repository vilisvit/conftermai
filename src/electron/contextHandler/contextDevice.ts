import {randomUUID} from "node:crypto";
import {DeviceProfile} from "./deviceProfile.js";
import {Context} from "./context.js";
import {RequestHandler} from "../requestHandler.js";

export class ContextDevice {
    private readonly id: string;
    private deviceProfile: DeviceProfile;
    private isConnected: boolean;
    private terminalBuffer: IBufferNamespace | null = null;
    private context: Context;

    public constructor(deviceProfile: DeviceProfile, context: Context) {
        this.id = randomUUID();
        this.deviceProfile = deviceProfile;
        this.isConnected = false;
        this.context = context;
    }

    public getId(): string {
        return this.id;
    }

    public getDeviceProfile(): DeviceProfile {
        return this.deviceProfile;
    }

    public setTerminalBuffer(terminalBuffer: IBufferNamespace | null) {
        this.terminalBuffer = terminalBuffer;
    }

    public getTerminalBuffer(): IBufferNamespace | null {
        return this.terminalBuffer;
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

    private handleNewData(data: string): void {
        if (this.context.getCurrentSelectedContextDevice() === this) {
            RequestHandler.getInstance().sendDataFromSelectedDevice(data);
        } else {
            this.terminalBuffer.append(data);
        }
    }
}
