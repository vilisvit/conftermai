import React, {useRef} from "react";
import './ConnectionOptions.css'
import type {ConnectConfig} from "ssh2";

type ConnectionOptionsProps = {
    connected: boolean;
    connect: (cfg: ConnectConfig) => void;
    disconnect: () => void;
};

const ConnectionOptions: React.FC<ConnectionOptionsProps> = ({connected, connect, disconnect}) => {

    const hostRef = useRef<HTMLInputElement>(null);
    const userRef = useRef<HTMLInputElement>(null);
    const passRef = useRef<HTMLInputElement>(null);
    const portRef = useRef<HTMLInputElement>(null);

    return (
        <div className="connectionOptions">
            <input
                className="hostInput"
                ref={hostRef}
                placeholder="host (e.g. 192.168.1.10)"
                defaultValue="localhost"
            />
            <input
                className="usernameInput"
                ref={userRef}
                placeholder="username"
            />
            <input
                className="passwordInput"
                ref={passRef}
                placeholder="password"
                type="password"
            />
            <input
                className="portInput"
                ref={portRef}
                placeholder="22"
                type="number"
            />
            <button onClick={() => (connected ? disconnect() : connect({
                host: hostRef.current!.value || '',
                username: userRef.current!.value || '',
                password: passRef.current!.value || '',
                port: parseInt(portRef.current!.value) || 22,
            }))}>
                {connected ? "Disconnect" : "Connect"}
            </button>
        </div>
    );
};

export default ConnectionOptions;