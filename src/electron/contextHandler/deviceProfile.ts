import {randomUUID} from "node:crypto";

export class DeviceProfile {
    private readonly id: string;
    private name: string;
    private descriptionForAi: string;
    private vendor: DeviceVendor;
    private connectionConfig: ConnectionConfig;
    private deleted: boolean;

    public constructor(name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig, deleted: boolean, id?: string) {
        this.id = id ?? randomUUID();
        this.name = name;
        this.descriptionForAi = descriptionForAi;
        this.vendor = vendor;
        this.deleted = deleted;
        this.connectionConfig = connectionConfig;
    }

    public getId(): string {
        return this.id;
    }

    public toDto(): DeviceProfileDto {
        return {
            id: this.id,
            name: this.name,
            descriptionForAi: this.descriptionForAi,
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

    public getDescription() {
        return this.descriptionForAi;
    }

    public setName(name: string) {
        this.name = name;
    }

    public setDescription(description: string) {
        this.descriptionForAi = description;
    }

    public setVendor(vendor: DeviceVendor) {
        this.vendor = vendor;
    }

    public setConnectionConfig(connectionConfig: ConnectionConfig) {
        this.connectionConfig = connectionConfig;
    }

    public isDeleted() {
        return this.deleted;
    }

    public setDeleted(deleted: boolean) {
        this.deleted = deleted;
    }
}
