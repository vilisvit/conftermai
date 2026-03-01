import {BrowserWindow} from "electron";

export class RequestHandlerError extends Error {
}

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
        this.checkIfBrowserWindowPresented();

        this.win?.webContents.postMessage("deviceConnectionResult", {contextDeviceId, connectionResult});
    }

    public sendDataFromSelectedDevice(chunk: string) {
        this.checkIfBrowserWindowPresented();

        this.win?.webContents.postMessage("dataFromSelectedDevice", chunk);
    }

    public sendError(error: Error) {
        this.checkIfBrowserWindowPresented();

        this.win?.webContents.postMessage("error", error);
    }

    public notifyDeviceDisconnected(id: string) {
        this.checkIfBrowserWindowPresented();

        this.win?.webContents.postMessage("deviceDisconnected", id);
    }

    public sendMaximized(value: boolean) {
        this.checkIfBrowserWindowPresented();

        this.win?.webContents.postMessage("windowMaximized", value);
    }

    public setWindow(win: BrowserWindow) {
        this.win = win;
    }

    private checkIfBrowserWindowPresented(): void {
        if (!this.win) {
            throw new RequestHandlerError("No browser window present");
        }
    }
}