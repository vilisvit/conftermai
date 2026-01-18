import {randomUUID} from "node:crypto";

export class DeviceProfile {
    private readonly id: string;
    private name: string;
    private vendor: DeviceVendor;
    private connectionConfig: ConnectionConfig;

    public constructor(name: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) {
        this.id = randomUUID();
        this.name = name;
        this.vendor = vendor;
        this.connectionConfig = connectionConfig;
    }

    public static fromDto(deviceProfileDto: DeviceProfileDto) {
        return new DeviceProfile(deviceProfileDto.name, deviceProfileDto.vendor, deviceProfileDto.connectionConfig);
    }

    public getId(): string {
        return this.id;
    }

    public toDto(): DeviceProfileDto {
        return {
            id: this.id,
            name: this.name,
            vendor: this.vendor,
            connectionConfig: this.connectionConfig,
        }
    }

    public getConnectionConfig() {
        return this.connectionConfig;
    }

    public getVendor() {
        return this.vendor;
    }
}
