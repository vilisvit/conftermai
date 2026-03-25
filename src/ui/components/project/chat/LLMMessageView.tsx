import './LLMMessageView.css'
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {CodeBlock} from "./CodeBlock.tsx";
import 'highlight.js/styles/github-dark.css';
import {ModelIcon} from "../../icons/ModelIcon.tsx";

type LLMMessageViewProps = {
    languageModel: LanguageModel;
    typing: boolean;
    text?: string;
};

const LLMMessageView: React.FC<LLMMessageViewProps> = ({languageModel, typing, text}) => {
    return (
        <div className="llm-message-container" style={typing ? {width: 'fit-content'} : {}}>
            <div className="model-image-container">
                <ModelIcon languageModel={languageModel}/>
            </div>
            <div className="llm-message">
                <div className={"llm-message-text"}>
                    <div className="message-text-author">{languageModel}</div>
                    {typing ? (
                            <svg
                                className="typing-indicator"
                                width="35"
                                height="11"
                                viewBox="0 0 35 11"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <circle className="typing-dot typing-dot-1" cx="3.5" cy="7.5" r="3.5"/>
                                <circle className="typing-dot typing-dot-2" cx="17.5" cy="7.5" r="3.5"/>
                                <circle className="typing-dot typing-dot-3" cx="31.5" cy="7.5" r="3.5"/>
                            </svg>
                        ) :
                        <div className="message-text-text">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeHighlight]}
                                components={{
                                    code: CodeBlock
                                }}
                            >
                                {text || ""}
                            </ReactMarkdown>
                        </div>
                    }
                </div>
            </div>
        </div>
    );
};

export default LLMMessageView;
