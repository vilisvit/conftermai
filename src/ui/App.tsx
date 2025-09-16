import "./App.css"
import React, {useEffect, useState, useRef} from "react";
import TerminalView from "./components/TerminalView.tsx";
import LLMChat from "./components/LLMChat.tsx";
import ConnectionOptions from "./components/ConnectionOptions.tsx";
import type {ConnectConfig} from "ssh2";

const App: React.FC = () => {
    const [connected, setConnected] = useState(false);
    const [connecting, setConnecting] = useState(false);

    const connectedRef = useRef(connected);

    useEffect(() => {
        connectedRef.current = connected;
    }, [connected]);

    const buffer = useRef("");

    const terminalSize: TerminalSize = {
        rows: 80,
        cols: 24,
    } // get this somehow from xterm and handle resize

    const terminalViewRef = useRef<TerminalViewHandle>(null);
    const llmChatRef = useRef<LLMChatHandle>(null);

    const printIntoTerminal = (data: string) => {
        terminalViewRef.current?.pushData(data);
    };

    const onDataHandler = (chunk: string) => {
        if (connectedRef.current) {
            printIntoTerminal(chunk);
        } else {
            console.log("appending to buffer: " + chunk);
            buffer.current += chunk;
        }
    }

    useEffect(() => {
        const unsubscribeOnData = window.ssh.onData(onDataHandler);
        const unsubscribeOnClose = window.ssh.onClose(() => setConnected(false));
        const unsubscribeOnErr = window.ssh.onError((err) => {
            if (err.message.includes("EHOSTUNREACH")) {
                const host = err.message.split("EHOSTUNREACH")[1].trim();
                err.message = `Host ${host} is unreachable`
            }
            window.dialog.showError(err);
        } /* TODO: Show error popup (or maybe just in terminal) */);
        return () => {
            unsubscribeOnData();
            unsubscribeOnClose();
            unsubscribeOnErr();
        };
    }, []);

    useEffect(() => {
        if (connected) {
            printIntoTerminal(buffer.current);
            buffer.current = "";
        }
    }, [connected])

    const connect = async (cfg: ConnectConfig, size: TerminalSize, allowLegacyAlgorithms: boolean) => {
        setConnecting(true);
        try {
            const result = await window.ssh.connect(cfg, size, allowLegacyAlgorithms);

            if (!result.success) {
                throw new Error(result.error);
            }

            setConnected(true);
        } catch (err: unknown) {
            buffer.current = "";
            if (err instanceof Error) {
                console.log("SSH connect failed:", err.message);
            } else {
                console.log("SSH connect failed:", err);
            }
        } finally {
            setConnecting(false);
        }
    };


    const disconnect = async () => {
        window.ssh.disconnect().then(() => {
            setConnected(false);
        });
    };

    const handleTermianlInput = (data: string) => {

        const sharpIndex = data.indexOf('#')
        if (sharpIndex != -1) {
            window.ssh.send(data.slice(0, sharpIndex));
            llmChatRef.current?.focusInputField(data.slice(sharpIndex + 1));
        } else {
            window.ssh.send(data);
        }

    }

    return (
        <div className="main">
            <ConnectionOptions
                connect={(cfg, allowLegacyAlgorithms) => {
                    setConnecting(true);
                    connect(cfg, terminalSize, allowLegacyAlgorithms)
                }}
                disconnect={disconnect}
                connected={connected}
                connecting={connecting}
            />
            <button onClick={window.ssh.fetchPrompt}>fetch prompt</button>
            <TerminalView
                ref={terminalViewRef}
                connected={connected}
                onSend={handleTermianlInput}
            />
            <LLMChat
                ref={llmChatRef}
            />
        </div>
    );
};

export default App;
