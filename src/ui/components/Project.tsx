import TerminalView from "./TerminalView.tsx";
import Devices from "./Devices.tsx";
import Solution from "./Solution.tsx";
import LLMChat from "./LLMChat.tsx";
import {useRef} from "react";
import "./project.css"


function Project() {

    const llmChatRef = useRef<LLMChatHandle>(null);

    return (
        <div className="project">
            <div className="column-left">
                <Devices/>
            </div>
            <div className="column-center">
                <div className="center-top">
                    <TerminalView
                        focusChatInput={(initialText: string) => llmChatRef.current?.focusInputField(initialText)}/>
                </div>
                <div className="center-bottom">
                    <Solution/>
                </div>
            </div>
            <div className="column-right">
                <LLMChat
                    ref={llmChatRef}
                />
            </div>
        </div>
    )
}

export default Project
