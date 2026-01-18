import {randomUUID} from "node:crypto";
import {Context} from "./context.js";

export class CommandSetError extends Error {
}

export class CommandSet {
    private readonly id: string;
    private contextDeviceId: string;
    private text: string;
    private isAccepted: boolean;
    private context: Context;

    public constructor(contextDeviceId: string, text: string, context: Context) {
        this.id = randomUUID();
        this.contextDeviceId = contextDeviceId;
        this.text = text;
        this.isAccepted = false;
        this.context = context;
    }

    public accept(): void {
        if (this.isAccepted) {
            throw new CommandSetError("Command set already accepted");
        }

        const device = this.context.getContextDevices().find(contextDevice => contextDevice.getId() === this.contextDeviceId);
        if (!device) {
            throw new CommandSetError("This command set was offered for a device that does not exist yet");
        }

        device.sendData(this.text);

        this.isAccepted = true;
    }

    public toDto(): CommandsSetDto {
        return {
            id: this.id,
            contextDeviceId: this.contextDeviceId,
            text: this.text,
            isAccepted: this.isAccepted
        }
    }

    public getId() {
        return this.id;
    }
}