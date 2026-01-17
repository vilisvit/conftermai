import {randomUUID} from "node:crypto";
import {Chat} from "./chat.js";
import {ContextDevice} from "./contextDevice.js";


export class Context {
    private id: string;
    private name: string;
    private aiOverview: string;
    private contextDevices: Array<ContextDevice>;
    private chat: Chat;

    public constructor(name: string) {
        this.id = randomUUID();
        this.name = name;
        this.aiOverview = "";
        this.contextDevices = [];
        this.chat = new Chat();
    }

    public rename(newName: string) {
        this.name = newName;
    }

    public getOverviewDto(): ContextOverview {
        return {
            id: this.id,
            name: this.name,
            aiOverview: this.aiOverview,
            attachedDeviceCount: this.contextDevices.length,
        }
    }
}