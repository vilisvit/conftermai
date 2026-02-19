import './Dashboard.css'
import React, {useState} from "react";
import ProjectCard from "./ProjectCard.tsx";
import CreateProject from "./CreateProject.tsx";

const Dashboard: React.FC = () => {
    const [projectList, setProjectList] = useState<ContextOverviewDto[]>([]);

    // useEffect(() => {
    //     window.electronAPI.getContextList().then(contextList => setProjectList(contextList));
    // }, []);

    const mockProjectList: Array<ContextOverviewDto> = [
        {
            id: "asfdasf",
            name: "project1",
            aiOverview: "safasgsag",
            attachedDeviceCount: 1,
        },
        {
            id: "asfdasf",
            name: "project1",
            aiOverview: "safasgsag",
            attachedDeviceCount: 1,
        },
        {
            id: "asfdasf",
            name: "project1",
            aiOverview: "safasgsag",
            attachedDeviceCount: 1,
        },
        {
            id: "asfdasf",
            name: "project1",
            aiOverview: "safasgsag",
            attachedDeviceCount: 1,
        },
    ]

    return (
        <div className="dashboard">
            <div className="projects-grid-container">
                <div className="projects-grid">
                    {mockProjectList.map((item) => (
                        <ProjectCard key={item.id} projectId={item.id} name={item.name} aiOverview={item.aiOverview}
                                     attachedDeviceCount={item.attachedDeviceCount}/>
                    ))}
                    <CreateProject/>
                </div>
            </div>
            <div className="device-profiles">

            </div>
        </div>
    )
}

export default Dashboard;
