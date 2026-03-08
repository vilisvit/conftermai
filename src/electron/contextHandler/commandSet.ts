import {randomUUID} from "node:crypto";
import {ContextHandler} from "./contextHandler.js";

export class CommandSetError extends Error {
}

export class CommandSet {
    private readonly id: string;
    private contextDeviceId: string;
    private text: string;
    private accepted: boolean;

    public constructor(contextDeviceId: string, text: string, accepted?: boolean, id?: string) {
        this.id = id ?? randomUUID();
        this.contextDeviceId = contextDeviceId;
        this.text = text;
        this.accepted = accepted ?? false;
    }

    public accept(): void {
        if (this.accepted) {
            throw new CommandSetError("Command set already accepted");
        }
        const currentContext = ContextHandler.getInstance().getCurrentContext();
        if (!currentContext) {
            throw new CommandSetError("Current context not found");
        }
        const device = currentContext.getContextDevices().find(contextDevice => contextDevice.getId() === this.contextDeviceId);
        if (!device) {
            throw new CommandSetError("This command set was offered for a device that does not exist yet");
        }

        device.sendData(this.text);

        this.accepted = true;
    }

    public toDto(): CommandsSetDto {
        return {
            id: this.id,
            contextDeviceId: this.contextDeviceId,
            text: this.text,
            isAccepted: this.accepted
        }
    }

    public getId() {
        return this.id;
    }

    public getContextDeviceId() {
        return this.contextDeviceId;
    }

    public getText() {
        return this.text;
    }

    public isAccepted() {
        return this.accepted;
    }
}