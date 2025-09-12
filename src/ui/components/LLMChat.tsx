import { forwardRef, useImperativeHandle, useRef } from "react"

const LLMChat = forwardRef<LLMChatHandle>((_, ref) => {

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
        <div>
            <input ref={inputRef} type="text" placeholder="Type here..." />
        </div>
    );
});

export default LLMChat;