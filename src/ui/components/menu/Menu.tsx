import "./Menu.css";
import {useAppContext} from "../../api/AppProvider.tsx";
import {IconClose} from "../../icons/IconClose.tsx";
import {DropdownMenu} from "../primitives/DropdownMenu.tsx";

function Menu() {
    const appContext = useAppContext();

    return (
        <div className="menu-bar">
            <div className="menu-buttons">
                <DropdownMenu
                    button={({toggle}) => (
                        <button
                            className="glass-button header"
                            onClick={toggle}
                            type="button"
                            style={{WebkitAppRegion: "no-drag"} as any}
                        >
                            Project
                        </button>
                    )}
                    items={[
                        {label: "Go back", onClick: () => appContext.closeCurrentProject()},
                    ]}
                />

                <button className="glass-button header" onClick={() => {
                }}>
                    Edit
                </button>
            </div>
            <div className="window-buttons">
                <button className="glass-button-round header window-button" onClick={() => {
                    window.electronAPI.windowMinimize();
                }}>
                    {/*icon*/}
                </button>
                <button className="glass-button-round header window-button" onClick={() => {
                    window.electronAPI.windowMaximize();
                }}>
                    {/*icon*/}
                </button>
                <button className="glass-button-round header window-button" onClick={() => {
                    window.electronAPI.windowClose();
                }}>
                    <IconClose/>
                </button>
            </div>
        </div>
    );
}

export default Menu;