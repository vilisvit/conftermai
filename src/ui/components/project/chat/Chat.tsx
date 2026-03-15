import "./Chat.css";
import {forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState} from "react";
import {useAppContext} from "../../../api/AppProvider.tsx";
import LLMMessageView from "./LLMMessageView.tsx";
import UserMessageView from "./UserMessageView.tsx";
import {IconSend} from "../../icons/IconSend.tsx";
import {Select} from "../../primitives/Select.tsx";

const MAX_HEIGHT_PX = 300;

type TypingMessage = {
    languageModel: LanguageModel;
}

const Chat = forwardRef<LLMChatHandle>((_, ref) => {
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const appContext = useAppContext();

    const [typingMessage, setTypingMessage] = useState<TypingMessage | null>(null);

    const autoResize = useCallback(() => {
        const el = inputRef.current;
        if (!el) return;

        el.style.height = "0px"; // reset to recompute
        const next = Math.min(el.scrollHeight, MAX_HEIGHT_PX);
        el.style.height = `${next}px`;
        el.style.overflowY = el.scrollHeight > MAX_HEIGHT_PX ? "auto" : "hidden";
    }, []);

    const send = useCallback(() => {
        if (appContext.selectedLanguageModel === null) {
            return;
        }
        const el = inputRef.current;
        if (!el) return;

        const text = el.value.trim();
        if (!text) return;

        appContext.sendMessage(text);
        setTypingMessage({languageModel: appContext.selectedLanguageModel});

        el.value = "";
        autoResize();
        el.focus();
    }, [appContext, autoResize]);

    useEffect(() => {
        if (!typingMessage) return;

        const history = appContext.chatHistory ?? [];
        if (history.length === 0) return;

        if (history[history.length - 1].type === "LLMMessage") setTypingMessage(null);
    }, [appContext.chatHistory]);

    // tiny trick to avoid flickering
    const history = appContext.chatHistory ?? [];
    const lastIsLLM = history.at(-1)?.type === "LLMMessage";
    const showTyping =
        typingMessage !== null &&
        !lastIsLLM;

    useImperativeHandle(ref, () => ({
        focusInputField(initialString: string) {
            const el = inputRef.current;
            if (!el) return;
            el.focus();
            el.value = initialString;
            autoResize();
            el.setSelectionRange(el.value.length, el.value.length);
        },
    }), [autoResize]);

    // const mockChat: Array<ChatMessageDto> = [
    //     {
    //         id: "asfasdf",
    //         type: "userMessage",
    //         text: "hello"
    //     },
    //     {
    //         id: "asfasdf",
    //         type: "LLMMessage",
    //         text: "hello",
    //         languageModel: "gemini-2",
    //         solution: []
    //     },
    //     {
    //         id: "asfasdf",
    //         type: "userMessage",
    //         text: "veeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeery long message"
    //     },
    //     {
    //         id: "asfasdf",
    //         type: "LLMMessage",
    //         text: "veeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeery long ai message",
    //         languageModel: "gemini-2",
    //         solution: []
    //     },
    //     {
    //         id: "asfasdf",
    //         type: "userMessage",
    //         text: "test test"
    //     },
    // ];

    // const mockTyping: TypingMessage = {languageModel: "gemini-2"}
    return (
        <div className="chat">
            <div className="model-selector-container">
                <div className="model-image-container">

                </div>
                <Select
                    disabled={appContext.availableModels.length < 1}
                    options={appContext.availableModels.map((model) => {
                        return {value: model, label: model}
                    })}
                    value={appContext.selectedLanguageModel}
                    onChange={appContext.selectLanguageModel}
                />
            </div>
            <div className="chat-container">
                <div className="messages-container">
                    <div className="messages">
                        {showTyping ?
                            <LLMMessageView
                                languageModel={typingMessage.languageModel}
                                typing={true}
                            /> : ""
                        }
                        {appContext.chatHistory?.slice().reverse().map((message) => (
                            message.type === "LLMMessage" ? (
                                <LLMMessageView
                                    key={message.id}
                                    languageModel={message.languageModel}
                                    typing={false}
                                    text={message.text}
                                />
                            ) : (
                                <UserMessageView
                                    key={message.id}
                                    text={message.text}
                                />
                            )
                        ))}
                    </div>
                </div>
                <div className="input-comment-container">
                    <div className="form-input-wrap chat-input-container">
                        <textarea
                            className="form-input chat-input"
                            ref={inputRef}
                            placeholder="Ask AI..."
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
                        <button
                            disabled={appContext.selectedLanguageModel === null}
                            className="glass-button-round send-button"
                            onClick={send}
                        >
                            <IconSend/>
                        </button>
                    </div>
                    <div className="comment">
                        Use AI to generate solutions. Switch between AI models anytime without leaving the chat — only
                        the responder changes.
                    </div>
                </div>
            </div>
        </div>
    );
});

export default Chat;