import {randomUUID} from "node:crypto";
import {DeviceProfile} from "./deviceProfile.js";

export class ContextDevice {
    private readonly id: string;
    private deviceProfile: DeviceProfile;
    private isConnected: boolean;
    private terminalBuffer?: IBufferNamespace;

    public constructor(deviceProfile: DeviceProfile) {
        this.id = randomUUID();
        this.deviceProfile = deviceProfile;
        this.isConnected = false;
    }

    public getId(): string {
        return this.id;
    }

    public toDto(): ContextDeviceDto {
        return {
            id: this.id,
            device: this.deviceProfile.toDto(),
            isConnected: this.isConnected,
        }
    }
}
