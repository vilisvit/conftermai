import "./App.css"
import React, {useEffect, useState} from "react";
import TerminalView from "./components/TerminalView.tsx";
import ConnectionOptions from "./components/ConnectionOptions.tsx";
import type {ConnectConfig} from "ssh2";

const App: React.FC = () => {
    const [connected, setConnected] = useState(false);

    const terminalSize: TerminalSize = {
        rows: 80,
        cols: 24,
    } // get this somehow from xterm and handle resize

    useEffect(() => {
        const unsubscribeOnData = window.ssh.onData(() => {
        } /* TODO: Implement this later */)
        const unsubscribeOnClose = window.ssh.onClose(() => setConnected(false));
        const unsubscribeOnErr = window.ssh.onError(() => {
        } /* TODO: Show error popup (or maybe just in terminal) */);
        return () => {
            unsubscribeOnData();
            unsubscribeOnClose();
            unsubscribeOnErr();
        };
    }, []);

    const connect = async (cfg: ConnectConfig, size: TerminalSize) => {
        const connectionStatus = await window.ssh.connect(cfg, size);
        setConnected(connectionStatus);
    };

    const disconnect = async () => {
        await window.ssh.disconnect();
        setConnected(false);
    };

    return (
        <div className="main">
            <ConnectionOptions
                connect={(cfg) => {
                    connect(cfg, terminalSize)
                }}
                disconnect={disconnect}
                connected={connected}
            />
            <TerminalView
                connected={connected}
                onSend={(data: string) => window.ssh.send(data)}
            />
        </div>
    );
};

export default App;
