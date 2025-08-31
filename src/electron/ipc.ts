import {dialog, ipcMain} from "electron";
import {SSHSession} from "./sshService.js";

let session: SSHSession | null = null;

export function registerIPC() {
    ipcMain.handle("ssh:connect", async (evt, payload: ConnectPayload) => {
        const contents = evt.sender;

        session = new SSHSession();

        contents.once("destroyed", () => {
            session?.disconnect().catch(() => {
            });
        });

        session.setOnDataCallback(chunk => contents.send("ssh:data", chunk));
        session.setOnCloseCallback(() => contents.send("ssh:close"));
        session.setOnErrorCallback(msg => contents.send("ssh:error", msg));

        console.log(payload);

        await session.connect(payload);
        return true as const;
    });

    ipcMain.on("ssh:stdin", (evt, data: string) => {
        session?.write(data);
    });

    ipcMain.handle("ssh:disconnect", async () => {
        session?.disconnect();
    });

    ipcMain.on("show-error-box", (evt, err: Error) => {
        dialog.showMessageBoxSync({
            type: 'error',
            title: err.name,
            message: err?.message || 'Unknown error',
        })
    })
}
