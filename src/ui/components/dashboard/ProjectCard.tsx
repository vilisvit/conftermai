import './ProjectCard.css'
import React from "react";
import {useAppContext} from "../../api/AppProvider.tsx";

type ProjectCardProps = {
    projectId: string;
    name: string;
    aiOverview: string;
    attachedDeviceCount: number;
};

const ProjectCard: React.FC<ProjectCardProps> = ({projectId, name, aiOverview, attachedDeviceCount}) => {

    const appContext = useAppContext();

    return (
        <div className="project-card"
             onClick={() => {
                 appContext.openProject(projectId);
             }}>
            <div className="project-card-header">
                <div className="project-card-name">
                    {name}
                </div>
                <div className="project-card-device-count">
                    <span>Devices attached: </span><span
                    className="attached-devices-counter">{attachedDeviceCount}</span>
                </div>
            </div>
            <div className="project-card-container">
                <div className="project-card-content">
                    {aiOverview}
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;
