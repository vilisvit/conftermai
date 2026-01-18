import './TerminalView.css'
import {FitAddon} from 'xterm-addon-fit'
import {forwardRef, useEffect, useImperativeHandle, useMemo} from 'react'
import {useXTerm} from 'react-xtermjs'

type TerminalViewProps = {
    connected: boolean;
    onSend: (data: string) => void;
};

const TerminalView = forwardRef<TerminalViewHandle, TerminalViewProps>(
  ({ connected, onSend }, ref) => {
    const { instance: terminal, ref: terminalRef } = useXTerm()
      const fitAddon = useMemo(() => new FitAddon(), [])

    useImperativeHandle(ref, () => ({
        pushData(msg: string) {
            terminal?.write(msg)
        },
        getLog(): string {
            if (!terminal) return ""
            const buffer = terminal.buffer.active
            let out = ""
            for (let i = 0; i < buffer.length; i++) {
                const line = buffer.getLine(i)
                out += (line?.translateToString() ?? "") + "\n"
            }
            return out
        }
    }), [terminal])

    useEffect(() => {
        if (!terminal) return

        // ✅ Set options individually (do NOT replace terminal.options object)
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
        const disp = terminal.onData(onSend)

        return () => {
            window.removeEventListener('resize', fit)
            disp.dispose()
        }
    }, [terminal, fitAddon, onSend])

    useEffect(() => {
        if (!terminal) return
        if (!connected) terminal.writeln("\r\n[disconnected]")
    }, [connected, terminal])

    return <div className="terminal" ref={terminalRef} style={{ height: '100%', width: '100%' }} />
  }
)

export default TerminalView
