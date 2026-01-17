import {contextBridge, ipcRenderer} from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
    getContextList: () => ipcRenderer.invoke("getContextList"),

    openContext: (contextId: string) => ipcRenderer.invoke("openContext", {contextId}),
    createContext: (contextName: string) => ipcRenderer.invoke("createContext", {contextName}),
    closeCurrentContext: () => ipcRenderer.send("closeCurrentContext"),
    deleteContext: (contextId: string) => ipcRenderer.invoke("deleteContext", {contextId}),

    selectDevice: (contextDeviceId: string, currentTerminalBuffer: IBufferNamespace | null) => ipcRenderer.invoke("selectDevice", {
        contextDeviceId,
        currentTerminalBuffer
    }),

    loadChat: () => ipcRenderer.invoke("loadChat"),
    selectLanguageModel: (languageModel: LanguageModel) => ipcRenderer.send("selectLanguageModel", {languageModel}),
    sendMessage: (message: string) => ipcRenderer.send("sendMessage", {message}),
    onMessage: (cb: (message: ChatMessageDto) => void) => {
        const handler = (_: any, message: ChatMessageDto) => cb(message);
        ipcRenderer.on("aiMessage", handler);
        return () => ipcRenderer.removeListener("aiMessage", handler);
    },

    getDeviceProfilesList: () => ipcRenderer.invoke("getDeviceProfilesList"),

    getContextDevicesList: () => ipcRenderer.invoke("getContextDevicesList"),

    createDevice: (deviceProfile: DeviceProfileDto) => ipcRenderer.invoke("createDevice", {deviceProfile}), // includes selecting

    connectToContextDevice: (contextDeviceId: string, terminalSize: TerminalSize) => ipcRenderer.send("connectToContextDevice", {
        contextDeviceId,
        terminalSize
    }),
    createAndConnect: (deviceProfile: DeviceProfileDto, terminalSize: TerminalSize) => ipcRenderer.invoke("createAndConnect", {
        deviceProfile,
        terminalSize
    }),
    attachDevices: (deviceProfileIdList: Array<string>) => ipcRenderer.invoke("attachDevices", {deviceProfileIdList}),
    attachAndConnectDevices: (deviceProfileIdList: Array<string>, terminalSize: TerminalSize) => ipcRenderer.invoke("attachAndConnectDevices", {
        deviceProfileIdList,
        terminalSize
    }),

    onDeviceConnectionResult: (cb: (connectionResult: SSHConnectResult) => void) => {
        const handler = (_: any, connectionResult: SSHConnectResult) => cb(connectionResult);
        ipcRenderer.on("deviceConnectionResult", handler);
        return () => ipcRenderer.removeListener("deviceConnectionResult", handler);
    },

    detachDevice: (contextDeviceId: string) => ipcRenderer.send("detachDevice", {contextDeviceId}),
    detachAndDeleteDevice: (contextDeviceId: string) => ipcRenderer.send("detachAndDeleteDevice", {contextDeviceId}),

    getSolution: (chatMessageId: string) => ipcRenderer.invoke("getSolution", {chatMessageId}),

    acceptCommandSet: (commandSetId: string) => ipcRenderer.invoke("acceptCommandSet", {commandSetId}),

    sendDataToTerminal: (data: string) => ipcRenderer.send("sendDataToTerminal", {data}),

    disconnectDevice: (contextDeviceId: string) => ipcRenderer.send("disconnectDevice", {contextDeviceId}),

    onNewDataInTerminal: (cb: (chunk: string) => void)=> {
        const handler = (_: any, chunk: string) => cb(chunk);
        ipcRenderer.on("dataFromSelectedDevice", handler);
        return () => ipcRenderer.removeListener("dataFromSelectedDevice", handler);
    },

    // connect: (cfg: ConnectConfig, terminalSize: TerminalSize, allowLegacyAlgorithms: boolean) => ipcRenderer.invoke("ssh:connect", {
    //     cfg,
    //     terminalSize,
    //     allowLegacyAlgorithms
    // }) as Promise<boolean>,
    //
    // send: (data: string) => ipcRenderer.send("ssh:stdin", data),
    //
    // disconnect: () => ipcRenderer.invoke("ssh:disconnect") as Promise<boolean>,
    //
    // onData: (cb: (chunk: string) => void) => {
    //     const handler = (_: any, chunk: string) => cb(chunk);
    //     ipcRenderer.on("ssh:data", handler);
    //     return () => ipcRenderer.removeListener("ssh:data", handler);
    // },

    onError: (cb: (chunk: string) => void) => {
        const handler = (_: any, message: string) => cb(message);
        ipcRenderer.on("error", handler);
        return () => ipcRenderer.removeListener("error", handler);
    },
});

contextBridge.exposeInMainWorld("dialog", {
    showError: (error: Error) => {
        ipcRenderer.send("show-error-box", error);
    }
})


// TODO add custom ipcRenderer methods with typification
// Nah, too lazy for this
