import {Context} from "./context.js";
import {DeviceProfile} from "./deviceProfile.js";
import {Chat} from "./chat.js";
import {ContextDevice} from "./contextDevice.js";
import {Solution} from "./solution.js";
import {LLMMessage} from "./chatMessage.js";
import {CommandSet} from "./commandSet.js";
import {persistenceService} from "../services/persistence/persistenceService.js";
import {llmService} from "../services/llm/llmService.js";

type AttachAndConnectResult = {
    contextDevice: ContextDevice;
    connectionResultPromise: Promise<SSHConnectResult>;
}

export class ContextHandlerError extends Error {
}

export class ContextHandler {
    private static instance: ContextHandler | null = null;

    private currentContext: Context | null = null;
    private deviceProfiles: Array<DeviceProfile>;
    private contextOverviewList: Array<ContextOverviewDto>;
    private readonly terminalSize: TerminalSize;

    private constructor(deviceProfiles: Array<DeviceProfile>, contextOverviewList: Array<ContextOverviewDto>) {
        this.deviceProfiles = deviceProfiles;
        this.contextOverviewList = contextOverviewList;
        this.terminalSize = {cols: 80, rows: 24};
    }

    public static getInstance(): ContextHandler {
        if (ContextHandler.instance === null) {
            const deviceProfiles = persistenceService.loadDeviceProfiles();
            const contextList = persistenceService.loadContextOverviews();
            ContextHandler.instance = new ContextHandler(deviceProfiles, contextList);
        }
        return ContextHandler.instance;
    }

    public getContextOverviewList(): Array<ContextOverviewDto> {
        return this.contextOverviewList;
    }

    public openContext(contextId: string): Context {
        const context = persistenceService.loadContext(contextId, this.deviceProfiles);

        const availableModels = llmService.getAvailableModels();
        const selectedLanguageModel = context.getChat().getSelectedLanguageModel();
        if (selectedLanguageModel && !availableModels.includes(selectedLanguageModel)) {
            context.getChat().setLanguageModel(availableModels.at(0) ?? null);
        }

        if (!context) {
            throw new ContextHandlerError("Context not found");
        }

        this.syncOverviewFromContext(context);
        this.currentContext = context;

        return context;
    }

    public closeCurrentContext(): void {
        if (this.currentContext) {
            this.syncOverviewFromContext(this.currentContext);
        }
        this.currentContext = null;
    }

    public createContext(contextName: string): Context {
        const context = new Context(contextName);
        this.contextOverviewList.push(context.getOverviewDto());
        persistenceService.saveContextMeta(context);
        this.currentContext = context;
        return context;
    }

    public renameContext(contextId: string, newName: string): ContextOverviewDto {
        if (this.currentContext?.getId() === contextId) {
            this.currentContext.rename(newName)
        }

        let resultContextOverview;

        this.contextOverviewList.map(contextOverview => {
            if (contextOverview.id === contextId) {
                contextOverview.name = newName;
                resultContextOverview = contextOverview;
            }
            return contextOverview;
        });

        if (!resultContextOverview) {
            throw new ContextHandlerError(`Context with id ${contextId} not found`);
        }

        persistenceService.renameContext(contextId, newName);
        return resultContextOverview;
    }

    public deleteContext(contextId: string) {
        if (this.currentContext?.getId() === contextId) {
            this.closeCurrentContext();
        }
        this.contextOverviewList = this.contextOverviewList.filter(c => c.id !== contextId);
        persistenceService.deleteContext(contextId)
    }

    public selectDevice(contextDeviceId: string): void {
        const context = this.getCurrentContext();
        if (!context) {
            throw new ContextHandlerError("Context not selected");
        }
        context.selectDevice(contextDeviceId);
        this.syncOverviewFromContext(context);
        persistenceService.saveContextMeta(context);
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
        persistenceService.saveContextMeta(context);
    }

    public async sendMessage(message: string): Promise<LLMMessage> {
        const context = this.getCurrentContextOrThrow();
        const result = await context.getChat().sendMessage(message);
        persistenceService.saveChatHistory(context);
        return result;
    }

    public getActiveDeviceProfiles(): Array<DeviceProfile> {
        return this.deviceProfiles.filter(deviceProfile => !deviceProfile.isDeleted());
    }

    public getContextDevices(): Array<ContextDevice> {
        const context = this.getCurrentContextOrThrow();
        return context.getContextDevices();
    }

    public createDeviceProfile(name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig): DeviceProfile {
        const deviceProfile = new DeviceProfile(name, descriptionForAi, vendor, connectionConfig, false);
        this.deviceProfiles.push(deviceProfile);
        persistenceService.saveDeviceProfile(deviceProfile);
        return deviceProfile;
    }

    public editDeviceProfile(deviceProfileId: string, name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig): DeviceProfile {
        const deviceProfile = this.getActiveDeviceProfiles().find(profile => profile.getId() === deviceProfileId);
        if (!deviceProfile) {
            throw new ContextHandlerError("Device profile not found");
        }
        deviceProfile.setName(name);
        deviceProfile.setDescription(descriptionForAi);
        deviceProfile.setVendor(vendor);
        deviceProfile.setConnectionConfig(connectionConfig);

        persistenceService.saveDeviceProfile(deviceProfile);
        return deviceProfile;
    }

