import "./Menu.css";
import {useEffect, useRef, useState} from "react";
import {useAppContext} from "../../api/AppProvider.tsx";

function Menu() {
    const [projectMenuOpen, setProjectMenuOpen] = useState(false);
    const projectMenuRef = useRef<HTMLDivElement | null>(null);

    const appContext = useAppContext();

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (!projectMenuRef.current) return;
            if (!projectMenuRef.current.contains(e.target as Node)) {
                setProjectMenuOpen(false);
            }
        };

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setProjectMenuOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, []);

    return (
        <div className="menu-bar">
            <div className="menu-buttons">
                <div className="menu-dropdown" ref={projectMenuRef}>
                    <button
                        className="glass-button"
                        onClick={() => setProjectMenuOpen((v) => !v)}
                    >
                        Project
                    </button>

                    {projectMenuOpen && (
                        <div className="dropdown-panel">
                            <button
                                className="dropdown-item"
                                onClick={() => {
                                    setProjectMenuOpen(false);
                                    appContext.closeCurrentProject();
                                }}
                            >
                                Go back
                            </button>
                        </div>
                    )}
                </div>

                <button className="glass-button" onClick={() => {
                }}>
                    Edit
                </button>
            </div>
            <div className="window-buttons">
                <button className="glass-button-round window-button" onClick={() => {
                    window.electronAPI.windowMinimize();
                }}>
                    {/*icon*/}
                </button>
                <button className="glass-button-round window-button" onClick={() => {
                    window.electronAPI.windowMaximize();
                }}>
                    {/*icon*/}
                </button>
                <button className="glass-button-round window-button" onClick={() => {
                    window.electronAPI.windowClose();
                }}>
                    {/*icon*/}
                </button>
            </div>
        </div>
    );
}

export default Menu;