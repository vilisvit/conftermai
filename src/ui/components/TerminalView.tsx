import React from "react";
import './TerminalView.css'

type TerminalViewProps = {
    connected: boolean;
    onSend: (data: string) => void;
};

const TerminalView: React.FC<TerminalViewProps> = ({connected, onSend}) => {
    return (
        <div className="terminalView">
            Terminal placeholder - connected: {connected ? "yes" : "no"}
        </div>
    );
};

export default TerminalView;