import {contextBridge, ipcRenderer} from "electron";
import {ConnectConfig} from "ssh2";

contextBridge.exposeInMainWorld("ssh", {
    connect: (cfg: ConnectConfig, terminalSize: TerminalSize, allowLegacyAlgorithms: boolean) => ipcRenderer.invoke("ssh:connect", {
        cfg,
        terminalSize,
        allowLegacyAlgorithms
    }) as Promise<boolean>,

    send: (data: string) => ipcRenderer.send("ssh:stdin", data),

    disconnect: () => ipcRenderer.invoke("ssh:disconnect") as Promise<boolean>,

    onData: (cb: (chunk: string) => void) => {
        const handler = (_: any, chunk: string) => cb(chunk);
        ipcRenderer.on("ssh:data", handler);
        return () => ipcRenderer.removeListener("ssh:data", handler);
    },

    onError: (cb: (chunk: string) => void) => {
        const handler = (_: any, message: string) => cb(message);
        ipcRenderer.on("ssh:error", handler);
        return () => ipcRenderer.removeListener("ssh:data", handler);
    },

    onClose: (cb: () => void) => {
        ipcRenderer.on("ssh:error", cb);
        return () => ipcRenderer.removeListener("ssh:data", cb);
    },

    fetchConfig: (routerType: RouterType) => 
        ipcRenderer.invoke("ssh:fetchConfig", routerType) as Promise<boolean>,
});

contextBridge.exposeInMainWorld("dialog", {
    showError: (error: Error) => {
        ipcRenderer.send("show-error-box", error);
    }
})


// TODO add custom ipcRenderer methods with typification
