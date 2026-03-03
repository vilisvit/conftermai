import TerminalView from "./terminal/TerminalView.tsx";
import ProjectDevices from "./devices/ProjectDevices.tsx";
import Solution from "./solution/Solution.tsx";
import Chat from "./chat/Chat.tsx";
import {useRef} from "react";
import "./Project.css"


function Project() {

    const llmChatRef = useRef<LLMChatHandle>(null);

    return (
        <div className="project">
            <div className="column-left">
                <ProjectDevices/>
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
                <Chat
                    ref={llmChatRef}
                />
            </div>
        </div>
    )
}

export default Project
