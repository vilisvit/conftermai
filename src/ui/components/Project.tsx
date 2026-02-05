import TerminalView from "./TerminalView.tsx";
import Devices from "./Devices.tsx";
import Solution from "./Solution.tsx";
import LLMChat from "./LLMChat.tsx";
import {useRef} from "react";


function Project() {

    const llmChatRef = useRef<LLMChatHandle>(null);

    return (
        <>
            <Devices/>
            <TerminalView
                focusChatInput={(initialText: string) => llmChatRef.current?.focusInputField(initialText)}
            />
            <LLMChat
                ref={llmChatRef}
            />
            <Solution/>
        </>
    )
}

export default Project
