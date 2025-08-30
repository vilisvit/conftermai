import {contextBridge, ipcRenderer} from "electron";
import {ConnectConfig} from "ssh2";

contextBridge.exposeInMainWorld("ssh", {
    connect: (cfg: ConnectConfig, terminalSize: TerminalSize) => ipcRenderer.invoke("ssh:connect", cfg, terminalSize) as Promise<boolean>,

    send: (data: string) => ipcRenderer.send("ssh:stdin", data),

    disconnect: () => ipcRenderer.invoke("ssh:disconnect") as Promise<boolean>,

    onData: (cb: (chunk: string) => void) => {
        const handler = (_: any, chunk: string) => cb(chunk);
        ipcRenderer.on("ssh:data", handler);
        return () => ipcRenderer.removeListener("ssh:data", handler);
    },

    copyText: (text: string) => ipcRenderer.invoke("clipboard:write", text),
});
