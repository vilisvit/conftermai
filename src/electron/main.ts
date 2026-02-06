import {app, BrowserWindow, dialog} from "electron";
import path from "node:path";
import {getPreloadPath} from "./pathResolver.js";
import {isDev} from "./util.js";
import {registerIPC} from "./ipc.js";
import {RequestHandler} from "./requestHandler.js";

let win: BrowserWindow | null = null;

const createWindow = async () => {
    win = new BrowserWindow({
        autoHideMenuBar: true,
        width: 1920,
        height: 1024,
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
        await win.loadFile(path.join(__dirname, "../../dist/index.html"));
    }
};

app.whenReady().then(() => {
    registerIPC();
    createWindow();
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