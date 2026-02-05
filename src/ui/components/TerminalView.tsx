import './TerminalView.css'
import {FitAddon} from 'xterm-addon-fit'
import React, {useEffect, useMemo, useRef} from 'react'
import {useXTerm} from 'react-xtermjs'
import {useAppContext} from "../api/AppProvider.tsx";

type TerminalViewProps = {
    focusChatInput: (initialString: string) => void;
};

const TerminalView: React.FC<TerminalViewProps> = ({focusChatInput}) => {

    const {instance: terminal, ref: terminalRef} = useXTerm();
    const fitAddon = useMemo(() => new FitAddon(), []);
    const appContext = useAppContext();

    const buffer = useRef("");

    useEffect(() => {

        terminal?.clear();
        terminal?.clearSelection();

        const onDataHandler = (chunk: string) => {
            if (appContext.selectedDeviceId !== null) {
                terminal?.write(chunk);
            } else {
                buffer.current += chunk;
            }
        }

        const unsubscribeOnData = window.electronAPI.onDataFromSelectedDevice(onDataHandler);
        if (!terminal) return

        terminal.options.fontFamily =
            'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
        terminal.options.fontSize = 14
        terminal.options.lineHeight = 1.2
        terminal.options.letterSpacing = 0

        // Load fit addon once
        terminal.loadAddon(fitAddon)

        const fit = () => {
            fitAddon.fit()
            terminal.refresh(0, terminal.rows - 1)
        }

        // Fit once after mount/layout
        requestAnimationFrame(fit)

        window.addEventListener('resize', fit)

        const disposable = terminal.onData((data: string) => {
            const sharpIndex = data.indexOf('#')
            if (sharpIndex != -1) {
                window.electronAPI.sendDataToTerminal(data.slice(0, sharpIndex));
                focusChatInput(data.slice(sharpIndex + 1));
            } else {
                window.electronAPI.sendDataToTerminal(data);
            }
        })

        return () => {
            // window.removeEventListener('resize', fit)
            disposable.dispose()
            unsubscribeOnData()
        }
    }, [terminal, fitAddon, focusChatInput, appContext.selectedDeviceId])

    return <div className="terminal" ref={terminalRef} style={{ height: '100%', width: '100%' }} />
}

export default TerminalView
