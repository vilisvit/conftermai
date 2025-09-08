import React from "react";
import './TerminalView.css'
import { FitAddon } from 'xterm-addon-fit'
import { useEffect, useImperativeHandle, forwardRef } from 'react'
import { useXTerm } from 'react-xtermjs'

type TerminalViewProps = {
    connected: boolean;
    onSend: (data: string) => void;
};

const TerminalView = forwardRef<TerminalViewHandle, TerminalViewProps>(
  ({ connected, onSend }, ref) => {
    
    const { instance: terminal, ref: terminalRef } = useXTerm()
    const fitAddon = new FitAddon()

    useImperativeHandle(ref, () => ({
        pushData(msg: string) {
            terminal?.write(msg);
        },
        getLog(): string {
            if (!terminal) return "";
            const buffer = terminal.buffer.active;
            let out = "";
            for (let i = 0; i < buffer.length; i++) {
            const line = buffer.getLine(i);
            out += line?.translateToString() + "\n";
            }
            return out;
        }
    }));

    useEffect(() => {
        // Load the fit addon
        terminal?.loadAddon(fitAddon)

        const handleResize = () => fitAddon.fit()

        // Write custom message on your terminal
        // terminal?.writeln('Welcome react-xtermjs!')
        // terminal?.writeln('This is a simple example using an addon.')

        // Handle resize event
        // window.addEventListener('resize', handleResize)

        const stopListeningKeyboardDisp = terminal?.onData((data) => onSend(data));

        return () => {
            window.removeEventListener('resize', handleResize);
            stopListeningKeyboardDisp?.dispose();
        }
    }, [terminalRef, terminal])

    useEffect(() => {
        if (!terminal) return;
        if (!connected) terminal.writeln("\r\n[disconnected]");
    }, [connected])

    return <div className="terminal" ref={terminalRef} style={{ height: '100%', width: '100%' }} />
});

export default TerminalView;