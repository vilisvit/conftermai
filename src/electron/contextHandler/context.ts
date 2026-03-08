import {randomUUID} from "node:crypto";
import {Chat} from "./chat.js";
import {ContextDevice} from "./contextDevice.js";
import {ContextHandlerError} from "./contextHandler.js";
import {DeviceProfile} from "./deviceProfile.js";
import {RequestHandler} from "../requestHandler.js";

export class ContextError extends Error {
}

export class Context {
    private readonly id: string;
    private name: string;
    private aiOverview: string;
    private contextDevices: Array<ContextDevice>;
    private selectedContextDeviceId: string | null;
    private readonly chat: Chat;

    public constructor(name: string);
    public constructor(name: string, id: string, aiOverview: string, chat: Chat, selectedContextDeviceId: string | null);

    public constructor(name: string, id?: string, aiOverview?: string, chat?: Chat, selectedContextDeviceId?: string | null) {
        this.id = id ?? randomUUID();
        this.name = name;
        this.aiOverview = aiOverview ?? "";
        this.contextDevices = [];
        this.chat = chat ?? new Chat();
        this.selectedContextDeviceId = selectedContextDeviceId ?? null;
    }

    public getId(): string {
        return this.id;
    }

    public getChat(): Chat {
        return this.chat;
    }

    public setContextDevices(contextDevices: Array<ContextDevice>): void {
        this.contextDevices = contextDevices;
    }

    public getCurrentSelectedContextDevice(): ContextDevice | null {
        if (!this.selectedContextDeviceId) {
            return null;
        }

        const device = this.contextDevices.find(d => d.getId() === this.selectedContextDeviceId);
        if (!device) {
            throw new ContextHandlerError("Currently selected device id is invalid");
        }

        return device;
    }

    public rename(newName: string) {
        this.name = newName;
    }

    public setAiOverview(aiOverview: string) {
        this.aiOverview = aiOverview;
    }

    public selectDevice(contextDeviceId: string): ContextDevice {
        const newDevice = this.contextDevices.find(contextDevice => contextDeviceId === contextDevice.getId());
        if (!newDevice) {
            throw new ContextError("ProjectDevice not found");
        }
        this.selectedContextDeviceId = contextDeviceId;
        RequestHandler.getInstance().sendDataFromSelectedDevice(newDevice.getLog());
        return newDevice;
    }

    public getOverviewDto(): ContextOverviewDto {
        return {
            id: this.id,
            name: this.name,
            aiOverview: this.aiOverview,
            attachedDeviceCount: this.contextDevices.length,
        }
    }

    public getContextDevices() {
        return this.contextDevices;
    }

    public attachDevice(deviceProfile: DeviceProfile): ContextDevice {
        if (this.contextDevices.some(contextDevice => contextDevice.getDeviceProfile().getId() === deviceProfile.getId())) {
            throw new ContextError("ProjectDevice already attached");
        }
        const device = new ContextDevice(deviceProfile, this);
        this.contextDevices.push(device);
        return device;
    }

    public detachDevice(contextDeviceId: string) {
        const device = this.contextDevices.find(d => d.getId() === contextDeviceId);
        if (!device) {
            throw new ContextError("ProjectDevice not found");
        }
        device.disconnect();
        this.contextDevices = this.contextDevices.filter(d => d.getId() !== contextDeviceId);

        const lastDevice = this.contextDevices.at(this.contextDevices.length - 1)
        if (!lastDevice) {
            this.selectedContextDeviceId = null;
        } else {
            this.selectedContextDeviceId = lastDevice.getId();
        }
    }

    public getSelectedContextDeviceId() {
        return this.selectedContextDeviceId;
    }

    public getName() {
        return this.name;
    }

    public getAiOverview() {
        return this.aiOverview;
    }
}