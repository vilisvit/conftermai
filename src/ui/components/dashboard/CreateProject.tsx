import './CreateProject.css'
import React from "react";


const CreateProject: React.FC = () => {
    return (
        <div className="create-project"
             onClick={() => {
                 {/*open popup*/
                 }
             }}>
            <div className="create-project-content">
                <div className="create-project-circle">
                    <div className="glass-button-round add-button"></div>
                </div>
            </div>
        </div>
    );
};

export default CreateProject;
