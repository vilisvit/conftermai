import {Context} from "./context.js";
import {DeviceProfile} from "./deviceProfile.js";
import {Chat} from "./chat.js";
import {ContextDevice} from "./contextDevice.js";
import {Solution} from "./solution.js";
import {LLMMessage} from "./chatMessage.js";
import {CommandSet} from "./commandSet.js";

// for now, I make everything with no persistence - later this would change

type AttachAndConnectResult = {
    contextDevice: ContextDevice;
    connectionResultPromise: Promise<SSHConnectResult>;
}

export class ContextHandlerError extends Error {
}

export class ContextHandler {
    private static instance: ContextHandler | null = null;

    private currentContextId: string | null = null;
    private deviceProfiles: Array<DeviceProfile>;
    private contextList: Array<Context>;
    private terminalSize: TerminalSize;

    private constructor() {
        this.deviceProfiles = [];
        this.contextList = [];
        this.terminalSize = {cols: 80, rows: 24};
    }

    public static getInstance(): ContextHandler {
        if (ContextHandler.instance === null) {
            ContextHandler.instance = new ContextHandler();
        }
        return ContextHandler.instance;
    }

    public getContextList(): Array<Context> {
        return this.contextList;
    }

    public openContext(contextId: string): Context {
        if (!this.contextList.some(context => context.getId() === contextId)) {
            throw new ContextHandlerError("Context not found");
        }

        const newCurrentContext = this.contextList.find(c => c.getId() === contextId);
        if (!newCurrentContext) {
            throw new ContextHandlerError(`Context with id ${contextId} not found`);
        }

        this.currentContextId = contextId;

        return newCurrentContext;
    }

    public closeCurrentContext(): void {
        this.currentContextId = null;
    }

    public createContext(contextName: string): Context {
        const context = new Context(contextName);
        this.contextList.push(context);
        this.currentContextId = context.getId();
        return context;
    }

    public deleteContext(contextId: string) {
        if (this.currentContextId === contextId) {
            this.closeCurrentContext();
        }
        this.contextList = this.contextList.filter(c => c.getId() !== contextId);
    }

    public selectDevice(contextDeviceId: string): ContextDevice {
        const context = this.getCurrentContext();
        if (!context) {
            throw new ContextHandlerError("Context not selected");
        }
        return context.selectDevice(contextDeviceId);
    }

    public getChat(): Chat {
        const context = this.getCurrentContext();
        if (!context) {
            throw new ContextHandlerError("Context not selected");
        }
        return context.getChat();
    }

    public selectLanguageModel(languageModel: LanguageModel) {
        const context = this.getCurrentContextOrThrow();
        context.getChat().setLanguageModel(languageModel);
    }

    public async sendMessage(message: string): Promise<LLMMessage> {
        const context = this.getCurrentContextOrThrow();
        return await context.getChat().sendMessage(message);
    }

    public getDeviceProfiles(): Array<DeviceProfile> {
        return this.deviceProfiles;
    }

    public getContextDevices(): Array<ContextDevice> {
        const context = this.getCurrentContextOrThrow();
        return context.getContextDevices();
    }

    public createDeviceFromDto(deviceProfileDto: DeviceProfileDto): ContextDevice {
        const context = this.getCurrentContextOrThrow();

        const deviceProfile = DeviceProfile.fromDto(deviceProfileDto);
        this.deviceProfiles.push(deviceProfile);

        return context.attachDevice(deviceProfile);
    }

    public async connectToContextDevice(contextDeviceId: string): Promise<SSHConnectResult> {
        const context = this.getCurrentContextOrThrow();

        const device = context.getContextDevices().find(device => device.getId() === contextDeviceId);
        if (!device) {
            throw new ContextHandlerError("Device not found");
        }

        return device.connect();
    }

    public async disconnectFromContextDevice(contextDeviceId: string) {
        const context = this.getCurrentContextOrThrow();

        const device = context.getContextDevices().find(device => device.getId() === contextDeviceId);
        if (!device) {
            throw new ContextHandlerError("Device not found");
        }

        await device.disconnect();
    }

