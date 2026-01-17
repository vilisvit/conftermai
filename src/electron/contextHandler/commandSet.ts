import {ContextDevice} from "./contextDevice.js";
import {randomUUID} from "node:crypto";

export class CommandSetError extends Error {
}

export class CommandSet {
    private readonly id: string;
    private contextDevice: ContextDevice;
    private text: string;
    private isAccepted: boolean;

    public constructor(contextDevice: ContextDevice, text: string) {
        this.id = randomUUID();
        this.contextDevice = contextDevice;
        this.text = text;
        this.isAccepted = false;
    }

    public accept(): void {
        if (this.isAccepted) {
            throw new CommandSetError("Command set already accepted");
        }
        this.isAccepted = true;
    }

    public toDto(): CommandsSetDto {
        return {
            id: this.id,
            contextDeviceId: this.contextDevice.getId(),
            text: this.text,
            isAccepted: this.isAccepted
        }
    }
}