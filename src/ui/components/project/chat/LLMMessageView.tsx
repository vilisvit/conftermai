import './LLMMessageView.css'
import React from "react";

type LLMMessageViewProps = {
    languageModel: LanguageModel;
    typing: boolean;
    text?: string;
};

// TODO: correctly represent formated text

const LLMMessageView: React.FC<LLMMessageViewProps> = ({languageModel, typing, text}) => {
    return (
        <div className="llm-message-container">
            <div className="llm-author-image-container">

            </div>
            <div className="llm-message">
                <div className={"llm-message-text"}>
                    <div className="message-text-author">{languageModel}</div>
                    {typing ? (
                            <svg width="58" height="12" viewBox="0 0 58 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="6" cy="6" r="6" fill="#E4CAB2"/>
                                <circle cx="29" cy="6" r="6" fill="#E4CAB2"/>
                                <circle cx="52" cy="6" r="6" fill="#E4CAB2"/>
                            </svg>
                        ) :
                        <div className="message-text-text">{text}</div>}
                </div>
            </div>
        </div>
    );
};

export default LLMMessageView;
