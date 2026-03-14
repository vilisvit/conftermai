import './CreateProject.css'
import React from "react";
import {IconClose} from "../icons/IconPlus.tsx";

type CreateProjectProperties = {
    onClick: () => void;
}

const CreateProject: React.FC<CreateProjectProperties> = ({onClick}) => {
    return (
        <div className="create-project">
            <div className="create-project-content">
                <div className="create-project-circle">
                    <div className="glass-button-round add-button"
                         onClick={onClick}>
                        <IconClose/>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateProject;
