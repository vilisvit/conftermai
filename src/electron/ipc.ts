import {ipcMain} from "electron";

export function registerIPC() {
    ipcMain.handle("ssh:connect", async (_evt, _payload: ConnectPayload) => {
        // no implementation
    });

    ipcMain.on("ssh:stdin", (_evt, _data: string) => {
        // no implementation
    });

    ipcMain.handle("ssh:disconnect", async () => {
        // no implementation
    });
}
