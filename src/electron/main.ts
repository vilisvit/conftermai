import {app, BrowserWindow} from "electron";
import path from "node:path";
import {getPreloadPath} from "./pathResolver.js";
import {isDev} from "./util.js";
import {registerIPC} from "./ipc.js";

let win: BrowserWindow | null = null;

const createWindow = async () => {
    win = new BrowserWindow({
        autoHideMenuBar: true,
        width: 1100,
        height: 700,
        useContentSize: true,
        webPreferences: {
            contextIsolation: true,
            preload: getPreloadPath(),
            nodeIntegration: false,
            devTools: true,
        },
    });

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