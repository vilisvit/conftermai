import './TerminalView.css'
import {FitAddon} from 'xterm-addon-fit'
import React, {useEffect, useMemo, useRef} from 'react'
import {useXTerm} from 'react-xtermjs'
import {useAppContext} from "../../../api/AppProvider.tsx";

type TerminalViewProps = {
    focusChatInput: (initialString: string) => void;
};

const FIXED_COLS = 80;

const TerminalView: React.FC<TerminalViewProps> = ({focusChatInput}) => {

    const {instance: terminal, ref: terminalRef} = useXTerm();
    const fitAddon = useMemo(() => new FitAddon(), []);
    const appContext = useAppContext();

    const buffer = useRef("");

    const addonLoadedRef = useRef(false);

    useEffect(() => {
        if (!terminal) return;

        terminal.clear();
        terminal.clearSelection();

        const onDataHandler = (chunk: string) => {
            if (appContext.selectedDeviceId !== null) {
                terminal.write(chunk);
            } else {
                buffer.current += chunk;
            }
        };

        const unsubscribeOnData = window.electronAPI.onDataFromSelectedDevice(onDataHandler);

        terminal.options.fontFamily =
            'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace';
        terminal.options.fontSize = 14;
        terminal.options.lineHeight = 1.2;
        terminal.options.letterSpacing = 0;

        terminal.options.theme = {background: "#210D02"}

        if (!addonLoadedRef.current) {
            terminal.loadAddon(fitAddon);
            addonLoadedRef.current = true;
        }

        const computeCellSize = () => {
            fitAddon.fit();

            const dims = fitAddon.proposeDimensions();
            if (!dims) return null;

            const container = terminalRef.current as HTMLDivElement | null;
            if (!container) return null;

            const containerWidth = container.clientWidth;
            const containerHeight = container.clientHeight;

            const cellW = containerWidth / dims.cols;
            const cellH = containerHeight / dims.rows;

            if (!Number.isFinite(cellW) || !Number.isFinite(cellH) || cellW <= 0 || cellH <= 0) {
                return null;
            }

            return {cellW, cellH, containerWidth, containerHeight};
        };

        const resizeFixedCols = () => {
            const container = terminalRef.current as HTMLDivElement | null;
            if (!container) return;

            const cell = computeCellSize();
            if (!cell) return;

            const rows = Math.max(2, Math.floor(cell.containerHeight / cell.cellH));
            terminal.resize(FIXED_COLS, rows);
            terminal.refresh(0, terminal.rows - 1);
        };

        // First layout pass
        requestAnimationFrame(() => {
            resizeFixedCols();
        });

        const disposable = terminal.onData((data: string) => {
            if (appContext.selectedDeviceId !== null) {
                const sharpIndex = data.indexOf('#');
                if (sharpIndex !== -1) {
                    window.electronAPI.sendDataToTerminal(data.slice(0, sharpIndex));
                    focusChatInput(data.slice(sharpIndex + 1));
                } else {
                    window.electronAPI.sendDataToTerminal(data);
                }
            }
        });

        return () => {
            disposable.dispose();
            unsubscribeOnData();
        };
    }, [terminal, fitAddon, focusChatInput, appContext.selectedDeviceId, terminalRef]);

    return (
        <div className="terminal">
            <div className="terminal-device-name-container">
                {appContext.projectDevices.find(device => device.id === appContext.selectedDeviceId)?.deviceProfile.name || "[no devices selected]"}
            </div>
            <div className="terminal-container">
                <div className="terminal-content" ref={terminalRef}/>
            </div>
        </div>
    );
};

export default TerminalView;
