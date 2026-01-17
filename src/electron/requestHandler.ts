import {BrowserWindow} from "electron";

export class RequestHandler {
    private static instance: RequestHandler | null = null;
    private win: BrowserWindow | null = null;

    private constructor() {
    }

    public static getInstance(): RequestHandler {
        if (RequestHandler.instance === null) {
            RequestHandler.instance = new RequestHandler();
        }
        return RequestHandler.instance;
    }

    public sendDeviceConnectionResult(contextDeviceId: string, connectionResult: SSHConnectResult) {
        if (!this.win) {
            throw new Error("No browser window present");
        }

        this.win.webContents.postMessage("deviceConnectionResult", {contextDeviceId, connectionResult});
    }

    public sendDataFromSelectedDevice(chunk: string) {
        if (!this.win) {
            throw new Error("No browser window present");
        }

        this.win.webContents.postMessage("dataFromSelectedDevice", {chunk});
    }

    public sendError(error: Error) {
        if (!this.win) {
            throw new Error("No browser window present");
        }

        this.win.webContents.postMessage("error", {error});
    }

    public setWindow(win: BrowserWindow) {
        this.win = win;
    }
}