    public async connectToContextDevice(contextDeviceId: string): Promise<SSHConnectResult> {
        const context = this.getCurrentContextOrThrow();

        const device = context.getContextDevices().find(device => device.getId() === contextDeviceId);
        if (!device) {
            throw new ContextHandlerError(`ProjectDevice with id ${contextDeviceId} not found`);
        }

        return device.connect();
    }

    public async disconnectFromContextDevice(contextDeviceId: string) {
        const context = this.getCurrentContextOrThrow();

        const device = context.getContextDevices().find(device => device.getId() === contextDeviceId);
        if (!device) {
            throw new ContextHandlerError("ProjectDevice not found");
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
                throw new ContextHandlerError("ProjectDevice profile not found");
            }
            const contextDevice = context.attachDevice(deviceProfile);
            devices.push(contextDevice);

            persistenceService.saveNewContextDevices(context, contextDevice);
        }

        this.syncOverviewFromContext(context);
        persistenceService.saveContextMeta(context);

        return devices;
    }

    public attachDevicesAndConnect(deviceProfileIds: Array<string>): Array<AttachAndConnectResult> {
        const context = this.getCurrentContextOrThrow();
        const result: Array<AttachAndConnectResult> = []

        for (const deviceProfileId of deviceProfileIds) {
            const deviceProfile = this.deviceProfiles.find(deviceProfile => deviceProfile.getId() === deviceProfileId);
            if (!deviceProfile) {
                throw new ContextHandlerError("ProjectDevice profile not found");
            }
            const contextDevice = context.attachDevice(deviceProfile);
            const perDeviceResult: AttachAndConnectResult = {
                contextDevice,
                connectionResultPromise: contextDevice.connect()
            }
            persistenceService.saveNewContextDevices(context, contextDevice);
            result.push(perDeviceResult);
        }

        this.syncOverviewFromContext(context);
        persistenceService.saveContextMeta(context);

        return result;
    }

    public detachDevice(contextDeviceId: string) {
        const context = this.getCurrentContextOrThrow();
        context.detachDevice(contextDeviceId);
        this.syncOverviewFromContext(context);
        persistenceService.deleteContextDevice(contextDeviceId);
        persistenceService.saveContextMeta(context);
    }

    public detachAndSoftDeleteDevice(contextDeviceId: string) {
        const context = this.getCurrentContextOrThrow();
        const deviceProfile = context.getContextDevices().find(deviceProfile => deviceProfile.getId() === contextDeviceId)?.getDeviceProfile();
        if (!deviceProfile) {
            throw new ContextHandlerError("ProjectDevice not found");
        }
        context.detachDevice(contextDeviceId);
        this.syncOverviewFromContext(context);
        persistenceService.deleteContextDevice(contextDeviceId);
        persistenceService.saveContextMeta(context);
        this.softDeleteDeviceProfile(deviceProfile.getId());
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
        if (this.currentContext == null) {
            throw new ContextHandlerError("Cannot accept commandSet");
        }
        persistenceService.acceptCommandSet(commandSet.getId());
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

    public getSelectedDeviceLog(): string {
        const context = this.getCurrentContextOrThrow();
        const device = context.getCurrentSelectedContextDevice();
        return device?.getTerminalLog() ?? "";
    }

    public getCurrentContext(): Context | null {
        return this.currentContext;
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

    public async fetchContextDeviceConfig(contextDeviceId: string): Promise<string> {
        const context = this.getCurrentContextOrThrow();
        if (!context) {
            throw new ContextHandlerError("Context not selected");
        }

        const device = context.getContextDevices().find(device => device.getId() === contextDeviceId);
        if (!device) {
            throw new ContextHandlerError("ProjectDevice not found");
        }

        return device.fetchConfig();
    }

    public setAiOverviewForCurrentContext(aiOverview: string) {
        const context = this.getCurrentContextOrThrow();
        context.setAiOverview(aiOverview);
        const contextOverview = this.contextOverviewList.find(c => c.id === context.getId());
        if (contextOverview) {
            contextOverview.aiOverview = aiOverview;
        }
        persistenceService.saveContextMeta(context);
        console.debug("sending updated contexts overviews");
    }

    public saveApiKey(modelProvider: ModelProvider, key: string) {
        llmService.saveApiKey(modelProvider, key);
        const context = this.getCurrentContext();
        if (context) {
            const selectedLanguageModel = context.getChat().getSelectedLanguageModel();
            if (selectedLanguageModel !== null && !llmService.getAvailableModels().includes(selectedLanguageModel)) {
                context.getChat().setLanguageModel(llmService.getAvailableModels()[0] || null);
            }
        }
    }

    public softDeleteDeviceProfile(deviceProfileId: string) {
        const deviceProfile = this.deviceProfiles.find(deviceProfile => deviceProfile.getId() === deviceProfileId);
        if (!deviceProfile) {
            throw new ContextHandlerError("Device profile not found");
        }
        if (deviceProfile.isDeleted()) {
            throw new ContextHandlerError("Device profile already deleted");
        }
        deviceProfile.setDeleted(true);
        persistenceService.softDeleteDeviceProfile(deviceProfileId);
    }

    public getAvailableModels() {
        return llmService.getAvailableModels();
    }

    public getApiKeysProviders() {
        return llmService.getApiKeysProviders();
    }

    private syncOverviewFromContext(context: Context): void {
        const overview = context.getOverviewDto();
        const index = this.contextOverviewList.findIndex(c => c.id === overview.id);
        if (index === -1) {
            this.contextOverviewList.push(overview);
            return;
        }
        this.contextOverviewList[index] = overview;
    }
}
