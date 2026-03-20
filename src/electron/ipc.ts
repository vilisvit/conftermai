import {BrowserWindow, dialog, ipcMain} from "electron";
import {ContextHandler} from "./contextHandler/contextHandler.js";
import {RequestHandler} from "./requestHandler.js";

const contextHandler = ContextHandler.getInstance();

export function registerIPC(mainWindow: BrowserWindow) {
    ipcMain.handle("getContextList", async () => {
        return contextHandler.getContextOverviewList();
    });

    ipcMain.handle("openContext", async (_, args: {
        contextId: string
    }) => {
        return contextHandler.openContext(args.contextId).getOverviewDto();
    });

    ipcMain.handle("createContext", async (_, args: {
        contextName: string
    }) => {
        return contextHandler.createContext(args.contextName).getOverviewDto();
    });

    ipcMain.on("closeCurrentContext", async () => {
        return contextHandler.closeCurrentContext();
    });

    ipcMain.handle("renameContext", async (_, args: {
        contextId: string,
        newName: string
    }) => {
        return contextHandler.renameContext(args.contextId, args.newName);
    });

    ipcMain.handle("deleteContext", async (_, args: {
        contextId: string
    }) => {
        return contextHandler.deleteContext(args.contextId);
    });

    ipcMain.on("selectDevice", async (_, args: {
        contextDeviceId: string
    }) => {
        contextHandler.selectDevice(args.contextDeviceId);
    });

    ipcMain.handle("loadChat", async () => {
        return contextHandler.getChat().toDto();
    });

    ipcMain.on("selectLanguageModel", async (_, args: {
        languageModel: LanguageModel
    }) => {
        contextHandler.selectLanguageModel(args.languageModel);
    });

    ipcMain.handle("sendMessage", async (_, args: {
        message: string
    }) => {
        const msg = await contextHandler.sendMessage(args.message);
        return msg.toDto();
    });

    ipcMain.handle("getDeviceProfilesList", async () => {
        return contextHandler.getActiveDeviceProfiles().map(profile => profile.toDto());
    });

    ipcMain.handle("getContextDevicesList", async () => {
        return contextHandler.getContextDevices().map(contextDevice => contextDevice.toDto());
    });

    ipcMain.handle("createDeviceProfile", async (_, args: {
        name: string,
        descriptionForAi: string,
        vendor: DeviceVendor,
        connectionConfig: ConnectionConfig
    }) => {
        return contextHandler.createDeviceProfile(args.name, args.descriptionForAi, args.vendor, args.connectionConfig).toDto();
    });

    ipcMain.handle("editDeviceProfile", async (_, args: {
        deviceProfileId: string,
        name: string,
        descriptionForAi: string,
        vendor: DeviceVendor,
        connectionConfig: ConnectionConfig
    }) => {
        return contextHandler.editDeviceProfile(args.deviceProfileId, args.name, args.descriptionForAi, args.vendor, args.connectionConfig).toDto();
    });

    ipcMain.on("connectToContextDevice", async (evt, args: {
        contextDeviceId: string
    }) => {
        const contents = evt.sender;

        contents.once("destroyed", () => {
            contextHandler.disconnectFromContextDevice(args.contextDeviceId);
        });

        contextHandler.connectToContextDevice(args.contextDeviceId).then((connectionResult) => {
            RequestHandler.getInstance().sendDeviceConnectionResult(args.contextDeviceId, connectionResult);
        }).catch(e => {
            RequestHandler.getInstance().sendError(e);
        });
    });

    ipcMain.on("disconnectFromDevice", async (_, args: {
        contextDeviceId: string
    }) => {
        return contextHandler.disconnectFromContextDevice(args.contextDeviceId);
    });

    ipcMain.handle("attachDevices", async (_, args: {
        deviceProfileIdList: Array<string>
    }): Promise<Array<ContextDeviceDto>> => {
        return contextHandler.attachDevices(args.deviceProfileIdList).map(contextDevice => contextDevice.toDto());
    });

    ipcMain.handle("attachAndConnectDevices", async (_, args: {
        deviceProfileIdList: Array<string>,
    }): Promise<Array<ContextDeviceDto>> => {
        const results = contextHandler.attachDevicesAndConnect(args.deviceProfileIdList);
        const deviceDtos: Array<ContextDeviceDto> = []
        for (const result of results) {
            deviceDtos.push(result.contextDevice.toDto());
            result.connectionResultPromise.then((connectionResult) => {
                RequestHandler.getInstance().sendDeviceConnectionResult(result.contextDevice.getId(), connectionResult);
            }).catch(e => {
                RequestHandler.getInstance().sendError(e);
            })
        }

        return deviceDtos;
    });

    ipcMain.on("detachDevice", async (_, args: {
        contextDeviceId: string
    }) => {
        return contextHandler.detachDevice(args.contextDeviceId);
    });

    ipcMain.on("softDeleteDeviceProfile", async (_, args: {
        deviceProfileId: string
    }) => {
        return contextHandler.softDeleteDeviceProfile(args.deviceProfileId);
    });

    ipcMain.on("detachAndSoftDeleteDevice", async (_, args: {
        contextDeviceId: string
    }) => {
        return contextHandler.detachAndSoftDeleteDevice(args.contextDeviceId);
    });

    ipcMain.handle("getSolution", async (_, args: {
        chatMessageId: string
    }) => {
        return contextHandler.getSolution(args.chatMessageId).toDto();
    });

    ipcMain.handle("acceptCommandSet", async (_, args: {
        chatMessageId: string, commandSetId: string
    }) => {
        console.log(`accepting commandSet with chatMessageId=${args.chatMessageId} commandSetId=${args.commandSetId}`);
        return contextHandler.acceptCommandSet(args.chatMessageId, args.commandSetId).toDto();
    });

    ipcMain.on("sendDataToTerminal", async (_, args: {
        data: string
    }) => {
        contextHandler.sendDataToTerminal(args.data);
    });

    ipcMain.handle("getSelectedDeviceLog", async () => {
        return contextHandler.getSelectedDeviceLog();
    });

    ipcMain.handle("setApiKey", async (_, args: {
        modelProvider: ModelProvider,
        apiKey: string,
    }) => {
        contextHandler.saveApiKey(args.modelProvider, args.apiKey);
        const context = contextHandler.getCurrentContext();
        const response: SetApiKeyResponse = {
            apiKeysProviders: contextHandler.getApiKeysProviders(),
            availableModels: contextHandler.getAvailableModels(),
            selectedLanguageModel: context?.getChat().getSelectedLanguageModel()
        };
        return response;
    });

    ipcMain.handle("getAvailableModels", async () => {
        return contextHandler.getAvailableModels();
    });

    ipcMain.handle("getApiKeysProviders", async () => {
        return contextHandler.getApiKeysProviders();
    });

    ipcMain.on("showErrorBox", (_, err: Error) => {
        dialog.showMessageBoxSync({
            type: 'error',
            title: err.name,
            message: err?.message || 'Unknown error',
        })
    });

    ipcMain.on("windowClose", () => {
        mainWindow.close();
    });

    ipcMain.on("windowToggleMaximize", () => {
        console.log("toggleMaximize");
        if (mainWindow.isMaximized()) {
            mainWindow.unmaximize();
        } else {
            mainWindow.maximize();
        }
    });

    ipcMain.on("windowMinimize", () => {
        mainWindow.minimize();
    })
}
