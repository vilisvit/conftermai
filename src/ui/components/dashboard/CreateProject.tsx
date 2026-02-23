import './CreateProject.css'
import React from "react";

type CreateProjectProperties = {
    onClick: () => void;
}

const CreateProject: React.FC<CreateProjectProperties> = ({onClick}) => {
    return (
        <div className="create-project">
            <div className="create-project-content">
                <div className="create-project-circle">
                    <div className="glass-button-round add-button"
                         onClick={onClick}></div>
                </div>
            </div>
        </div>
    );
};

export default CreateProject;
