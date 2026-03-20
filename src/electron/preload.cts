import {contextBridge, ipcRenderer} from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
    getContextList: () => ipcRenderer.invoke("getContextList"),

    openContext: (contextId: string) => ipcRenderer.invoke("openContext", {contextId}),
    createContext: (contextName: string) => ipcRenderer.invoke("createContext", {contextName}),
    closeCurrentContext: () => ipcRenderer.send("closeCurrentContext"),
    renameContext: (contextId: string, newName: string) => ipcRenderer.invoke("renameContext", {contextId, newName}),
    deleteContext: (contextId: string) => ipcRenderer.invoke("deleteContext", {contextId}),

    selectDevice: (contextDeviceId: string) => ipcRenderer.send("selectDevice", {contextDeviceId}),

    loadChat: () => ipcRenderer.invoke("loadChat"),
    selectLanguageModel: (languageModel: LanguageModel) => ipcRenderer.send("selectLanguageModel", {languageModel}),
    sendMessage: (message: string) => ipcRenderer.invoke("sendMessage", {message}),

    getDeviceProfilesList: () => ipcRenderer.invoke("getDeviceProfilesList"),

    getContextDevicesList: () => ipcRenderer.invoke("getContextDevicesList"),

    createDeviceProfile: (name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => ipcRenderer.invoke("createDeviceProfile", {
        name,
        descriptionForAi,
        vendor,
        connectionConfig
    }),

    editDeviceProfile: (deviceProfileId: string, name: string, descriptionForAi: string, vendor: DeviceVendor, connectionConfig: ConnectionConfig) => ipcRenderer.invoke("editDeviceProfile", {
        deviceProfileId,
        name,
        descriptionForAi,
        vendor,
        connectionConfig
    }),

    connectToContextDevice: (contextDeviceId: string) => ipcRenderer.send("connectToContextDevice", {
        contextDeviceId
    }),

    disconnectFromDevice: (contextDeviceId: string) => ipcRenderer.send("disconnectFromDevice", {
        contextDeviceId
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
    detachAndSoftDeleteDevice: (contextDeviceId: string) => ipcRenderer.send("detachAndSoftDeleteDevice", {contextDeviceId}),
    softDeleteDeviceProfile: (deviceProfileId: string) => ipcRenderer.send("softDeleteDeviceProfile", {deviceProfileId}),

    getSolution: (chatMessageId: string) => ipcRenderer.invoke("getSolution", {chatMessageId}),

    acceptCommandSet: (chatMessageId: string, commandSetId: string) => ipcRenderer.invoke("acceptCommandSet", {
        chatMessageId,
        commandSetId
    }),

    sendDataToTerminal: (data: string) => ipcRenderer.send("sendDataToTerminal", {data}),
    getSelectedDeviceLog: () => ipcRenderer.invoke("getSelectedDeviceLog"),

    setApiKey: (modelProvider: ModelProvider, apiKey: string) => ipcRenderer.invoke("setApiKey", {
        modelProvider,
        apiKey
    }),
    getAvailableModels: () => ipcRenderer.invoke("getAvailableModels"),
    getApiKeysProviders: () => ipcRenderer.invoke("getApiKeysProviders"),

    onDeviceDisconnected: (cb: (contextDeviceId: string) => void) => {
        const handler = (_: any, contextDeviceId: string) => cb(contextDeviceId);
        ipcRenderer.on("deviceDisconnected", handler);
        return () => ipcRenderer.removeListener("deviceDisconnected", handler);
    },

    onDataFromSelectedDevice: (cb: (chunk: string) => void) => {
        const handler = (_: any, chunk: string) => cb(chunk);
        ipcRenderer.on("dataFromSelectedDevice", handler);
        return () => ipcRenderer.removeListener("dataFromSelectedDevice", handler);
    },

    onError: (cb: (chunk: string) => void) => {
        const handler = (_: any, message: string) => cb(message);
        ipcRenderer.on("error", handler);
        return () => ipcRenderer.removeListener("error", handler);
    },

    onWindowMaximized: (cb: (value: boolean) => void) => {
        const handler = (_: any, value: boolean) => cb(value);
        ipcRenderer.on("windowMaximized", handler);
        return () => ipcRenderer.removeListener("windowMaximized", handler);
    },

    showErrorBox: (error: Error) => {
        ipcRenderer.send("showErrorBox", error);
    },

    windowClose: () => ipcRenderer.send("windowClose"),
    windowToggleMaximize: () => ipcRenderer.send("windowToggleMaximize"),
    windowMinimize: () => ipcRenderer.send("windowMinimize"),
});


// TODO add custom ipcRenderer methods with typification
// Nah, too lazy for this
