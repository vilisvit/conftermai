import "./Chat.css";
import {forwardRef, useCallback, useImperativeHandle, useRef} from "react";

type LLMChatHandle = {
    focusInputField: (initialString?: string) => void;
};

const MAX_HEIGHT_PX = 300;

const Chat = forwardRef<LLMChatHandle>((_, ref) => {
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const autoResize = useCallback(() => {
        const el = inputRef.current;
        if (!el) return;

        el.style.height = "0px"; // reset to recompute
        const next = Math.min(el.scrollHeight, MAX_HEIGHT_PX);
        el.style.height = `${next}px`;
        el.style.overflowY = el.scrollHeight > MAX_HEIGHT_PX ? "auto" : "hidden";
    }, []);

    const send = useCallback(() => {
        const el = inputRef.current;
        if (!el) return;

        const text = el.value.trim();
        if (!text) return;

        // TODO: your send logic here (append message, call backend, etc.)
        console.log("SEND:", text);

        el.value = "";
        autoResize();
        el.focus();
    }, [autoResize]);

    useImperativeHandle(ref, () => ({
        focusInputField(initialString?: string) {
            const el = inputRef.current;
            if (!el) return;
            el.focus();
            if (initialString !== undefined) {
                el.value = initialString;
                autoResize();
                // put caret at end
                el.setSelectionRange(el.value.length, el.value.length);
            }
        },
    }), [autoResize]);

    return (
        <div className="chat-container">
            <div className="messages-container"></div>

            <div className="input-container">
                <div className="chat-input-container">
                    <textarea
                        className="chat-input"
                        ref={inputRef}
                        placeholder="Type here..."
                        rows={1}
                        onInput={autoResize}
                        spellCheck={false}
                        onKeyDown={(e) => {
                            if (e.key !== "Enter") return;

                            if (e.shiftKey) {
                                requestAnimationFrame(autoResize);
                            } else {
                                e.preventDefault();
                                send();
                            }
                        }}
                    />
                </div>
                <button className="glass-button-round" onClick={send}/>
            </div>
        </div>
    );
});

export default Chat;