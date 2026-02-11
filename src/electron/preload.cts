import {contextBridge, ipcRenderer} from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
    getContextList: () => ipcRenderer.invoke("getContextList"),

    openContext: (contextId: string) => ipcRenderer.invoke("openContext", {contextId}),
    createContext: (contextName: string) => ipcRenderer.invoke("createContext", {contextName}),
    closeCurrentContext: () => ipcRenderer.send("closeCurrentContext"),
    deleteContext: (contextId: string) => ipcRenderer.invoke("deleteContext", {contextId}),

    selectDevice: (contextDeviceId: string) => ipcRenderer.invoke("selectDevice", {
        contextDeviceId
    }),

    loadChat: () => ipcRenderer.invoke("loadChat"),
    selectLanguageModel: (languageModel: LanguageModel) => ipcRenderer.send("selectLanguageModel", {languageModel}),
    sendMessage: (message: string) => ipcRenderer.invoke("sendMessage", {message}),

    getDeviceProfilesList: () => ipcRenderer.invoke("getDeviceProfilesList"),

    getContextDevicesList: () => ipcRenderer.invoke("getContextDevicesList"),

    createDevice: (deviceProfile: DeviceProfileDto) => ipcRenderer.invoke("createDevice", {deviceProfile}), // includes selecting

    connectToContextDevice: (contextDeviceId: string) => ipcRenderer.send("connectToContextDevice", {
        contextDeviceId
    }),

    disconnectFromDevice: (contextDeviceId: string) => ipcRenderer.send("disconnectFromDevice", {
        contextDeviceId
    }),

    createAndConnect: (deviceProfile: DeviceProfileDto) => ipcRenderer.invoke("createAndConnect", {
        deviceProfile
    }),
    attachDevices: (deviceProfileIdList: Array<string>) => ipcRenderer.invoke("attachDevices", {deviceProfileIdList}),
    attachAndConnectDevices: (deviceProfileIdList: Array<string>) => ipcRenderer.invoke("attachAndConnectDevices", {
        deviceProfileIdList
    }),

    onDeviceConnectionResult: (cb: (contextDeviceId: string, connectionResult: SSHConnectResult) => void) => {
        const handler = (_: any, message: {
            contextDeviceId: string,
            connectionResult: SSHConnectResult
        }) => cb(message.contextDeviceId, message.connectionResult);
        ipcRenderer.on("deviceConnectionResult", handler);
        return () => ipcRenderer.removeListener("deviceConnectionResult", handler);
    },

    detachDevice: (contextDeviceId: string) => ipcRenderer.send("detachDevice", {contextDeviceId}),
    detachAndDeleteDevice: (contextDeviceId: string) => ipcRenderer.send("detachAndDeleteDevice", {contextDeviceId}),

    getSolution: (chatMessageId: string) => ipcRenderer.invoke("getSolution", {chatMessageId}),

    acceptCommandSet: (commandSetId: string) => ipcRenderer.invoke("acceptCommandSet", {commandSetId}),

    sendDataToTerminal: (data: string) => ipcRenderer.send("sendDataToTerminal", {data}),

    disconnectDevice: (contextDeviceId: string) => ipcRenderer.send("disconnectDevice", {contextDeviceId}),

    onDataFromSelectedDevice: (cb: (chunk: string) => void) => {
        const handler = (_: any, chunk: string) => cb(chunk);
        ipcRenderer.on("dataFromSelectedDevice", handler);
        return () => ipcRenderer.removeListener("dataFromSelectedDevice", handler);
    },

    updateTerminalSize: (terminalSize: TerminalSize) => ipcRenderer.send("updateTerminalSize", {terminalSize}),

    onError: (cb: (chunk: string) => void) => {
        const handler = (_: any, message: string) => cb(message);
        ipcRenderer.on("error", handler);
        return () => ipcRenderer.removeListener("error", handler);
    },

    showErrorBox: (error: Error) => {
        ipcRenderer.send("showErrorBox", error);
    },

    windowClose: () => ipcRenderer.send("windowClose"),
    windowMaximize: () => ipcRenderer.send("windowMaximize"),
    windowMinimize: () => ipcRenderer.send("windowMinimize"),
});


// TODO add custom ipcRenderer methods with typification
// Nah, too lazy for this
