import "./chat.css"
import {forwardRef, useImperativeHandle, useRef} from "react"

const Chat = forwardRef<LLMChatHandle>((_, ref) => {

    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        focusInputField(initialString: string) {
            if (inputRef.current) {
                inputRef.current.focus();
                if (initialString !== undefined) {
                    inputRef.current.value = initialString;
                }
            }
        }
    }))
    
    return (
        <>
            <div className="chat-container">

            </div>
            <div className="input-container">
                <input className="chat-input" ref={inputRef} type="text" placeholder="Type here..."/>
                <button className="glass-button-round"></button>
            </div>
        </>
    );
});

export default Chat;