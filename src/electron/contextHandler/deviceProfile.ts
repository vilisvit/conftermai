import {randomUUID} from "node:crypto";

export class DeviceProfile {
    private readonly id: string;
    private name: string;
    private vendor: DeviceVendor;
    private connectionConfig: ConnectionConfig;

    public constructor(name: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig, id?: string) {
        this.id = id ?? randomUUID();
        this.name = name;
        this.vendor = vendor;
        this.connectionConfig = connectionConfig;
    }

    public getId(): string {
        return this.id;
    }

    public toDto(): DeviceProfileDto {
        return {
            id: this.id,
            name: this.name,
            vendor: this.vendor,
            connectionConfig: {
                host: this.connectionConfig.host,
                port: this.connectionConfig.port,
                username: this.connectionConfig.username,
                allowLegacyAlgorithms: this.connectionConfig.allowLegacyAlgorithms
            },
        }
    }

    public getConnectionConfig() {
        return this.connectionConfig;
    }

    public getVendor() {
        return this.vendor;
    }

    public getName() {
        return this.name;
    }
}
