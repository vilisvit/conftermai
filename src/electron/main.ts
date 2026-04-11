import {app, BrowserWindow, dialog} from "electron";
import path from "node:path";
import {getPreloadPath} from "./pathResolver.js";
import {isDev} from "./util.js";
import {registerIPC} from "./ipc.js";
import {RequestHandler} from "./requestHandler.js";
import {llmService} from "./services/llm/llmService.js";

let win: BrowserWindow | null = null;

const createWindow = async () => {
    win = new BrowserWindow({
        autoHideMenuBar: true,
        width: 1920,
        height: 1024,
        minWidth: 1516,
        minHeight: 758,
        useContentSize: true,
        webPreferences: {
            contextIsolation: true,
            preload: getPreloadPath(),
            nodeIntegration: false,
            devTools: true,
        },
        frame: false,
    });
    RequestHandler.getInstance().setWindow(win);
    win.maximize();

    if (isDev()) {
        await win.loadURL("http://localhost:5123/");
    } else {
        await win.loadFile(path.join(app.getAppPath(), 'dist-react/index.html'))
    }
};

app.whenReady().then(async () => {
    // console.debug("App is ready!");
    await createWindow();
    if (win !== null) {
        win.on("maximize", () => {
            RequestHandler.getInstance().sendMaximized(true);
        });

        win.on("unmaximize", () => {
            RequestHandler.getInstance().sendMaximized(false);
        });
        await llmService.loadApiKeys();
        registerIPC(win);
    } else {
        throw Error("Could not register IPC because window does not exist");
    }
});
app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

process.on('uncaughtException', (err) => {
    dialog.showMessageBoxSync({
        type: 'error',
        title: 'Fatal Error',
        message: err?.message || 'Unknown error',
        detail: String(err?.stack || ''),
    })
    app.quit()
})