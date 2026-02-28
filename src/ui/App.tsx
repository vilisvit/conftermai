import "./App.css"
import Project from "./components/project/Project.tsx";
import Menu from "./components/menu/Menu.tsx";
import Dashboard from "./components/dashboard/Dashboard.tsx";
import React from "react";
import {useAppContext} from "./api/AppProvider.tsx";

const App: React.FC = () => {

    const context = useAppContext();

    return (
        <>
            <Menu/>
            <div className="app-body"> {/* className should persist for correct popup showing*/}
                {context.projectName === null ? (
                    <Dashboard/>
                ) : (
                    <Project/>
                )}
            </div>
        </>
    );
};

export default App;
