import "./App.css"
import Project from "./components/project/Project.tsx";
import Menu from "./components/menu/Menu.tsx";
import Dashboard from "./components/Dashboard.tsx";
import React from "react";
import {useAppContext} from "./api/AppProvider.tsx";

const App: React.FC = () => {

    const context = useAppContext();

    return (
        <>
            <Menu/>
            {context.projectName !== null ? ( // temporary reverse
                <Dashboard/>
            ) : (
                <Project/>
            )}
        </>
    );
};

export default App;
