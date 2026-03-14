import './Dashboard.css'
import React, {useEffect, useState} from "react";
import ProjectCard from "./ProjectCard.tsx";
import CreateProject from "./CreateProject.tsx";
import PopupWrapper from "../popup/PopupWrapper.tsx";
import {useAppContext} from "../../api/AppProvider.tsx";
import {IconClose} from "../icons/IconClose.tsx";

const Dashboard: React.FC = () => {
    const [projectList, setProjectList] = useState<ContextOverviewDto[]>([]);
    const appContext = useAppContext();

    useEffect(() => {
        window.electronAPI.getContextList().then(contextList => {
            setProjectList(contextList);
        });


        // for dev time

        // appContext.createAndOpenProject("test context");
        //
        // appContext.createDeviceProfile("Cisco router VM", "cisco", {
        //     host: "192.168.56.101",
        //     username: "cisco",
        //     password: "cisco123!",
        //     port: 22,
        //     allowLegacyAlgorithms: true
        // });
        //
        // appContext.createDeviceProfile("Mikrotik VM", "mikrotik", {
        //     host: "192.168.56.103",
        //     username: "admin",
        //     password: "mikrotik",
        //     port: 22,
        //     allowLegacyAlgorithms: false
        // })
    }, []);

    const [popupOpened, setPopupOpened] = useState(false);
    const [projectName, setProjectName] = useState("");

    const handleCreate = () => {
        const name = projectName.trim();
        if (!name) return;

        appContext.createAndOpenProject(name);
    };

    // const mockProjectList: Array<ContextOverviewDto> = [
    //     {
    //         id: "asfdasf",
    //         name: "project1",
    //         aiOverview: "safasgsag",
    //         attachedDeviceCount: 1,
    //     },
    //     {
    //         id: "asfdasf",
    //         name: "project1",
    //         aiOverview: "safasgsag",
    //         attachedDeviceCount: 1,
    //     },
    //     {
    //         id: "asfdasf",
    //         name: "project1",
    //         aiOverview: "safasgsag",
    //         attachedDeviceCount: 1,
    //     },
    //     {
    //         id: "asfdasf",
    //         name: "project1",
    //         aiOverview: "safasgsag",
    //         attachedDeviceCount: 1,
    //     },
    // ]

    return (
        <div className="dashboard">
            <div className="projects-grid-container">
                <div className="projects-grid">
                    {projectList.map((item) => (
                        <ProjectCard key={item.id} projectId={item.id} name={item.name} aiOverview={item.aiOverview}
                                     attachedDeviceCount={item.attachedDeviceCount}/>
                    ))}
                    <CreateProject
                        onClick={() => setPopupOpened(true)}
                    />
                </div>
            </div>
            <PopupWrapper
                isOpen={popupOpened}
                onClose={() => setPopupOpened(false)}
            >
                <div className="popup" style={{width: "729px"}}>
                    <div className="popup-header">
                        <div className="popup-title">New Context</div>
                        <div className="popup-buttons-container">
                            <button
                                className="glass-button-round small"
                                onClick={() => setPopupOpened(false)}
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
                                        value={projectName}
                                        onChange={(e) => setProjectName(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") handleCreate();
                                        }}
                                    />
                                </div>
                                <button
                                    className="glass-button"
                                    onClick={handleCreate}
                                    disabled={projectName.trim().length === 0}
                                >
                                    Create
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </PopupWrapper>
            <div className="device-profiles">
            </div>
        </div>
    )
}

export default Dashboard;
