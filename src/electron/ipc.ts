import {dialog, ipcMain} from "electron";
import {ConfigSession, SSHSession} from "./sshService.js";

let session: SSHSession | null = null;
let configSession: ConfigSession | null = null;

export function registerIPC() {
    ipcMain.handle("ssh:connect", async (evt, payload: ConnectPayload): Promise<SSHConnectResult> => {
        const contents = evt.sender;

        session = new SSHSession();
        configSession = new ConfigSession();

        contents.once("destroyed", () => {
            session?.disconnect().catch(() => {
            });
        });

        session.setOnDataCallback(chunk => contents.send("ssh:data", chunk));
        session.setOnCloseCallback(() => contents.send("ssh:close"));
        session.setOnErrorCallback(msg => contents.send("ssh:error", msg));

        try {
            await session.connect(payload);
            console.log('Main session established');

            try {
                await configSession.connect(payload);
                console.log('Config session established');
                return { success: true };
            } catch {
                const choice = dialog.showMessageBoxSync({
                    type: 'warning',
                    title: 'SSH Session Limit',
                    message: 'This app requires two parallel SSH sessions.\n\nIt looks like a device only allows one session or other users are connected.\n\nDo you want to continue with a single session? (Some features might be unavailable.)',
                    buttons: ['Yes', 'No'],
                    defaultId: 1,
                    cancelId: 1,
                });

                if (choice === 0) {
                    return { success: true };
                } else {
                    await session?.disconnect();
                    return { success: false, error: "User declined to continue with a single SSH session" };
                }
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            return { success: false, error: errorMessage };
        }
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
    });

    ipcMain.handle("ssh:fetchConfig", async (evt, routerType: DeviceVendor) => {
        if (!configSession) return;

        let config;

        switch (routerType) {
            case "cisco":
                try {
                    await configSession.sendCommand("terminal length 0");
                    config = await configSession.sendCommand("show running-config");
                } catch(err) {
                    console.error(err);
                }
                break;

            case "mikrotik":
                config = "unimplemented";
                break;
        }

        // console.log("router config:\n" + config);
        return config;
    });
}
