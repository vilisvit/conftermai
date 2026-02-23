import {BrowserWindow, dialog, ipcMain} from "electron";
import {ContextHandler} from "./contextHandler/contextHandler.js";
import {RequestHandler} from "./requestHandler.js";

const contextHandler = ContextHandler.getInstance();

export function registerIPC(mainWindow: BrowserWindow) {
    ipcMain.handle("getContextList", async () => {
        return contextHandler.getContextList().map(context => context.getOverviewDto());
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

    ipcMain.handle("deleteContext", async (_, args: {
        contextId: string
    }) => {
        return contextHandler.deleteContext(args.contextId);
    });

    ipcMain.handle("selectDevice", async (_, args: {
        contextDeviceId: string
    }) => {
        return contextHandler.selectDevice(args.contextDeviceId);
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
        return contextHandler.getDeviceProfiles().map(profile => profile.toDto());
    });

    ipcMain.handle("getContextDevicesList", async () => {
        return contextHandler.getContextDevices().map(contextDevice => contextDevice.toDto());
    });

    ipcMain.handle("createDevice", async (_, args: {
        deviceProfileDto: DeviceProfileDto
    }) => {
        return contextHandler.createDeviceFromDto(args.deviceProfileDto).toDto();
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

    ipcMain.handle("createAndConnect", async (_, args: {
        deviceProfile: DeviceProfileDto
    }): Promise<ContextDeviceDto> => {
        const device = contextHandler.createDeviceFromDto(args.deviceProfile);
        contextHandler.connectToContextDevice(device.getId()).then((connectionResult) => {
            RequestHandler.getInstance().sendDeviceConnectionResult(device.getId(), connectionResult);
        }).catch(e => {
            RequestHandler.getInstance().sendError(e);
        });
        return device.toDto();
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

    ipcMain.on("detachAndDeleteDevice", async (_, args: {
        contextDeviceId: string
    }) => {
        return contextHandler.detachAndDeleteDevice(args.contextDeviceId);
    });

    ipcMain.handle("getSolution", async (_, args: {
        chatMessageId: string
    }) => {
        return contextHandler.getSolution(args.chatMessageId).toDto();
    });

    ipcMain.handle("acceptCommandSet", async (_, args: {
        chatMessageId: string, commandSetId: string
    }) => {
        return contextHandler.acceptCommandSet(args.chatMessageId, args.commandSetId).toDto();
    });

    ipcMain.on("sendDataToTerminal", async (_, args: {
        data: string
    }) => {
        contextHandler.sendDataToTerminal(args.data);
    });

    ipcMain.on("updateTerminalSize", async (_, args: {
        terminalSize: TerminalSize
    }) => {
        contextHandler.setTerminalSize(args.terminalSize);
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

    ipcMain.on("windowMaximize", () => {
        mainWindow.maximize();
    });

    ipcMain.on("windowMinimize", () => {
        mainWindow.minimize();
    })
}
