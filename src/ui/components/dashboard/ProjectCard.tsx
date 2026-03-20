import './ProjectCard.css'
import React, {useState} from "react";
import {useAppContext} from "../../api/AppProvider.tsx";
import {IconThreeDots} from "../icons/IconThreeDots.tsx";
import {DropdownMenu} from "../primitives/DropdownMenu.tsx";
import PopupWrapper from "../popup/PopupWrapper.tsx";
import {IconClose} from "../icons/IconClose.tsx";

type ProjectCardProps = {
    projectId: string;
    name: string;
    aiOverview: string;
    attachedDeviceCount: number;
};

const ProjectCard: React.FC<ProjectCardProps> = ({projectId, name, aiOverview, attachedDeviceCount}) => {
    const appContext = useAppContext();

    const [renameContextPopupOpened, setRenameContextPopupOpened] = useState(false);
    const [renameProjectName, setRenameProjectName] = useState(name);

    const handleRename = () => {
        const name = renameProjectName.trim();
        if (!name) return;

        appContext.renameProject(projectId, name);
        setRenameProjectName("");
        setRenameContextPopupOpened(false);
    };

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
                    <DropdownMenu
                        button={({toggle}) => (
                            <button
                                className="glass-button-round"
                                onClick={(e) => {
                                    toggle();
                                    e.stopPropagation();
                                }}
                                type="button"
                            >
                                <IconThreeDots/>
                            </button>
                        )}
                        items={[
                            {
                                label: "Rename", onClick: () => setRenameContextPopupOpened(true)
                            },
                            {
                                label: "Delete", onClick: () => {
                                    appContext.deleteProject(projectId);
                                }
                            },
                        ]}
                    />
                </div>
            </div>
            <div className="project-card-container">
                <div className="project-card-content">
                    {aiOverview}
                </div>
            </div>
            <PopupWrapper
                isOpen={renameContextPopupOpened}
                onClose={() => setRenameContextPopupOpened(false)}
            >
                <div className="popup" style={{width: "729px"}}>
                    <div className="popup-header">
                        <div className="popup-title">Rename Context</div>
                        <div className="popup-buttons-container">
                            <button
                                className="glass-button-round small"
                                onClick={() => setRenameContextPopupOpened(false)}
                            >
                                <IconClose/>
                            </button>
                        </div>
                    </div>
                    <div className="popup-container">
                        <div className="popup-content">
                            <div className="popup-filler"/>
                            <div className="popup-items">
                                <div className="form-input-wrap">
                                    <input
                                        className="form-input"
                                        placeholder="Project name"
                                        value={renameProjectName}
                                        onChange={(e) => setRenameProjectName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") handleRename();
                                        }}
                                    />
                                </div>
                                <button
                                    className="glass-button"
                                    onClick={handleRename}
                                    disabled={renameProjectName.trim().length === 0}
                                >
                                    Rename
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </PopupWrapper>
        </div>
    );
};

export default ProjectCard;
