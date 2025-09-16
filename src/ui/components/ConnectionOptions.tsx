import React, {useRef, useState} from "react";
import './ConnectionOptions.css'
import type {ConnectConfig} from "ssh2";
import {Button, Switch} from "@mui/material";

type ConnectionOptionsProps = {
    connected: boolean;
    connecting: boolean;
    connect: (cfg: ConnectConfig, allowLegacyAlgorithms: boolean) => void;
    disconnect: () => void;
};

const ConnectionOptions: React.FC<ConnectionOptionsProps> = ({connected, connecting, connect, disconnect}) => {

    const hostRef = useRef<HTMLInputElement>(null);
    const userRef = useRef<HTMLInputElement>(null);
    const passRef = useRef<HTMLInputElement>(null);
    const portRef = useRef<HTMLInputElement>(null);

    const [allowLegacyAlgorithms, setAllowLegacyAlgorithms] = useState(false);

    return (
        <div className="connectionOptions">
            <input
                className="hostInput"
                ref={hostRef}
                placeholder="host (e.g. 192.168.1.10)"
                // defaultValue="localhost"
                defaultValue={"192.168.56.101"} // REMOVE THIS LATER
            />
            <input
                className="usernameInput"
                ref={userRef}
                placeholder="username"
                defaultValue={"cisco"} // REMOVE THIS LATER
            />
            <input
                className="passwordInput"
                ref={passRef}
                placeholder="password"
                type="password"
                defaultValue={"cisco123!"} // REMOVE THIS LATER
            />
            <input
                className="portInput"
                ref={portRef}
                placeholder="22"
                type="number"
            />
            <div className="option">
                <div className={"optionName"}>Allow legacy algorithms</div>
                <Switch className={"switch"} checked={allowLegacyAlgorithms} onChange={(event) => {
                    setAllowLegacyAlgorithms(event.target.checked)
                }}/>
            </div>
            <Button variant={"contained"} disabled={connecting} className={"connectButton"}
                    onClick={() => (connected ? disconnect() : connect(
                {
                    host: hostRef.current!.value || '',
                    username: userRef.current!.value || '',
                    password: passRef.current!.value || '',
                    port: parseInt(portRef.current!.value) || 22,
                },
                allowLegacyAlgorithms
            ))}>
                {connecting ? "Connecting..." : (connected ? "Disconnect" : "Connect")}
            </Button>
        </div>
    );
};

export default ConnectionOptions;