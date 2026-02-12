import './UserMessageView.css'
import React from "react";

type UserMessageViewProps = {
    text: string;
};

const UserMessageView: React.FC<UserMessageViewProps> = ({text}) => {
    return (
        <div className="user-message-container">
            <div className="user-message">
                <div className="user-message-text">{text}</div>
            </div>
        </div>
    );
};

export default UserMessageView;