    // returns list of newly attached devices
    public attachDevices(deviceProfileIds: Array<string>) {
        const context = this.getCurrentContextOrThrow();
        const devices: Array<ContextDevice> = [];

        for (const deviceProfileId of deviceProfileIds) {
            const deviceProfile = this.deviceProfiles.find(deviceProfile => deviceProfile.getId() === deviceProfileId);
            if (!deviceProfile) {
                throw new ContextHandlerError("Device profile not found");
            }
            const contextDevice = context.attachDevice(deviceProfile);
            devices.push(contextDevice);
        }

        return devices;
    }

    public attachDevicesAndConnect(deviceProfileIds: Array<string>): Array<AttachAndConnectResult> {
        const context = this.getCurrentContextOrThrow();
        const result: Array<AttachAndConnectResult> = []

        for (const deviceProfileId of deviceProfileIds) {
            const deviceProfile = this.deviceProfiles.find(deviceProfile => deviceProfile.getId() === deviceProfileId);
            if (!deviceProfile) {
                throw new ContextHandlerError("Device profile not found");
            }
            const contextDevice = context.attachDevice(deviceProfile);
            const perDeviceResult: AttachAndConnectResult = {
                contextDevice,
                connectionResultPromise: contextDevice.connect()
            }
            result.push(perDeviceResult);
        }
        return result;
    }

    public detachDevice(contextDeviceId: string) {
        const context = this.getCurrentContextOrThrow();
        context.detachDevice(contextDeviceId);
    }

    public detachAndDeleteDevice(contextDeviceId: string) {
        const context = this.getCurrentContextOrThrow();
        const deviceProfile = context.getContextDevices().find(deviceProfile => deviceProfile.getId() === contextDeviceId)?.getDeviceProfile();
        if (!deviceProfile) {
            throw new ContextHandlerError("Device not found");
        }
        context.detachDevice(contextDeviceId);
        this.deleteDeviceProfile(deviceProfile.getId());
    }

    public deleteDeviceProfile(deviceProfileId: string) {
        this.deviceProfiles = this.deviceProfiles.filter(deviceProfile => deviceProfile.getId() !== deviceProfileId);
    }

    public getSolution(chatMessageId: string): Solution {
        const context = this.getCurrentContextOrThrow();
        const message = context.getChat().getMessageById(chatMessageId);
        if (message instanceof LLMMessage) {
            return message.getSolution();
        }
        throw new ContextHandlerError("Trying to get solution from user message");
    }

    public acceptCommandSet(chatMessageId: string, commandSetId: string): CommandSet {
        const commandSet = this.getSolution(chatMessageId).getCommandSet(commandSetId);
        commandSet.accept();
        return commandSet;
    }

    public sendDataToTerminal(data: string) {
        const context = this.getCurrentContextOrThrow();

        const device = context.getCurrentSelectedContextDevice();

        if (!device) {
            throw new ContextHandlerError("No active device");
        }

        device.sendData(data);
    }

    public getCurrentContext(): Context | null {
        if (!this.currentContextId) {
            return null;
        }

        const ctx = this.contextList.find(c => c.getId() === this.currentContextId);
        if (!ctx) {
            throw new ContextHandlerError("Current context id is invalid");
        }

        return ctx;
    }

    private getCurrentContextOrThrow(): Context {
        const context = this.getCurrentContext();
        if (!context) {
            throw new ContextHandlerError("Context not selected");
        }
        return context;
    }

    public getTerminalSize(): TerminalSize {
        return this.terminalSize;
    }

    public setTerminalSize(terminalSize: TerminalSize) {
        this.terminalSize = terminalSize;
        const context = this.getCurrentContextOrThrow();
        const device = context.getCurrentSelectedContextDevice();
        if (device) {
            device.handleTerminalResize(terminalSize);
        }
        // else not an error because proper resize handling is not required then
    }

    public async fetchContextDeviceConfig(contextDeviceId: string): Promise<string> {
        const context = this.getCurrentContextOrThrow();
        if (!context) {
            throw new ContextHandlerError("Context not selected");
        }

        const device = context.getContextDevices().find(device => device.getId() === contextDeviceId);
        if (!device) {
            throw new ContextHandlerError("Device not found");
        }

        return device.fetchConfig();
    }
}
